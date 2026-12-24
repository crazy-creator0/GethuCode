/**
 * The Ruby side of the page: runs the program of the learner or one check of it, and writes the answer into a file.
 * scripts/ruby_engine.mjs runs the same file with an installed Ruby. PAGE_DIR holds job.json, APP_DIR the program.
 */
export const BOOT = String.raw`# frozen_string_literal: true
require 'json'

module Page
  DIR = ENV.fetch('PAGE_DIR')
  APP = ENV.fetch('APP_DIR')
  JOB = JSON.parse(File.read(DIR + '/job.json'))
  AT_EXIT = []
  class << self; attr_accessor :rack_app; end

  # The lines of the learner. The page, the gems and Ruby itself are left out.
  def self.trace(error)
    own = (error.backtrace || []).select { |line| line.match?(/\A#{Regexp.escape(APP)}[^:]*:\d/) }.map { |line| line.sub('<top (required)>', '<main>') }
    text = error.detailed_message(highlight: false)
    first = own.first ? own.first + ': ' : ''
    shown = own.drop(1).chunk_while { |a, b| a == b }.first(12)
    out = first + text + shown.map { |same| "\n\tfrom " + same.first + (same.size > 1 ? "\n\t ... " + (same.size > 1000 ? 'thousands of' : (same.size - 1).to_s) + ' more times' : '') }.join
    out += "\n\ncaused by " + trace(error.cause) if error.cause && error.cause != error
    out.gsub(APP + '/', '')
  end

  def self.show(value)
    value.is_a?(Exception) ? value.class.to_s + ': ' + value.message : value.inspect
  end

  # Gives [exit code, text of the error].
  def self.guard
    yield
    [0, '']
  rescue SystemExit => e
    [e.status, '']
  rescue SystemStackError => e
    [1, trace(e)]
  rescue Exception => e # everything that ends a program: LoadError, SyntaxError, NoMemoryError
    [1, e.is_a?(SyntaxError) ? e.message.gsub(/\e\[[\d;]*m/, '').gsub(APP + '/', '') : trace(e)]
  end

  def self.load_app
    main = APP + '/main.rb'
    $0 = main
    source = File.read(main)
    if (data = source[/^__END__\r?\n(.*)\z/m, 1])
      require 'stringio'
      Object.const_set(:DATA, StringIO.new(data))
    end
    # Sinatra looks for templates below __END__ and in views/ of this file.
    Sinatra::Application.set(app_file: main, inline_templates: main) if defined?(Sinatra::Application)
    load main
  end

  def self.finish = AT_EXIT.reverse_each(&:call)

  def self.app
    return rack_app if rack_app
    return unless defined?(Sinatra::Base)
    own = ObjectSpace.each_object(Class).select { |c| c < Sinatra::Base && c != Sinatra::Application && c.name }
    own.size == 1 && Sinatra::Application.routes.empty? ? own.first : Sinatra::Application
  end

  # Cookies come back with the next request, as in a browser.
  def self.send_all(requests)
    jar, old, errors = {}, {}, StringIO.new
    browser = Rack::MockRequest.new(app)
    answers = requests.map do |r|
      env = r['headers'].to_h { |k, v| [k.casecmp?('content-type') ? 'CONTENT_TYPE' : 'HTTP_' + k.upcase.tr('-', '_'), v] }
      if env['HTTP_COOKIE'] then env['HTTP_COOKIE'] = env['HTTP_COOKIE'].gsub(/\$([\w.]+)/) { old[$1] || $& }
      elsif jar.any? then env['HTTP_COOKIE'] = jar.map { |k, v| k + '=' + v }.join('; ')
      end
      env[:input] = r['body'].to_s
      unless r['body'].to_s.empty?
        env['CONTENT_TYPE'] ||= r['body'].match?(/\A\s*[{\[]/) ? 'application/json' : 'application/x-www-form-urlencoded'
      end
      answer = browser.request(r['method'], r['url'], { 'HTTP_HOST' => 'localhost', 'rack.errors' => errors, 'rack.url_scheme' => 'https' }.merge(env))
      Array(answer.headers['set-cookie']).each do |line|
        name, value = line[/\A[^;]*/].split('=', 2)
        old[name] = value unless value.empty?
        value.empty? || line.match?(/max-age=0|01 Jan 1970/i) ? jar.delete(name) : jar[name] = value
      end
      headers = answer.headers.to_h { |k, v| [k.to_s.split('-').map(&:capitalize).join('-'), Array(v).join(' | ')] }
      { status: answer.status, headers: headers, out: answer.body.dup.force_encoding('UTF-8').scrub }
    end
    [answers, errors.string.lines.grep_v(%r{/gems/|<internal:|/lib/ruby/|page/boot|\teval:\d|:in 'Kernel\.eval'}).join.gsub(APP + '/', '').gsub('<top (required)>', '<main>')]
  end

  # The learner's Minitest classes, in the order of the file.
  def self.run_tests
    Minitest::Runnable.runnables.reject { |c| [Minitest::Test, Minitest::Runnable].include?(c) || !c.name }.flat_map do |type|
      names = type.public_instance_methods.grep(/\Atest_/).sort_by { |m| type.instance_method(m).source_location.last }
      names.map do |name|
        result = type.new(name.to_s).run
        failure = result.failures.first
        text = failure && (failure.is_a?(Minitest::UnexpectedError) ? trace(failure.error) : failure.message + "\n" + failure.location.sub(APP + '/', ''))
        { name: (type.name + '#' + name.to_s).sub(/#test_\d{4}_/, ' '), ok: failure.nil? || result.skipped?, error: text }
      end
    end
  end

  def self.answer(hash) = File.write(DIR + '/answer.json', JSON.generate(hash))
end

module Kernel
  def at_exit(&block) = (Page::AT_EXIT << block; block)
  private :at_exit
end

job = Page::JOB
$stdout.sync = true
$VERBOSE = nil unless job['warnings']
Dir.chdir(Page::APP)
ARGV.replace(job['args'] || [])
source = File.read('main.rb')
if source.match?(/^\s*require ['"](?:sinatra|rack)/)
  ENV['APP_ENV'] = ENV['RACK_ENV'] = 'production'
  require 'rack'
  require 'rack/mock_request'
  require 'stringio'
  if source.match?(/^\s*require ['"]sinatra/)
    require 'sinatra/base'
    require 'sinatra' if source.match?(/^\s*require ['"]sinatra['"]/)
    Sinatra::Base.set(:run, false)
    Sinatra::Application.set(run: false, logging: false) if defined?(Sinatra::Application)
    # Without a fixed secret every process logs a warning.
    require 'securerandom'
    Sinatra::Base.set(:session_secret, SecureRandom.hex(64))
  end
  def run(app) = Page.rack_app = app
end

case job['type']
when 'run'
  code, error = Page.guard { Page.load_app }
  if code.zero? && error.empty? && defined?(Minitest::Test) && Minitest::Test.respond_to?(:runnables) && source.match?(/Minitest|describe\b/)
    tests = Page.run_tests
    Page.answer({ code: tests.all? { |t| t[:ok] } ? 0 : 1, err: '', tests: tests })
  elsif code.zero? && error.empty? && defined?(Rack::MockRequest) && Page.app
    answers, errors = Page.send_all(job['requests'])
    Page.answer({ code: 0, err: errors, answers: answers })
  else
    ended = Page.guard { Page.finish }
    code, error = ended if code.zero? && !ended[0].zero?
    Page.answer({ code: code, err: error })
  end
when 'value'
  code, error = Page.guard { Page.load_app }
  if code.zero?
    value = begin
      eval(job['check'], TOPLEVEL_BINDING.dup, 'check.rb')
    rescue SystemExit, StandardError, NotImplementedError, NoMatchingPatternError, SystemStackError => e
      e
    end
    Page.answer({ code: 0, err: '', value: value.is_a?(String) && job['raw'] ? value : Page.show(value) })
  else
    Page.answer({ code: code, err: error })
  end
when 'web'
  code, error = Page.guard { Page.load_app }
  if !code.zero? || !defined?(Rack::MockRequest) || !Page.app
    Page.answer({ code: code, err: error.empty? ? 'There is no web program. Is require "sinatra" missing?' : error })
  else
    answers, errors = Page.send_all(job['requests'])
    Page.answer({ code: 0, err: errors, answers: answers })
  end
when 'tests'
  code, error = Page.guard { load Page::DIR + '/impl.rb'; Page.load_app }
  tests = code.zero? && defined?(Minitest::Runnable) ? Page.run_tests : []
  Page.answer({ code: code, err: error, tests: tests })
end
`;

