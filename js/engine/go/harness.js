/** The Go files that stand next to the learner's file: they call its functions, send requests or start its tests. */

/** First argument of a program that answers the checks. Without it the learner's main runs. */
export const ASK = '--answer-the-checks';

/** Packages that a check can use without an import line. */
const PACKAGES = { bufio: 'bufio', bytes: 'bytes', cmp: 'cmp', context: 'context', errors: 'errors', fmt: 'fmt', io: 'io', json: 'encoding/json', maps: 'maps', math: 'math', os: 'os', runtime: 'runtime', slices: 'slices', sort: 'sort', strconv: 'strconv', strings: 'strings', sync: 'sync', atomic: 'sync/atomic', time: 'time', http: 'net/http', httptest: 'net/http/httptest', testing: 'testing', synctest: 'testing/synctest',
  rand: 'math/rand/v2', utf8: 'unicode/utf8', unicode: 'unicode', regexp: 'regexp', slog: 'log/slog', log: 'log', heap: 'container/heap', filepath: 'path/filepath', csv: 'encoding/csv', hex: 'encoding/hex', sha256: 'crypto/sha256', hmac: 'crypto/hmac', template: 'html/template', iter: 'iter', signal: 'os/signal', pbkdf2: 'crypto/pbkdf2', subtle: 'crypto/subtle' };
const importLines = (code, always) => {
  const plain = code.replace(/"(?:\\.|[^"\\\n])*"|`[^`]*`|\/\/.*/g, '""');
  const used = Object.entries(PACKAGES).filter(([name]) => new RegExp('(?<![\\w.])' + name + '\\.').test(plain)).map(([name, path]) => (name === 'rand' && /\brand\.(?:Read|Text)\(/.test(plain) ? 'crypto/rand' : path));
  return 'import (\n' + [...new Set([...always, ...used])].map(p => '\t' + JSON.stringify(p) + '\n').join('') + ')\n';
};
/**
 * Short lesson examples leave out what is always the same. This adds `package main`, the imports and, when it is missing, `func main`.
 * The `//line` keeps the line numbers of the example in every message.
 */
