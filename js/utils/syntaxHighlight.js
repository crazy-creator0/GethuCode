import { highlightJava } from './javaHighlight.js';
import { highlightPython } from './pythonHighlight.js';
import { highlightPhp } from './phpHighlight.js';
import { highlightGo } from './goHighlight.js';
import { highlightCsharp } from './csharpHighlight.js';
import { highlightRuby } from './rubyHighlight.js';
import { highlightKotlin } from './kotlinHighlight.js';
import { highlightSwift } from './swiftHighlight.js';
import { highlightRust } from './rustHighlight.js';
import { highlightSql } from './sqlHighlight.js';
import { escHtml } from './dom.js';

// ==================== SYNTAX HIGHLIGHTER ====================
// Applies color spans to escaped HTML strings — purely cosmetic, no parsing.
// Runs once per code block on render; does NOT re-run on user keystrokes.
export function syntaxHighlight(code, lang) {
  let e = escHtml(code); // always escape first to avoid HTML injection
  let l = (lang || '').toLowerCase();

  if (l === 'java') return highlightJava(String(code), escHtml);
  if (l === 'python') return highlightPython(String(code), escHtml);
  if (l === 'php') return highlightPhp(String(code), escHtml);
  if (l === 'go') return highlightGo(String(code), escHtml);
  if (l === 'csharp') return highlightCsharp(String(code), escHtml);
  if (l === 'ruby') return highlightRuby(String(code), escHtml);
  if (l === 'kotlin') return highlightKotlin(String(code), escHtml);
  if (l === 'swift') return highlightSwift(String(code), escHtml);
  if (l === 'sql') return highlightSql(String(code), escHtml);
  if (l === 'rust') return highlightRust(String(code), escHtml);
  if (l === 'html') {
    // Tag names (colored red/pink like in VS Code)
    e = e.replace(/(&lt;\/?)([\w-]+)/g, '$1\x01hl-tag\x02$2\x03');
    // Attribute names (blue)
    e = e.replace(/([\w-]+)(=&quot;)/g, '\x01hl-attr\x02$1\x03$2');
    // HTML comments
    e = e.replace(/(&lt;!--[\s\S]*?--&gt;)/g, '\x01hl-comment\x02$1\x03');
  } else if (l === 'css') {
    // CSS comments
    e = e.replace(/(\/\*[\s\S]*?\*\/)/g, '\x01hl-comment\x02$1\x03');
    // Property names (blue) — word before a colon
    e = e.replace(/\b([\w-]+)(\s*:)/g, '\x01hl-attr\x02$1\x03$2');
  } else if (l === 'js' || l === 'javascript' || l === 'ts' || l === 'typescript' || l === 'jsx') {
    // Line comments (must run BEFORE keyword highlighting to avoid double-coloring)
    e = e.replace(/(\/\/.*)/g, '\x01hl-comment\x02$1\x03');
    // Reserved keywords (includes TS-specific: type, interface, enum, as, readonly)
    e = e.replace(/\b(const|let|var|function|return|if|else|for|while|class|import|export|from|new|async|await|try|catch|typeof|null|undefined|true|false|this|type|interface|enum|readonly|implements|extends|abstract|private|protected|public)\b/g,
      '\x01hl-keyword\x02$1\x03');
    // JSX tag highlighting (for jsx blocks)
    if (l === 'jsx') {
      e = e.replace(/(&lt;)([A-Z]\w*)/g, '$1\x01hl-tag\x02$2\x03');
      e = e.replace(/(&lt;)([a-z][\w-]*)/g, '$1\x01hl-tag\x02$2\x03');
    }
    // Type annotations (: type) for ts blocks
    if (l === 'ts' || l === 'typescript') {
      e = e.replace(/(:\s*)(\w+)/g, '$1\x01hl-type\x02$2\x03');
    }
    // String literals (double or single quoted — backtick not supported yet)
    e = e.replace(/(&quot;[^&\n]*?&quot;|&#39;[^&\n]*?&#39;)/g,
      '\x01hl-string\x02$1\x03');
  } else if (l === 'vue') {
    // HTML comments
    e = e.replace(/(&lt;!--[\s\S]*?--&gt;)/g, '\x01hl-comment\x02$1\x03');
    // Vue directives: v-if, v-for, v-model, v-show, v-bind:, v-on:, :bind, @event
    e = e.replace(/\b(v-[a-z]+|:[a-z]+|@[a-z]+)\b/g,
      '\x01hl-vue-directive\x02$1\x03');
    // Tag names (same as HTML)
    e = e.replace(/(&lt;\/?)([\w-]+)/g, '$1\x01hl-tag\x02$2\x03');
    // Attribute names
    e = e.replace(/([\w-]+)(=&quot;)/g, '\x01hl-attr\x02$1\x03$2');
    // String literals
    e = e.replace(/(&quot;[^&\n]*?&quot;|&#39;[^&\n]*?&#39;)/g,
      '\x01hl-string\x02$1\x03');
  }

  e = e.replace(/\x01([a-zA-Z0-9_-]+)\x02/g, '<span class="$1">');
  e = e.replace(/\x03/g, '</span>');
  return e;
}