/** `require 'sqlite3'` on the page: the part of the gem that the lessons use, on top of SQLite as WebAssembly. */
export const SQLITE = String.raw`# frozen_string_literal: true
require 'js'
require 'json'

module SQLite3
  class Exception < ::StandardError; end
  class SQLException < Exception; end
  class ConstraintException < Exception; end

  class Database
    attr_accessor :results_as_hash

    def self.open(*args, **options)
      db = new(*args, **options)
      return db unless block_given?
      begin
        yield db
      ensure
        db.close
      end
    end

    def initialize(name = ':memory:', results_as_hash: false, **)
      @id = ask('open', name, [])['id']
      @results_as_hash = results_as_hash
      @open = true
    end

    def execute(sql, binds = [])
      result = ask('run', sql, binds)
      rows = result['rows']
      rows = rows.map { |row| result['columns'].zip(row).to_h } if results_as_hash
      return rows unless block_given?
      rows.each { |row| yield row }
    end

    def execute_batch(sql) = (ask('batch', sql, []); nil)
    alias execute_batch2 execute_batch
    def get_first_row(sql, binds = []) = execute(sql, binds).first
    def get_first_value(sql, binds = []) = ask('run', sql, binds)['rows'].first&.first
    def last_insert_row_id = ask('run', 'SELECT last_insert_rowid()', [])['rows'][0][0]
    def changes = ask('run', 'SELECT changes()', [])['rows'][0][0]
    def busy_timeout=(_ms); end
    def foreign_keys=(on)
      execute('PRAGMA foreign_keys = ' + (on ? 'ON' : 'OFF'))
    end

    def transaction(mode = :deferred)
      execute("BEGIN #{mode} TRANSACTION")
      @inside = true
      return true unless block_given?
      failed = false
      begin
        yield self
      rescue ::StandardError
        failed = true
        raise
      ensure
        failed ? rollback : commit if @inside
      end
    end

    def commit = (execute('COMMIT'); @inside = false; true)
    def rollback = (execute('ROLLBACK'); @inside = false; true)
    def transaction_active? = !!@inside
    def close = (ask('close', '', []); @open = false; true)
    def closed? = !@open

    private

    def ask(what, sql, binds)
      binds = binds.transform_keys(&:to_s) if binds.is_a?(Hash)
      unless binds.is_a?(Hash)
        raise ArgumentError, 'binds must be an array or a hash' unless binds.is_a?(Array)
      end
      (binds.is_a?(Hash) ? binds.values : binds).each do |value|
        raise "can't prepare #{value.class}" unless [NilClass, String, Integer, Float].any? { |type| value.is_a?(type) }
      end
      answer = JSON.parse(JS.global.call(:pageSql, @id.to_i, what, sql, JSON.generate(binds)).to_s)
      return answer unless answer['error']
      raise (answer['error'].match?(/constraint/) ? ConstraintException : SQLException), answer['error']
    end
  end
end
`;

/** `require 'socket'`: there is no network on the page, but ipaddr (used by Sinatra) wants these names. */
export const SOCKET = `class Socket
  AF_INET = 2
  AF_INET6 = 10
end
class IPSocket; end
`;