export function wholeFile(source) {
  if (/^package \w+/m.test(source)) return source;
  const whole = /^func (?:main|Test\w*)\(/m.test(source);
  const head = 'package main\n\n' + importLines(source, []).replace('import (\n)\n', '');
  return head + (whole ? '//line /work/main.go:1\n' + source : 'func main() {\n//line /work/main.go:1\n' + source + '\n}\n');
}
/** A Go string with this text. */
const q = s => JSON.stringify(String(s)).replace(/[\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')).replace(/\\ud[89a-f]\w\w\\ud[c-f]\w\w/g, pair => JSON.parse('"' + pair + '"'));

/** `// try: POST /orders {"tea": 2} with Cookie: a=1 and X-Key: b` lines of a server example. */
export function tryLines(source) {
  return [...source.matchAll(/^\/\/ try: ([A-Z]+) (\S+)(?: (?!with )(.*?))?(?: with (.+))?$/gm)].map(([, method, url, body, headers]) => ({
    method, url, ...(body ? { body } : {}),
    headers: Object.fromEntries((headers || '').split(' and ').filter(Boolean).map(h => { const i = h.indexOf(':'); return [h.slice(0, i).trim(), h.slice(i + 1).trim()]; }))
  }));
}
const headerMap = (headers = {}) => 'map[string]string{' + Object.entries(headers).map(([k, v]) => q(k) + ': ' + q(v)).join(', ') + '}';

/**
 * Answers the checks before main starts. Values become text like this: a string in quotes, an error as `error: text`,
 * a panic as `panic: text`, several results with a comma between them, everything else as %+v prints it.
 */
export function checksFile(source, checks, more = '') {
  const web = checks.some(([tc]) => tc.web);
  const body = checks.map(([tc], i) => {
    if (tc.web) return `\tcase ${i}:\n\t\treturn zzWeb(${tc.handler}, []zzRequest{${tc.web.map(([m, u, b, h]) => `{${q(m)}, ${q(u)}, ${q(b === undefined || b === null ? '' : typeof b === 'string' ? b : JSON.stringify(b))}, ${headerMap(h)}}`).join(', ')}})`;
    return `\tcase ${i}:\n\t\treturn ` + (tc.body ? `string(show(func() any {\n${tc.body}\n}()))` : `string(show(${tc.run}))`);
  }).join('\n');
  const code = `
func init() {
	if len(zzos.Args) < 3 || zzos.Args[1] != ${q(ASK)} {
		return
	}
	from, _ := zzconv.Atoi(zzos.Args[2])
	for i := from; i < ${checks.length}; i++ {
		text, _ := zzjson.Marshal(zzAnswer(i))
		zzfmt.Printf("\\x01%d\\x02%s\\x03", i, text)
	}
	zzos.Exit(0)
}

func zzAnswer(i int) (answer string) {
	defer func() {
		if r := recover(); r != nil {
			answer = zzfmt.Sprint("panic: ", r)
		}
	}()
	switch i {
${body}
	}
	return ""
}

type shown string // is text already, so it gets no quotes

func show(values ...any) shown {
	text := ""
	for i, v := range values {
		if i > 0 {
			text += ", "
		}
		switch v := v.(type) {
		case nil:
			text += "nil"
		case shown:
			text += string(v)
		case error:
			text += "error: " + v.Error()
		case string, []string, [][]string, rune, []rune, map[string][]string:
			text += zzfmt.Sprintf("%q", v)
		default:
			text += zzfmt.Sprintf("%+v", v)
		}
	}
	return shown(text)
}
${/^func main\(/m.test(source) ? '' : '\nfunc main() {}\n'}${web ? `
type zzRequest struct {
	method, url, body string
	headers           map[string]string
}

func zzWeb(h zzhttp.Handler, requests []zzRequest) string {
	var answers []string
	for _, r := range requests {
		req := zzhttptest.NewRequest(r.method, r.url, zzstrings.NewReader(r.body))
		if r.body != "" {
			req.Header.Set("Content-Type", "application/json")
		}
		for k, v := range r.headers {
			req.Header.Set(k, v)
		}
		w := zzhttptest.NewRecorder()
		h.ServeHTTP(w, req)
		answers = append(answers, zzstrings.TrimSpace(zzfmt.Sprint(w.Code, " ", w.Body.String())))
	}
	return zzstrings.Join(answers, "\\n")
}
` : ''}${more}`;
  const checksOnly = body + more;
  const aliases = { zzcontext: 'context', zztime: 'time', ...(web ? {} : { zzhttp: 'net/http', zzhttptest: 'net/http/httptest', zzstrings: 'strings' }) };
  const own = 'import (\n\tzzjson "encoding/json"\n\tzzfmt "fmt"\n\tzzos "os"\n\tzzconv "strconv"\n' + (web ? '\tzzhttp "net/http"\n\tzzhttptest "net/http/httptest"\n\tzzstrings "strings"\n' : '') + Object.entries(aliases).filter(([name]) => more.includes(name + '.')).map(([name, path]) => `\t${name} "${path}"\n`).join('') + ')\n';
  return 'package main\n\n' + own + importLines(checksOnly, []) + code;
}

/** Sends the `// try:` requests to the learner's server, over the network that exists only inside of the program. */
export function requestsFile(source, tries) {
  const port = /(?:"[\w.]*:|PORT\D{0,20})(\d{2,5})"/.exec(source)?.[1] || '8080';
  return `package main

import (
	zzbytes "bytes"
	zzjson "encoding/json"
	zzfmt "fmt"
	zzio "io"
	zznet "net"
	zzhttp "net/http"
	zzjar "net/http/cookiejar"
	zzos "os"
	zzstrings "strings"
	zztime "time"
)

func init() {
	go func() {
		for try := 0; ; try++ {
			c, err := zznet.Dial("tcp", "127.0.0.1:${port}")
			if err == nil {
				c.Close()
				break
			}
			if try == 400 {
				zzfmt.Println("Nothing answers on port ${port}.")
				zzos.Exit(1)
			}
			zztime.Sleep(5 * zztime.Millisecond)
		}
		jar, _ := zzjar.New(nil)
		client := &zzhttp.Client{Jar: jar, CheckRedirect: func(*zzhttp.Request, []*zzhttp.Request) error { return zzhttp.ErrUseLastResponse }}
		for i, r := range []struct {
			method, url, body string
			headers           map[string]string
		}{
${tries.map(t => `\t\t\t{${q(t.method)}, ${q(t.url)}, ${q(t.body ?? '')}, ${headerMap(t.headers)}},`).join('\n')}
		} {
			req, err := zzhttp.NewRequest(r.method, "http://127.0.0.1:${port}"+r.url, zzstrings.NewReader(r.body))
			if err != nil {
				zzfmt.Println(err)
				continue
			}
			if r.body != "" {
				kind := "application/x-www-form-urlencoded"
				if zzbytes.ContainsAny([]byte(r.body[:1]), "[{") {
					kind = "application/json"
				}
				req.Header.Set("Content-Type", kind)
			}
			for k, v := range r.headers {
				req.Header.Set(k, v)
			}
			answer := map[string]any{"status": 0, "out": "", "headers": map[string]string{}}
			res, err := client.Do(req)
			if err != nil {
				answer["out"] = err.Error()
			} else {
				body, _ := zzio.ReadAll(res.Body)
				res.Body.Close()
				headers := map[string]string{}
				for k, v := range res.Header {
					headers[k] = zzstrings.Join(v, " | ")
				}
				answer = map[string]any{"status": res.StatusCode, "out": string(body), "headers": headers}
			}
			text, _ := zzjson.Marshal(answer)
			zzfmt.Printf("\\x01%d\\x02%s\\x03", i, text)
		}
		zzos.Exit(0)
	}()
}
`;
}

/** What \`go test\` writes for a file with Test functions, or '' when it has none. */
export function testMainFile(source) {
  const names = kind => [...source.matchAll(new RegExp('^func (' + kind + '(?:[^a-z\\s(]\\w*)?)\\(\\w+ \\*testing\\.', 'gm'))].map(m => m[1]);
  const tests = names('Test').filter(n => n !== 'TestMain');
  if (!tests.length) return '';
  return `package main

import "testing"

func main() {
	testing.Main(func(pattern, name string) (bool, error) { return true, nil },
		[]testing.InternalTest{${tests.map(n => `{"${n}", ${n}}`).join(', ')}}, nil, nil)
}
`;
}
