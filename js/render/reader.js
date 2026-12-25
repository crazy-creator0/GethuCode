import { guardLoops, guardHtml } from '../engine/loopGuard.js';
import { setupFor, mountPythonSetup, suggestPythonSetup } from './pythonSetup.js';
import { mountRecall } from './recall.js';
import { assistEditor } from './editorAssist.js';
import { esc, renderApp, updateSidebarChapters } from './layout.js';
import { renderLessonSummary } from './lessonSummary.js';
import { escHtml } from '../utils/dom.js';
import { STATE, LAST_RESULT } from '../engine/app-context.js';
import { VIEW } from '../engine/view-state.js';
import { LESSONS, TUTORIAL_CACHE } from '../data/lessons.js';
import { CHALLENGES } from '../data/challenges.js';
import { getAllChallenges, resolveTrackId } from '../data/challengeLoader.js';
import { exerciseCardHtml } from './exercise.js';
import { TRACKS } from '../data/constants.js';
import { nextPythonTracks, isChallengePassed, isTrackComplete, trackChallenges } from '../engine/core.js';
import { saveProgress } from '../engine/state.js';
import { tracePython, warmPython, runSqlPreview } from '../engine/executor.js';
import { sqlResultDoc } from '../engine/sqlrun.js';
import { nodePreviewDoc } from '../engine/nodekit.js';
import { pyVizDoc, pyVizLoadingDoc, pyVizPlaceholderDoc } from './pyviz.js';
import { pyDemoFor, showPythonDemo } from './pydemo.js';
import { buildLabStepper, chapterLabs, foldDeeper } from './labsteps.js';
import { readyNote } from './readyNote.js';
import { chapterMark } from './sidebar.js';
import { chapterKey, labCounts, labStatus, markLab, nextLab, saveLabIndex } from '../engine/labs.js';
import { mountPlaygrounds } from './playground.js';
import { htmlDemoFor, showHtmlDemo } from './htmldemo.js';
import { openMetaphorList, openMetaphor, METAPHORS } from './metaphor.js';
import { trapFocus, releaseFocus } from '../utils/focus.js';
import { showToast } from '../utils/toast.js';
import { runJava, warmJava } from '../engine/java/client.js';
import { RUNNERS } from '../engine/runners.js';
import { highlightJava } from '../utils/javaHighlight.js';
import { highlightPython } from '../utils/pythonHighlight.js';
import { highlightPhp } from '../utils/phpHighlight.js';
import { highlightGo } from '../utils/goHighlight.js';
import { highlightCsharp } from '../utils/csharpHighlight.js';
import { highlightRuby } from '../utils/rubyHighlight.js';
import { highlightKotlin } from '../utils/kotlinHighlight.js';
import { highlightSwift } from '../utils/swiftHighlight.js';
import { highlightRust } from '../utils/rustHighlight.js';
import { goalLanguage } from '../engine/drill.js';
import { bestVersion, versionsOf } from '../engine/versions.js';
import { currentGoal } from '../data/roadmap.js';
import { languageRow } from './taskLanguages.js';

let READER_STATE = {
  lessonId: null,  // current lesson id string
  chapterIdx: 0      // 0-based index of visible chapter
};

// XP earned this lesson session (quiz answers only)

// ── TUTORIAL_CACHE is declared in lessons.js — DO NOT redeclare ──

// Cache for parsed chapter objects keyed by lessonId (avoid re-parsing markdown)
let CHAPTER_CACHE = {};
// Lab records per lesson, one list per chapter
let LAB_CACHE = {};
const TOC_KEY = 'gethucode.toc'; // 'open' or 'closed'

const FETCH_RETRIES = 3;
const FETCH_RETRY_DELAY_MS = 1000;

function fetchWithRetry(url, retries, delay) {
  retries = retries || FETCH_RETRIES;
  delay = delay || FETCH_RETRY_DELAY_MS;
  return fetch(url).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status + ' loading ' + url);
    return r.text();
  }).catch(function (err) {
    if (retries > 0) {
      return new Promise(function (resolve) {
        setTimeout(function () { resolve(fetchWithRetry(url, retries - 1, delay * 2)); }, delay);
      });
    }
    throw err;
  });
}

function fetchLesson(lessonId) {
  let lesson = LESSONS.find(function (l) { return l.id === lessonId; });
  if (!lesson) return Promise.reject(new Error('Lesson not found: ' + lessonId));

  if (TUTORIAL_CACHE[lessonId]) return Promise.resolve(TUTORIAL_CACHE[lessonId]);

  if (window.location.protocol === 'file:') {
    return Promise.reject(new Error(
      'CORS error: Cannot load tutorial file from disk. ' +
      'Serve the folder with a local HTTP server:\n\n' +
      '  npx serve .\n\n' +
      'Then open http://localhost:3000 (or the URL shown).'
    ));
  }

  return fetchWithRetry(lesson.path)
    .then(function (text) {
      TUTORIAL_CACHE[lessonId] = text;
      return text;
    });
}

// ==================== CHAPTER DEMOS ====================
// Per-chapter interactive demo configurations.
// Each entry defines: title, language, starter code, controls, and a preview builder.
// If no entry exists for a chapter, the lesson-wide fallback is used.

const CHAPTER_DEMOS = {
  html: {
    1: {
      title: 'Tag Explorer',
      lang: 'html',
      starterCode: '<!-- Block Elements -->\n<h1>Heading 1</h1>\n<h2>Heading 2</h2>\n<p>A paragraph with <strong>bold</strong>, <em>italic</em>, and <a href="#">a link</a>.</p>\n<ul>\n  <li>Unordered list item</li>\n  <li>Another item</li>\n</ul>\n\n<!-- Inline Elements -->\n<p>\n  <span>Inline span</span>\n  <code>code snippet</code>\n  <mark>highlighted</mark>\n</p>\n\n<!-- Void Element -->\n<hr>\n<img src="https://placehold.co/240x80/5FA8FF/fff?text=Tag+Explorer" alt="Demo">\n\n<!-- Form Element -->\n<input type="text" placeholder="Type here...">',
      controls: [
        { label: 'Category', type: 'select', default: 'all', options: ['all', 'block', 'inline', 'void', 'form'] },
        { label: 'Show Anatomy', type: 'toggle', default: false },
        { label: 'Accent Color', type: 'color', default: '#5FA8FF' },
        { label: 'Background', type: 'color', default: '#0A0C10' },
        { label: 'Text Color', type: 'color', default: '#E7EAF0' },
        { label: 'Font Size', type: 'range', default: 15, min: 11, max: 22, step: 1, unit: 'px' }
      ],
      buildPreview: function (vals, code) {
        let cat = vals[0] || 'all';
        let anatomy = vals[1] === true || vals[1] === 'true';
        let pc = vals[2] || '#5FA8FF';
        let bg = vals[3] || '#0A0C10';
        let txt = vals[4] || '#E7EAF0';
        let size = vals[5] || 15;
        let dim = '#545D6D';
        let muted = '#8A93A3';

        function tag(label, attrs, inner, selfClose) {
          if (selfClose) return '<span class="tg">&lt;</span><span class="tn">' + label + '</span>' + (attrs ? ' <span class="ta">' + attrs + '</span>' : '') + '<span class="tg"> /&gt;</span>';
          return '<span class="tg">&lt;</span><span class="tn">' + label + '</span>' + (attrs ? ' <span class="ta">' + attrs + '</span>' : '') + '<span class="tg">&gt;</span>' + inner + '<span class="tg">&lt;/</span><span class="tn">' + label + '</span><span class="tg">&gt;</span>';
        }
        function el(cls, label, attrs, inner, selfClose) {
          let vis = (cat === 'all' || cat === cls) ? '' : 'display:none';
          if (!anatomy) return '<div class="row ' + cls + '" style="' + vis + '">' + inner + '</div>';
          return '<div class="row ' + cls + '" style="' + vis + '">' + '<div class="anat">' + tag(label, attrs, inner, selfClose) + '</div></div>';
        }

        let rows = '';
        rows += el('block', 'h1', '', '<h1 style="margin:0;color:' + pc + '">Heading 1</h1>');
        rows += el('block', 'h2', '', '<h2 style="margin:6px 0 0;color:' + pc + 'cc">Heading 2</h2>');
        rows += el('block', 'p', '', '<p style="margin:10px 0 0;line-height:1.6">A paragraph with <strong style="color:' + pc + '">bold</strong>, <em style="color:' + pc + '">italic</em>, and <a href="#" style="color:' + pc + ';text-decoration:underline">a link</a>.</p>');
        rows += el('block', 'ul', '', '<ul style="margin:8px 0 0;padding-left:20px;line-height:1.7"><li>Unordered list item</li><li>Another item</li></ul>');
        rows += el('inline', 'span', '', '<p style="margin:10px 0 0"><span style="background:' + pc + '22;color:' + pc + ';padding:2px 8px;border-radius:4px;font-size:0.85em">Inline span</span> <code style="background:#1a1f28;padding:2px 8px;border-radius:4px;color:' + pc + ';font-size:0.85em">code snippet</code> <mark style="background:' + pc + '44;color:' + txt + ';padding:1px 4px;border-radius:3px">highlighted</mark></p>');
        rows += el('void', 'hr', '', '<hr style="border:none;border-top:1px solid ' + pc + '44;margin:12px 0">');
        rows += el('void', 'img', 'src="..." alt="Demo"', '<img src="https://placehold.co/240x80/' + pc.replace('#', '') + '/fff?text=Tag+Explorer" alt="Demo" style="border-radius:8px;display:block;margin:6px 0;max-width:240px">');
        rows += el('form', 'input', 'type="text" placeholder="..."', '<input type="text" placeholder="Type here..." style="padding:8px 12px;border-radius:6px;border:1px solid ' + pc + '55;background:' + bg + ';color:' + txt + ';font-size:' + size + 'px;width:100%;max-width:280px;margin:6px 0">');

        let anatCSS = anatomy ? '.tg{color:' + dim + ';font-weight:400}.tn{color:' + pc + ';font-weight:600}.ta{color:#F5A623;font-weight:400}.anat{font-family:monospace;font-size:11px;line-height:1.6;padding:6px 10px;background:#0d1117;border-radius:6px;border:1px solid ' + pc + '22;margin:4px 0;overflow-x:auto;white-space:nowrap}' : '';

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{background:' + bg + ';color:' + txt + ';font-size:' + size + 'px;font-family:system-ui,sans-serif;padding:20px;margin:0}.row{margin-bottom:12px;padding:10px 14px;background:' + bg + ';border:1px solid ' + pc + '18;border-radius:8px;transition:border-color .15s}.row:hover{border-color:' + pc + '55}.block{display:block}.inline{display:inline-block}.void{}.form{}.hdr{font-size:11px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}' + anatCSS + '</style></head><body><div class="hdr">' + (cat === 'all' ? 'All Tag Categories' : cat.charAt(0).toUpperCase() + cat.slice(1) + ' Elements') + (anatomy ? ' — Anatomy View' : '') + '</div>' + rows + '</body></html>';
      }
    },
    2: {
      title: 'Document Structure',
      lang: 'html',
      starterCode: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>My Page</title>\n</head>\n<body>\n  <header>\n    <h1>Site Title</h1>\n    <nav>\n      <a href="#">Home</a>\n      <a href="#">About</a>\n    </nav>\n  </header>\n  <main>\n    <article>\n      <h2>Article Title</h2>\n      <p>Content here...</p>\n    </article>\n  </main>\n  <footer>\n    <p>&copy; 2026</p>\n  </footer>\n</body>\n</html>',
      controls: [
        { label: 'Viewport', type: 'select', default: 'desktop', options: ['desktop', 'tablet', 'mobile'] },
        { label: 'Show Head', type: 'toggle', default: true },
        { label: 'Show Outline', type: 'toggle', default: true },
        { label: 'Primary Color', type: 'color', default: '#5FA8FF' },
        { label: 'Background', type: 'color', default: '#0A0C10' },
        { label: 'Text Color', type: 'color', default: '#E7EAF0' }
      ],
      buildPreview: function (vals, code) {
        let vp = vals[0] || 'desktop';
        let showHead = vals[1] === true || vals[1] === 'true';
        let showOutline = vals[2] === true || vals[2] === 'true';
        let pc = vals[3] || '#5FA8FF';
        let bg = vals[4] || '#0A0C10';
        let txt = vals[5] || '#E7EAF0';
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let vpW = vp === 'desktop' ? '100%' : vp === 'tablet' ? '768px' : '375px';
        let vpLabel = vp === 'desktop' ? '100%' : vp === 'tablet' ? '768px' : '375px';

        function sec(name, color, children) {
          return '<div style="border-left:3px solid ' + color + ';margin:4px 0 4px 12px;padding:6px 10px;border-radius:0 6px 6px 0;background:' + color + '0a">' +
            '<div style="font-size:10px;color:' + color + ';font-weight:600;font-family:monospace;margin-bottom:4px">&lt;' + name + '&gt;</div>' +
            children + '</div>';
        }
        function leaf(text, color) {
          return '<div style="font-size:11px;color:' + txt + ';padding:2px 0 2px 8px">' + text + '</div>';
        }

        let headBlock = '';
        if (showHead) {
          headBlock = sec('head', '#F5A623',
            leaf('<span style="color:#F5A623">charset</span> UTF-8') +
            leaf('<span style="color:#F5A623">viewport</span> width=device-width') +
            leaf('<span style="color:#F5A623">title</span> My Page')
          );
        }

        let bodyBlock = sec('body', pc,
          sec('header', '#35D999',
            leaf('h1 → "Site Title"') +
            sec('nav', '#35D999',
              leaf('a → Home') +
              leaf('a → About')
            )
          ) +
          sec('main', pc,
            sec('article', '#A78BFA',
              leaf('h2 → "Article Title"') +
              leaf('p → "Content here..."')
            )
          ) +
          sec('footer', '#FF6B6B',
            leaf('p → "© 2026"')
          )
        );

        let outlineBlock = '';
        if (showOutline) {
          outlineBlock = '<div style="background:#141922;border:1px solid ' + pc + '33;border-radius:8px;padding:10px;margin-bottom:12px">' +
            '<div style="font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px;font-weight:600">Document Outline</div>' +
            '<div style="font-size:12px;line-height:1.8">' +
            '<div style="color:' + pc + '">&#9654; h1 <span style="color:' + muted + '">Site Title</span></div>' +
            '<div style="color:' + pc + ';padding-left:16px">&#9654; h2 <span style="color:' + muted + '">Article Title</span></div>' +
            '</div></div>';
        }

        let pageShell = '<div style="max-width:' + vpW + ';margin:0 auto;border:1px solid ' + pc + '33;border-radius:8px;overflow:hidden;background:' + bg + '">' +
          '<div style="background:#141922;padding:4px 10px;border-bottom:1px solid ' + pc + '22;display:flex;align-items:center;gap:6px">' +
          '<span style="width:8px;height:8px;border-radius:50%;background:#FF6B6B"></span>' +
          '<span style="width:8px;height:8px;border-radius:50%;background:#F5A623"></span>' +
          '<span style="width:8px;height:8px;border-radius:50%;background:#35D999"></span>' +
          '<span style="flex:1;text-align:center;font-size:10px;color:' + muted + ';font-family:monospace">' + vpLabel + '</span>' +
          '</div>' +
          '<div style="padding:0">' + headBlock + bodyBlock + '</div></div>';

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{background:' + bg + ';color:' + txt + ';font-family:system-ui,sans-serif;padding:16px;margin:0;font-size:13px}</style></head><body>' + outlineBlock + pageShell + '</body></html>';
      }
    },
    5: {
      title: 'Media Explorer',
      lang: 'html',
      starterCode: '<figure>\n  <img src="https://placehold.co/400x200/5FA8FF/fff?text=Photo" alt="Sample photo">\n  <figcaption>A sample photograph</figcaption>\n</figure>\n\n<video controls width="100%">\n  <source src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4" type="video/mp4">\n  Your browser does not support HTML video.\n</video>\n\n<audio controls style="width:100%">\n  <source src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" type="audio/mpeg">\n  Your browser does not support HTML audio.\n</audio>',
      controls: [
        { label: 'Media Type', type: 'select', default: 'all', options: ['all', 'image', 'video', 'audio'] },
        { label: 'Show Captions', type: 'toggle', default: true },
        { label: 'Lazy Load', type: 'toggle', default: false },
        { label: 'Object Fit', type: 'select', default: 'cover', options: ['cover', 'contain', 'fill', 'none'] },
        { label: 'Border Radius', type: 'range', default: 10, min: 0, max: 24, step: 2, unit: 'px' },
        { label: 'Accent Color', type: 'color', default: '#5FA8FF' },
        { label: 'Background', type: 'color', default: '#0A0C10' }
      ],
      buildPreview: function (vals, code) {
        let type = vals[0] || 'all';
        let captions = vals[1] === true || vals[1] === 'true';
        let lazy = vals[2] === true || vals[2] === 'true';
        let fit = vals[3] || 'cover';
        let rad = vals[4] || 10;
        let pc = vals[5] || '#5FA8FF';
        let bg = vals[6] || '#0A0C10';
        let txt = '#E7EAF0';
        let muted = '#8A93A3';
        let loading = lazy ? ' loading="lazy"' : '';

        function card(title, tag, badge, content) {
          let show = (type === 'all' || type === tag);
          if (!show) return '';
          return '<div style="margin-bottom:16px;border:1px solid ' + pc + '22;border-radius:10px;overflow:hidden;background:' + bg + '">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 14px;border-bottom:1px solid ' + pc + '15">' +
            '<span style="font-size:12px;font-weight:600;color:' + pc + '">&lt;' + tag + '&gt;</span>' +
            '<span style="font-size:9px;background:' + pc + '22;color:' + pc + ';padding:2px 8px;border-radius:10px">' + badge + '</span>' +
            '</div>' +
            '<div style="padding:12px">' + content + '</div>' +
            '</div>';
        }

        let imgBlock = card('Image', 'img', 'void element',
          '<img src="https://placehold.co/400x200/' + pc.replace('#', '') + '/fff?text=Photo" alt="Sample photo"' + loading + ' style="width:100%;height:180px;object-fit:' + fit + ';border-radius:' + rad + 'px;display:block">' +
          (captions ? '<div style="margin-top:8px;padding:8px 12px;background:#141922;border-radius:6px;font-size:12px;color:' + muted + '">' +
            '<span style="color:' + pc + ';font-weight:600">fig: </span>A sample photograph' +
            '<div style="margin-top:6px;font-size:10px;color:' + dim + ';font-family:monospace">src="photo.jpg" alt="Sample photo"' + (lazy ? ' loading="lazy"' : '') + ' style="object-fit: ' + fit + '"</div></div>' : '')
        );

        let vidBlock = card('Video', 'video', 'with controls',
          '<video controls style="width:100%;height:180px;border-radius:' + rad + 'px;background:#000;display:block;object-fit:' + fit + '">' +
          '<source src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4" type="video/mp4">' +
          '</video>' +
          (captions ? '<div style="margin-top:8px;padding:8px 12px;background:#141922;border-radius:6px;font-size:12px;color:' + muted + '">' +
            '<span style="color:' + pc + ';font-weight:600">tag: </span>&lt;video controls width="100%"&gt;' +
            '<div style="margin-top:4px;font-size:10px;color:' + dim + '">Fallback: Your browser does not support HTML video.</div></div>' : '')
        );

        let audBlock = card('Audio', 'audio', 'with controls',
          '<audio controls style="width:100%">' +
          '<source src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" type="audio/mpeg">' +
          '</audio>' +
          (captions ? '<div style="margin-top:8px;padding:8px 12px;background:#141922;border-radius:6px;font-size:12px;color:' + muted + '">' +
            '<span style="color:' + pc + ';font-weight:600">tag: </span>&lt;audio controls&gt;' +
            '<div style="margin-top:4px;font-size:10px;color:' + dim + '">Fallback: Your browser does not support HTML audio.</div></div>' : '')
        );

        let content = imgBlock + vidBlock + audBlock;
        if (!content) content = '<div style="padding:40px;text-align:center;color:' + muted + '">Select a media type from the controls</div>';

        let dim = '#545D6D';

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{background:' + bg + ';color:' + txt + ';font-family:system-ui,sans-serif;padding:16px;margin:0;font-size:13px}</style></head><body>' + content + '</body></html>';
      }
    },
    8: {
      title: 'Semantic HTML Tree',
      lang: 'html',
      starterCode: '<header>\n  <nav>\n    <ul>\n      <li><a href="/">Home</a></li>\n      <li><a href="/blog">Blog</a></li>\n    </ul>\n  </nav>\n</header>\n<main>\n  <article>\n    <h1>Blog Post</h1>\n    <p>Posted on <time datetime="2026-01-01">Jan 1</time></p>\n    <section>\n      <h2>Introduction</h2>\n      <p>Content...</p>\n    </section>\n  </article>\n  <aside>\n    <h3>Related</h3>\n    <ul>\n      <li>Link 1</li>\n      <li>Link 2</li>\n    </ul>\n  </aside>\n</main>\n<footer>\n  <p>&copy; 2026</p>\n</footer>',
      controls: [
        { label: 'View Mode', type: 'select', default: 'outline', options: ['outline', 'landmarks', 'accessibility', 'nested'] },
        { label: 'Show Roles', type: 'toggle', default: true },
        { label: 'Accent Color', type: 'color', default: '#5FA8FF' },
        { label: 'Background', type: 'color', default: '#0A0C10' },
        { label: 'Text Color', type: 'color', default: '#E7EAF0' }
      ],
      buildPreview: function (vals, code) {
        let mode = vals[0] || 'outline';
        let showRoles = vals[1] === true || vals[1] === 'true';
        let pc = vals[2] || '#5FA8FF';
        let bg = vals[3] || '#0A0C10';
        let txt = vals[4] || '#E7EAF0';
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let green = '#35D999';
        let orange = '#F5A623';
        let red = '#FF6B6B';
        let purple = '#A78BFA';

        function tag(name, role, color) {
          let roleStr = showRoles && role ? ' <span style="font-size:9px;color:' + color + ';background:' + color + '18;padding:1px 6px;border-radius:4px">' + role + '</span>' : '';
          return '<span style="color:' + color + ';font-weight:600;font-family:monospace;font-size:11px">&lt;' + name + '&gt;</span>' + roleStr;
        }

        if (mode === 'outline') {
          let tree = '<div style="font-size:12px;line-height:2">' +
            '<div>' + tag('header', 'banner', green) + '</div>' +
            '<div style="padding-left:20px">' + tag('nav', 'navigation', green) + ' → <a href="#" style="color:' + pc + ';text-decoration:none">Home</a> | <a href="#" style="color:' + pc + ';text-decoration:none">Blog</a></div>' +
            '<div>' + tag('main', 'main', pc) + '</div>' +
            '<div style="padding-left:20px">' + tag('article', 'article', purple) + '</div>' +
            '<div style="padding-left:40px">h1 → "Blog Post"</div>' +
            '<div style="padding-left:40px">time → "Jan 1"</div>' +
            '<div style="padding-left:40px">' + tag('section', '', purple) + ' → h2 "Introduction"</div>' +
            '<div style="padding-left:20px">' + tag('aside', 'complementary', red) + ' → h3 "Related"</div>' +
            '<div>' + tag('footer', 'contentinfo', orange) + ' → p "© 2026"</div>' +
            '</div>';
          return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{background:' + bg + ';color:' + txt + ';font-family:system-ui,sans-serif;padding:16px;margin:0}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}</style></head><body><div class="hdr">Document Outline</div>' + tree + '</body></html>';
        }

        if (mode === 'landmarks') {
          let landmarks = [
            { tag: 'header', role: 'banner', color: green, desc: 'Site-wide header — logo, nav' },
            { tag: 'nav', role: 'navigation', color: green, desc: 'Primary navigation links' },
            { tag: 'main', role: 'main', color: pc, desc: 'Primary page content' },
            { tag: 'article', role: 'article', color: purple, desc: 'Self-contained content' },
            { tag: 'aside', role: 'complementary', color: red, desc: 'Related sidebar content' },
            { tag: 'footer', role: 'contentinfo', color: orange, desc: 'Site-wide footer' }
          ];
          let cards = landmarks.map(function (l) {
            return '<div style="display:flex;gap:12px;align-items:flex-start;padding:10px 14px;margin-bottom:6px;background:' + l.color + '0a;border-left:3px solid ' + l.color + ';border-radius:0 8px 8px 0">' +
              '<div style="min-width:80px">' +
              '<div style="font-family:monospace;font-size:12px;color:' + l.color + ';font-weight:600">&lt;' + l.tag + '&gt;</div>' +
              (showRoles ? '<div style="font-size:9px;color:' + l.color + ';margin-top:2px">role="' + l.role + '"</div>' : '') +
              '</div>' +
              '<div style="font-size:12px;color:' + muted + ';line-height:1.4">' + l.desc + '</div>' +
              '</div>';
          }).join('');
          return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{background:' + bg + ';color:' + txt + ';font-family:system-ui,sans-serif;padding:16px;margin:0}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}</style></head><body><div class="hdr">Landmark Regions</div>' + cards + '</body></html>';
        }

        if (mode === 'accessibility') {
          let a11y = [
            { el: 'h1', score: 'A', color: green, note: 'One h1 per page ✓' },
            { el: 'time[datetime]', score: 'A', color: green, note: 'Machine-readable date ✓' },
            { el: 'nav > ul > li > a', score: 'A', color: green, note: 'Keyboard accessible links ✓' },
            { el: 'article', score: 'A', color: green, note: 'Screen reader landmark ✓' },
            { el: 'aside', score: 'A', color: green, note: 'Complementary landmark ✓' },
            { el: 'img[alt]', score: 'A', color: green, note: 'Alt text provided ✓' },
            { el: 'a[href]', score: 'AA', color: orange, note: 'Ensure visible focus ring' },
            { el: 'footer', score: 'A', color: green, note: 'Contentinfo landmark ✓' }
          ];
          let rows = a11y.map(function (a) {
            return '<div style="display:flex;align-items:center;gap:10px;padding:8px 12px;margin-bottom:4px;border-radius:6px;background:' + bg + '">' +
              '<span style="font-family:monospace;font-size:11px;color:' + pc + ';min-width:120px">' + a.el + '</span>' +
              '<span style="font-size:10px;font-weight:700;color:' + a.color + ';min-width:24px">' + a.score + '</span>' +
              '<span style="font-size:11px;color:' + muted + '">' + a.note + '</span>' +
              '</div>';
          }).join('');
          return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{background:' + bg + ';color:' + txt + ';font-family:system-ui,sans-serif;padding:16px;margin:0}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}</style></head><body><div class="hdr">Accessibility Audit</div>' + rows + '</body></html>';
        }

        // Nested mode
        function nest(tag, role, color, children, indent) {
          let pad = indent * 16;
          return '<div style="padding-left:' + pad + 'px;margin:3px 0">' +
            '<div style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:6px;background:' + color + '0d;border:1px solid ' + color + '22">' +
            '<span style="font-family:monospace;font-size:11px;color:' + color + ';font-weight:600">&lt;' + tag + '&gt;</span>' +
            (showRoles && role ? '<span style="font-size:9px;color:' + color + '">&lt;' + role + '&gt;</span>' : '') +
            '</div>' + children + '</div>';
        }
        let nested = nest('header', null, green,
          nest('nav', 'navigation', green, '', 2), 0) +
          nest('main', null, pc,
            nest('article', null, purple,
              nest('section', null, purple, '', 3), 2) +
            nest('aside', 'complementary', red, '', 2), 0) +
          nest('footer', null, orange, '', 0);

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{background:' + bg + ';color:' + txt + ';font-family:system-ui,sans-serif;padding:16px;margin:0;font-size:13px}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}</style></head><body><div class="hdr">Nested Structure</div>' + nested + '</body></html>';
      }
    }
  },
  css: {
    1: {
      title: 'CSS Cascade Explorer',
      lang: 'css',
      starterCode: '/* Try changing selector types to see specificity in action */\n.box { color: blue; font-size: 18px; }\n#special { color: red; }\n.item { color: green; font-weight: bold; }',
      controls: [
        { label: 'Selector Focus', type: 'select', default: 'all', options: ['all', 'element', 'class', 'id'] },
        { label: 'Show Scores', type: 'toggle', default: true },
        { label: 'Accent Color', type: 'color', default: '#5FA8FF' },
        { label: 'Background', type: 'color', default: '#0A0C10' },
        { label: 'Text Color', type: 'color', default: '#E7EAF0' },
        { label: 'Font Size', type: 'range', default: 15, min: 11, max: 22, step: 1, unit: 'px' }
      ],
      buildPreview: function (vals, code) {
        let focus = vals[0] || 'all';
        let scores = vals[1] === true || vals[1] === 'true';
        let pc = vals[2] || '#5FA8FF';
        let bg = vals[3] || '#0A0C10';
        let txt = vals[4] || '#E7EAF0';
        let size = vals[5] || 15;
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let green = '#35D999';
        let orange = '#F5A623';
        let red = '#FF6B6B';
        let purple = '#A78BFA';

        function ruleRow(selector, score, color, props, winning) {
          let show = (focus === 'all' || focus === score.type);
          if (!show) return '';
          let border = winning ? 'border-left:3px solid ' + color : 'border-left:3px solid transparent';
          let bgWin = winning ? color + '0d' : 'transparent';
          return '<div style="padding:8px 12px;margin-bottom:6px;border-radius:0 8px 8px 0;' + border + ';background:' + bgWin + '">' +
            '<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">' +
            '<span style="font-family:monospace;font-size:12px;color:' + color + ';font-weight:600">' + selector + '</span>' +
            (scores ? '<span style="font-size:9px;color:' + color + ';background:' + color + '18;padding:2px 8px;border-radius:10px;font-family:monospace">' + score.value + '</span>' : '') +
            (winning ? '<span style="font-size:9px;color:' + green + ';background:' + green + '18;padding:2px 8px;border-radius:10px">wins</span>' : '') +
            '</div>' +
            '<div style="font-size:11px;color:' + muted + ';font-family:monospace;padding-left:8px">' + props + '</div>' +
            '</div>';
        }

        let rules = [
          ruleRow('p', { value: '0-0-1', type: 'element' }, dim, 'color: <span style="color:' + dim + '">blue</span>; font-size: 18px;', false),
          ruleRow('.box', { value: '0-1-0', type: 'class' }, orange, 'color: <span style="color:' + orange + '">orange</span>; font-weight: bold;', false),
          ruleRow('#special', { value: '1-0-0', type: 'id' }, red, 'color: <span style="color:' + red + '">red</span>; font-size: 24px;', true),
          ruleRow('.box .title', { value: '0-2-0', type: 'class' }, purple, 'color: <span style="color:' + purple + '">purple</span>; text-decoration: underline;', false),
          ruleRow('p.intro', { value: '0-1-1', type: 'class' }, pc, 'color: <span style="color:' + pc + '">accent</span>; line-height: 1.8;', false)
        ].filter(Boolean).join('');

        let previewBox = '<div style="padding:16px 20px;margin:12px 0;border:1px solid ' + pc + '22;border-radius:8px;background:' + bg + '">' +
          '<div style="color:' + red + ';font-size:' + size + 'px;font-weight:bold">This text wins — #special has specificity 1-0-0</div>' +
          '<div style="font-size:11px;color:' + muted + ';margin-top:6px">The ID selector beats all class and element selectors</div></div>';

        let specificityRef = '<div style="background:#141922;border:1px solid ' + pc + '22;border-radius:8px;padding:10px 14px;margin-top:12px">' +
          '<div style="font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px;font-weight:600">Specificity Hierarchy</div>' +
          '<div style="font-size:12px;line-height:1.8">' +
          '<span style="color:' + red + ';font-weight:600">1-0-0</span> <span style="color:' + muted + '">ID selector (#id)</span><br>' +
          '<span style="color:' + purple + ';font-weight:600">0-1-0</span> <span style="color:' + muted + '">Class / attribute / pseudo-class (.class)</span><br>' +
          '<span style="color:' + dim + ';font-weight:600">0-0-1</span> <span style="color:' + muted + '">Element / pseudo-element (p, ::before)</span>' +
          '</div></div>';

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{background:' + bg + ';color:' + txt + ';font-family:system-ui,sans-serif;padding:16px;margin:0;font-size:' + size + 'px}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}</style></head><body><div class="hdr">Cascade Rules by Specificity</div>' + rules + previewBox + specificityRef + '</body></html>';
      }
    },
    5: {
      title: 'Flexbox Playground',
      lang: 'css',
      starterCode: '.container {\n  display: flex;\n  flex-direction: row;\n  justify-content: flex-start;\n  align-items: stretch;\n  gap: 12px;\n  padding: 16px;\n  min-height: 200px;\n  background: #141922;\n  border-radius: 10px;\n}\n\n.item {\n  flex: 1;\n  padding: 20px;\n  border-radius: 8px;\n  text-align: center;\n  font-weight: 600;\n  color: #fff;\n}',
      controls: [
        { label: 'Direction', type: 'select', default: 'row', options: ['row', 'row-reverse', 'column', 'column-reverse'] },
        { label: 'Justify', type: 'select', default: 'flex-start', options: ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'] },
        { label: 'Align', type: 'select', default: 'stretch', options: ['stretch', 'center', 'flex-start', 'flex-end', 'baseline'] },
        { label: 'Wrap', type: 'select', default: 'nowrap', options: ['nowrap', 'wrap', 'wrap-reverse'] },
        { label: 'Gap', type: 'range', default: 12, min: 0, max: 40, step: 2, unit: 'px' },
        { label: 'Items', type: 'range', default: 4, min: 1, max: 8, step: 1, unit: '' },
        { label: 'Show Code', type: 'toggle', default: true }
      ],
      buildPreview: function (vals, code) {
        let dir = vals[0] || 'row';
        let justify = vals[1] || 'flex-start';
        let align = vals[2] || 'stretch';
        let wrap = vals[3] || 'nowrap';
        let gap = vals[4] || 12;
        let count = parseInt(vals[5]) || 4;
        let showCode = vals[6] === true || vals[6] === 'true';
        let bg = '#0A0C10';
        let txt = '#E7EAF0';
        let muted = '#8A93A3';
        let pc = '#5FA8FF';
        let colors = ['#5FA8FF', '#35D999', '#F5A623', '#FF6B6B', '#A78BFA', '#FFD43B', '#FF8787', '#69DB7C'];

        let items = '';
        for (let i = 0; i < Math.min(count, 8); i++) {
          let h = 40 + Math.floor(Math.random() * 60);
          items += '<div class="item" style="background:' + colors[i % 8] + ';min-height:' + (align === 'stretch' ? '40px' : h + 'px') + ';flex:' + (i === 0 ? '2' : '1') + '">' +
            '<div style="font-size:14px">' + (i + 1) + '</div>' +
            '<div style="font-size:9px;opacity:0.7;margin-top:2px">flex: ' + (i === 0 ? '2' : '1') + '</div>' +
            '</div>';
        }

        let codeBlock = showCode ? '<div style="background:#0d1117;border:1px solid ' + pc + '22;border-radius:8px;padding:10px 14px;margin-top:12px;font-family:monospace;font-size:11px;line-height:1.7;color:' + muted + '">' +
          '<span style="color:' + pc + '">display</span>: flex;<br>' +
          '<span style="color:' + pc + '">flex-direction</span>: ' + dir + ';<br>' +
          '<span style="color:' + pc + '">justify-content</span>: ' + justify + ';<br>' +
          '<span style="color:' + pc + '">align-items</span>: ' + align + ';<br>' +
          '<span style="color:' + pc + '">flex-wrap</span>: ' + wrap + ';<br>' +
          '<span style="color:' + pc + '">gap</span>: ' + gap + 'px;' +
          '</div>' : '';

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:' + txt + ';font-family:system-ui,sans-serif}.container{display:flex;flex-direction:' + dir + ';justify-content:' + justify + ';align-items:' + align + ';flex-wrap:' + wrap + ';gap:' + gap + 'px;padding:16px;background:#141922;border-radius:10px;min-height:200px;border:1px solid #232A35}.item{padding:16px;border-radius:8px;text-align:center;color:#fff;font-weight:600;min-width:60px;transition:all .2s}.item:hover{transform:scale(1.05);filter:brightness(1.1)}.label{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px;font-weight:600}</style></head><body><div class="label">Flexbox Layout</div><div class="container">' + items + '</div>' + codeBlock + '</body></html>';
      }
    },
    6: {
      title: 'CSS Grid Builder',
      lang: 'css',
      starterCode: '.grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  grid-template-rows: auto;\n  gap: 12px;\n  padding: 16px;\n}',
      controls: [
        { label: 'Columns', type: 'range', default: 3, min: 1, max: 6, step: 1, unit: '' },
        { label: 'Rows', type: 'range', default: 2, min: 1, max: 4, step: 1, unit: '' },
        { label: 'Gap', type: 'range', default: 12, min: 0, max: 32, step: 2, unit: 'px' },
        { label: 'Cell Height', type: 'range', default: 80, min: 40, max: 160, step: 10, unit: 'px' },
        { label: 'Span Item', type: 'select', default: 'none', options: ['none', '1', '2', '3'] },
        { label: 'Show Grid Areas', type: 'toggle', default: true },
        { label: 'Show Code', type: 'toggle', default: true }
      ],
      buildPreview: function (vals, code) {
        let cols = parseInt(vals[0]) || 3;
        let rows = parseInt(vals[1]) || 2;
        let gap = vals[2] || 12;
        let h = vals[3] || 80;
        let span = vals[4] || 'none';
        let areas = vals[5] === true || vals[5] === 'true';
        let showCode = vals[6] === true || vals[6] === 'true';
        let bg = '#0A0C10';
        let txt = '#E7EAF0';
        let muted = '#8A93A3';
        let pc = '#5FA8FF';
        let colors = ['#5FA8FF', '#35D999', '#F5A623', '#FF6B6B', '#A78BFA', '#FFD43B', '#FF8787', '#69DB7C', '#748FFC', '#F783AC', '#63E6BE', '#FFD43B'];

        let total = cols * rows;
        let items = '';
        for (let i = 0; i < Math.min(total, 12); i++) {
          let spanStyle = (span !== 'none' && i === 0) ? 'grid-column:span ' + span + ';' : '';
          let areaLabel = areas ? '<div style="font-size:9px;opacity:0.6;margin-top:4px">area-' + (i + 1) + '</div>' : '';
          items += '<div class="item" style="background:' + colors[i % 12] + ';height:' + h + 'px;' + spanStyle + '">' +
            '<div style="font-size:18px;font-weight:700">' + (i + 1) + '</div>' + areaLabel + '</div>';
        }

        let codeBlock = showCode ? '<div style="background:#0d1117;border:1px solid ' + pc + '22;border-radius:8px;padding:10px 14px;margin-top:12px;font-family:monospace;font-size:11px;line-height:1.7;color:' + muted + '">' +
          '<span style="color:' + pc + '">display</span>: grid;<br>' +
          '<span style="color:' + pc + '">grid-template-columns</span>: repeat(' + cols + ', 1fr);<br>' +
          '<span style="color:' + pc + '">grid-template-rows</span>: repeat(' + rows + ', auto);<br>' +
          '<span style="color:' + pc + '">gap</span>: ' + gap + 'px;' +
          (span !== 'none' ? '<br><span style="color:#F5A623">/* first item spans ' + span + ' columns */</span>' : '') +
          '</div>' : '';

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:' + txt + ';font-family:system-ui,sans-serif}.grid{display:grid;grid-template-columns:repeat(' + cols + ',1fr);grid-template-rows:repeat(' + rows + ',auto);gap:' + gap + 'px;padding:16px;background:#141922;border-radius:10px;border:1px solid #232A35}.item{border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-weight:700;transition:all .2s}.item:hover{transform:scale(1.03);filter:brightness(1.1)}.label{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px;font-weight:600}</style></head><body><div class="label">CSS Grid Layout</div><div class="grid">' + items + '</div>' + codeBlock + '</body></html>';
      }
    }
  },
  javascript: {
    1: {
      title: 'Variables & Scope Explorer',
      lang: 'javascript',
      starterCode: 'let x = 10;\nconst y = 20;\nvar z = 30;\n\nfunction demo() {\n  let x = 100;\n  console.log("inner x:", x);\n  console.log("outer y:", y);\n  return x + y + z;\n}\n\nconsole.log("result:", demo());\nconsole.log("outer x:", x);',
      controls: [
        { label: 'View', type: 'select', default: 'console', options: ['console', 'scope-tree', 'memory'] },
        { label: 'Show Line Numbers', type: 'toggle', default: true },
        { label: 'Accent Color', type: 'color', default: '#5FA8FF' },
        { label: 'Background', type: 'color', default: '#0A0C10' }
      ],
      buildPreview: function (vals, code) {
        let view = vals[0] || 'console';
        let lineNums = vals[1] === true || vals[1] === 'true';
        let pc = vals[2] || '#5FA8FF';
        let bg = vals[3] || '#0A0C10';
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let green = '#35D999';
        let orange = '#F5A623';
        let red = '#FF6B6B';
        let purple = '#A78BFA';

        if (view === 'scope-tree') {
          return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}.scope{border-left:3px solid;padding:6px 12px;margin:4px 0;border-radius:0 8px 8px 0}.var{font-family:monospace;font-size:11px;padding:2px 8px;margin:2px 0;border-radius:4px;display:inline-block}</style></head><body><div class="hdr">Scope Tree</div>' +
            '<div class="scope" style="border-color:' + red + ';background:' + red + '08"><div style="font-size:11px;color:' + red + ';font-weight:600;margin-bottom:4px">Global Scope (var)</div>' +
            '<div class="var" style="background:' + red + '18;color:' + red + '">z = 30 <span style="color:' + dim + '">(var — function-scoped)</span></div></div>' +
            '<div class="scope" style="border-color:' + orange + ';background:' + orange + '08"><div style="font-size:11px;color:' + orange + ';font-weight:600;margin-bottom:4px">Global Scope (let/const)</div>' +
            '<div class="var" style="background:' + orange + '18;color:' + orange + '">x = 10 <span style="color:' + dim + '">(let — block-scoped)</span></div>' +
            '<div class="var" style="background:' + orange + '18;color:' + orange + '">y = 20 <span style="color:' + dim + '">(const — block-scoped)</span></div></div>' +
            '<div class="scope" style="border-color:' + green + ';background:' + green + '08"><div style="font-size:11px;color:' + green + ';font-weight:600;margin-bottom:4px">Function Scope — demo()</div>' +
            '<div class="var" style="background:' + green + '18;color:' + green + '">x = 100 <span style="color:' + dim + '">(shadows global x)</span></div>' +
            '<div style="font-size:10px;color:' + muted + ';margin-top:4px">↓ Can access y, z from parent scopes (closure)</div></div>' +
            '</body></html>';
        }

        if (view === 'memory') {
          return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}.mem{display:grid;grid-template-columns:100px 80px 1fr;gap:4px 12px;font-family:monospace;font-size:12px;align-items:center}.mem-label{color:' + muted + '}.mem-val{padding:4px 8px;border-radius:4px;text-align:center;font-weight:600}.mem-note{font-size:10px;color:' + dim + ';font-family:system-ui}</style></head><body><div class="hdr">Memory Allocation</div>' +
            '<div class="mem">' +
            '<div class="mem-label">x</div><div class="mem-val" style="background:' + orange + '22;color:' + orange + '">10</div><div class="mem-note">let — cannot redeclare, CAN reassign</div>' +
            '<div class="mem-label">y</div><div class="mem-val" style="background:' + green + '22;color:' + green + '">20</div><div class="mem-note">const — cannot redeclare OR reassign</div>' +
            '<div class="mem-label">z</div><div class="mem-val" style="background:' + red + '22;color:' + red + '">30</div><div class="mem-note">var — hoisted, function-scoped, CAN reassign</div>' +
            '</div>' +
            '<div style="margin-top:16px;padding:10px;background:#141922;border:1px solid ' + pc + '22;border-radius:8px">' +
            '<div style="font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px">Key Differences</div>' +
            '<div style="font-size:12px;line-height:1.8">' +
            '<span style="color:' + red + '">var</span> → <span style="color:' + muted + '">hoisted, function-scoped, can reassign</span><br>' +
            '<span style="color:' + orange + '">let</span> → <span style="color:' + muted + '">NOT hoisted, block-scoped, can reassign</span><br>' +
            '<span style="color:' + green + '">const</span> → <span style="color:' + muted + '">NOT hoisted, block-scoped, cannot reassign</span>' +
            '</div></div></body></html>';
        }

        // Default: console view
        let lines = code.split('\n');
        let numbered = lines.map(function (l, i) {
          return (lineNums ? '<span style="color:' + dim + ';user-select:none;min-width:24px;display:inline-block;text-align:right;margin-right:8px">' + (i + 1) + '</span>' : '') +
            '<span style="color:#E7EAF0">' + escHtml(l) + '</span>';
        }).join('\n');

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:monospace;font-size:13px;line-height:1.6}.code{background:#0d1117;border:1px solid ' + pc + '22;border-radius:8px;padding:10px 14px;margin-bottom:12px;overflow-x:auto;white-space:pre}.out{border-top:1px solid ' + pc + '22;padding-top:10px}.ok{color:' + green + '}.label{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px;font-weight:600}</style></head><body><div class="label">Source Code</div><div class="code">' + numbered + '</div><div class="label">Output</div><div class="out" id="out"></div><script>var __log=console.log;var __out=document.getElementById("out");console.log=function(){var a=Array.from(arguments).join(" ");__out.innerHTML+="<span class=\\"ok\\">> </span>"+a.replace(/</g,"&lt;").replace(/>/g,"&gt;")+"\\n";__log.apply(console,arguments)};' + code + '<\/script></body></html>';
      }
    },
    3: {
      title: 'Closure Visualizer',
      lang: 'javascript',
      starterCode: 'function makeCounter() {\n  let count = 0;\n  return function() {\n    count++;\n    return count;\n  };\n}\n\nconst counter = makeCounter();\nconsole.log(counter()); // 1\nconsole.log(counter()); // 2\nconsole.log(counter()); // 3\n\nconst counter2 = makeCounter();\nconsole.log("new:", counter2()); // 1',
      controls: [
        { label: 'View', type: 'select', default: 'console', options: ['console', 'diagram', 'scope-chain'] },
        { label: 'Calls', type: 'range', default: 3, min: 1, max: 8, step: 1, unit: 'x' },
        { label: 'Show Scope', type: 'toggle', default: true },
        { label: 'Accent Color', type: 'color', default: '#5FA8FF' }
      ],
      buildPreview: function (vals, code) {
        let view = vals[0] || 'console';
        let calls = parseInt(vals[1]) || 3;
        let showScope = vals[2] === true || vals[2] === 'true';
        let pc = vals[3] || '#5FA8FF';
        let bg = '#0A0C10';
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let green = '#35D999';
        let orange = '#F5A623';
        let purple = '#A78BFA';

        if (view === 'diagram') {
          let counters = '';
          for (let c = 1; c <= 2; c++) {
            let cName = c === 1 ? 'counter' : 'counter2';
            let cColor = c === 1 ? pc : purple;
            let state = c === 1 ? calls : 1;
            counters += '<div style="flex:1;min-width:200px;border:1px solid ' + cColor + '33;border-radius:10px;padding:12px;background:' + cColor + '08">' +
              '<div style="font-size:12px;color:' + cColor + ';font-weight:600;margin-bottom:8px">' + cName + '()</div>' +
              '<div style="background:#0d1117;border-radius:6px;padding:8px 10px;margin-bottom:8px">' +
              '<div style="font-size:10px;color:' + muted + ';margin-bottom:4px">Closure Scope</div>' +
              '<div style="font-family:monospace;font-size:11px;color:' + orange + '">count = <span style="color:' + green + ';font-weight:700">' + state + '</span></div>' +
              '</div>' +
              '<div style="font-size:10px;color:' + muted + '">Returns: ' + state + '</div>' +
              '</div>';
          }
          return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}</style></head><body><div class="hdr">Closure Diagram</div><div style="display:flex;gap:16px;flex-wrap:wrap">' + counters + '</div>' +
            (showScope ? '<div style="margin-top:16px;background:#141922;border:1px solid ' + pc + '22;border-radius:10px;padding:12px"><div style="font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px">Scope Chain</div>' +
            '<div style="font-size:12px;line-height:1.8">' +
            '<span style="color:' + green + '">makeCounter()</span> → creates <span style="color:' + orange + '">count: 0</span><br>' +
            '<span style="padding-left:20px;color:' + pc + '">└─ anonymous()</span> → closes over <span style="color:' + orange + '">count</span><br>' +
            '<span style="padding-left:40px;color:' + muted + '">count persists after makeCounter() returns</span>' +
            '</div></div>' : '') +
            '</body></html>';
        }

        if (view === 'scope-chain') {
          return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.chain{display:flex;align-items:stretch;gap:0}.frame{border:1px solid;padding:10px;border-radius:8px;min-width:140px;text-align:center}.arrow{display:flex;align-items:center;color:' + muted + ';font-size:18px;padding:0 4px}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}</style></head><body><div class="hdr">Scope Chain Lookup</div>' +
            '<div class="chain">' +
            '<div class="frame" style="border-color:' + green + ';background:' + green + '08"><div style="font-size:10px;color:' + green + ';font-weight:600">Local</div><div style="font-family:monospace;font-size:11px;color:' + orange + ';margin-top:4px">count: ' + calls + '</div></div>' +
            '<div class="arrow">→</div>' +
            '<div class="frame" style="border-color:' + pc + ';background:' + pc + '08"><div style="font-size:10px;color:' + pc + ';font-weight:600">makeCounter</div><div style="font-family:monospace;font-size:11px;color:' + muted + ';margin-top:4px">(closed over)</div></div>' +
            '<div class="arrow">→</div>' +
            '<div class="frame" style="border-color:' + orange + ';background:' + orange + '08"><div style="font-size:10px;color:' + orange + ';font-weight:600">Global</div><div style="font-family:monospace;font-size:11px;color:' + muted + ';margin-top:4px">console, ...</div></div>' +
            '</div>' +
            '<div style="margin-top:12px;font-size:11px;color:' + muted + ';line-height:1.6">JavaScript looks up <span style="color:' + orange + '">count</span> in Local → not found? → makeCounter → Global. Each frame is a scope in the chain.</div></body></html>';
        }

        // Console view
        let output = '';
        for (let i = 1; i <= calls; i++) output += '<div style="color:' + green + '">> ' + i + '</div>';
        output += '<div style="color:' + purple + '">new: 1</div>';

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:monospace;font-size:13px}.code{background:#0d1117;border:1px solid ' + pc + '22;border-radius:8px;padding:10px 14px;margin-bottom:12px;overflow-x:auto;white-space:pre;line-height:1.6;font-size:12px}.out{border-top:1px solid ' + pc + '22;padding-top:10px}.label{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px;font-weight:600}</style></head><body><div class="label">Code</div><div class="code">' + escHtml(code) + '</div><div class="label">Output (' + calls + ' calls)</div><div class="out">' + output + '</div></body></html>';
      }
    },
    6: {
      title: 'Async/Await & Event Loop',
      lang: 'javascript',
      starterCode: 'console.log("1: sync start");\n\nsetTimeout(() => {\n  console.log("2: macrotask (setTimeout)");\n}, 0);\n\nPromise.resolve().then(() => {\n  console.log("3: microtask (Promise.then)");\n});\n\nconsole.log("4: sync end");',
      controls: [
        { label: 'View', type: 'select', default: 'console', options: ['console', 'timeline', 'queues'] },
        { label: 'Speed', type: 'range', default: 1, min: 0.25, max: 3, step: 0.25, unit: 'x' },
        { label: 'Accent Color', type: 'color', default: '#5FA8FF' },
        { label: 'Background', type: 'color', default: '#0A0C10' }
      ],
      buildPreview: function (vals, code) {
        let view = vals[0] || 'console';
        let speed = parseFloat(vals[1]) || 1;
        let pc = vals[2] || '#5FA8FF';
        let bg = vals[3] || '#0A0C10';
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let green = '#35D999';
        let orange = '#F5A623';
        let red = '#FF6B6B';
        let purple = '#A78BFA';

        if (view === 'timeline') {
          return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.tl{position:relative;padding-left:24px}.tl::before{content:"";position:absolute;left:8px;top:0;bottom:0;width:2px;background:' + pc + '33}.step{position:relative;margin-bottom:16px;padding:10px 14px;background:#141922;border:1px solid ' + pc + '22;border-radius:8px}.step::before{content:"";position:absolute;left:-20px;top:14px;width:12px;height:12px;border-radius:50%;border:2px solid ' + pc + ';background:' + bg + '.step.sync::before{background:' + green + ';border-color:' + green + '}.step.micro::before{background:' + orange + ';border-color:' + orange + '}.step.macro::before{background:' + red + ';border-color:' + red + '}.num{font-size:10px;color:' + muted + ';margin-bottom:2px}.tag{font-size:9px;padding:2px 8px;border-radius:10px;display:inline-block;margin-bottom:4px}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}</style></head><body><div class="hdr">Execution Timeline</div>' +
            '<div class="tl">' +
            '<div class="step sync"><div class="num">t=0</div><div class="tag" style="background:' + green + '22;color:' + green + '">SYNC</div><div style="font-size:12px">console.log("1: sync start")</div></div>' +
            '<div class="step sync"><div class="num">t=0</div><div class="tag" style="background:' + green + '22;color:' + green + '">SYNC</div><div style="font-size:12px">setTimeout(cb, 0) → registers macrotask</div></div>' +
            '<div class="step sync"><div class="num">t=0</div><div class="tag" style="background:' + green + '22;color:' + green + '">SYNC</div><div style="font-size:12px">Promise.resolve().then(cb) → registers microtask</div></div>' +
            '<div class="step sync"><div class="num">t=0</div><div class="tag" style="background:' + green + '22;color:' + green + '">SYNC</div><div style="font-size:12px">console.log("4: sync end")</div></div>' +
            '<div class="step micro"><div class="num">t=0 (after sync)</div><div class="tag" style="background:' + orange + '22;color:' + orange + '">MICRO</div><div style="font-size:12px">Promise.then → console.log("3: microtask")</div></div>' +
            '<div class="step macro"><div class="num">t=0+ (next tick)</div><div class="tag" style="background:' + red + '22;color:' + red + '">MACRO</div><div style="font-size:12px">setTimeout callback → console.log("2: macrotask")</div></div>' +
            '</div></body></html>';
        }

        if (view === 'queues') {
          return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.queue{border:1px solid;border-radius:10px;padding:12px;margin-bottom:12px}.item{padding:6px 10px;border-radius:6px;margin:4px 0;font-size:12px}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}.rule{font-size:11px;color:' + muted + ';line-height:1.6;margin-top:12px;padding:10px;background:#141922;border-radius:8px}</style></head><html><body><div class="hdr">Event Loop Queues</div>' +
            '<div class="queue" style="border-color:' + green + ';background:' + green + '08"><div style="font-size:11px;color:' + green + ';font-weight:600;margin-bottom:6px">Call Stack</div>' +
            '<div class="item" style="background:' + green + '18;color:' + green + '">(empty — all sync code done)</div></div>' +
            '<div class="queue" style="border-color:' + orange + ';background:' + orange + '08"><div style="font-size:11px;color:' + orange + ';font-weight:600;margin-bottom:6px">Microtask Queue <span style="font-weight:400;color:' + muted + '">— runs FIRST</span></div>' +
            '<div class="item" style="background:' + orange + '18;color:' + orange + '">Promise.then → "3: microtask"</div></div>' +
            '<div class="queue" style="border-color:' + red + ';background:' + red + '08"><div style="font-size:11px;color:' + red + ';font-weight:600;margin-bottom:6px">Macrotask Queue <span style="font-weight:400;color:' + muted + '">— runs AFTER microtasks</span></div>' +
            '<div class="item" style="background:' + red + '18;color:' + red + '">setTimeout → "2: macrotask"</div></div>' +
            '<div class="rule"><strong style="color:' + pc + '">Rule:</strong> All microtasks drain before the next macrotask. Sync code runs first, then microtasks (Promises), then macrotasks (setTimeout, setInterval).</div></body></html>';
        }

        // Console view
        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:monospace;font-size:13px}.code{background:#0d1117;border:1px solid ' + pc + '22;border-radius:8px;padding:10px 14px;margin-bottom:12px;overflow-x:auto;white-space:pre;line-height:1.6;font-size:12px}.out{border-top:1px solid ' + pc + '22;padding-top:10px;line-height:1.8}.ok{color:' + green + '}.warn{color:' + orange + '}.err{color:' + red + '}.label{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px;font-weight:600}</style></head><body><div class="label">Code</div><div class="code">' + escHtml(code) + '</div><div class="label">Output (speed: ' + speed + 'x)</div><div class="out" id="out"></div><script>var __log=console.log;var __out=document.getElementById("out");console.log=function(){var a=Array.from(arguments).join(" ");var cls=a.includes("1:")||a.includes("4:")?"ok":a.includes("3:")?"warn":"err";__out.innerHTML+="<span class=\\""+cls+"\\">> </span>"+a.replace(/</g,"&lt;").replace(/>/g,"&gt;")+"\\n";__log.apply(console,arguments)};' + code + '<\/script></body></html>';
      }
    }
  },
  ts: {
    1: {
      title: 'Types vs JavaScript',
      lang: 'typescript',
      starterCode: 'let username: string = "Alice";\nlet age: number = 30;\nlet isActive: boolean = true;\nlet items: string[] = ["a", "b", "c"];\n\nfunction greet(name: string): string {\n  return "Hello, " + name;\n}\n\nconsole.log(greet(username));\nconsole.log("Age:", age);\nconsole.log("Items:", items.join(", "));',
      controls: [
        { label: 'View', type: 'select', default: 'annotated', options: ['annotated', 'inference', 'errors'] },
        { label: 'Name', type: 'text', default: 'Alice' },
        { label: 'Age', type: 'range', default: 30, min: 0, max: 100, step: 1, unit: '' },
        { label: 'Accent Color', type: 'color', default: '#5FA8FF' },
        { label: 'Background', type: 'color', default: '#0A0C10' }
      ],
      buildPreview: function (vals, code) {
        let view = vals[0] || 'annotated';
        let name = escHtml(vals[1] || 'Alice');
        let age = vals[2] || 30;
        let pc = vals[3] || '#5FA8FF';
        let bg = vals[4] || '#0A0C10';
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let green = '#35D999';
        let orange = '#F5A623';
        let red = '#FF6B6B';
        let purple = '#A78BFA';

        function typeRow(name, type, val, color) {
          return '<div style="padding:6px 10px;margin:3px 0;background:' + color + '08;border-left:3px solid ' + color + ';border-radius:0 6px 6px 0">' +
            '<span style="font-family:monospace;font-size:12px"><span style="color:' + green + '">' + name + '</span>' +
            '<span style="color:' + dim + '">: </span><span style="color:' + pc + ';font-weight:600">' + type + '</span>' +
            '<span style="color:' + dim + '"> = </span><span style="color:' + orange + '">' + val + '</span></span></div>';
        }

        if (view === 'annotated') {
          return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}.ref{background:#141922;border:1px solid ' + pc + '22;border-radius:8px;padding:10px;margin-top:12px;font-size:11px;line-height:1.8;color:' + muted + '}</style></head><body><div class="hdr">Type Annotations (Explicit)</div>' +
            typeRow('username', 'string', '"' + name + '"', pc) +
            typeRow('age', 'number', age, green) +
            typeRow('isActive', 'boolean', 'true', purple) +
            typeRow('items', 'string[]', '["a","b","c"]', orange) +
            '<div class="ref"><strong style="color:' + pc + '">Syntax:</strong> variable<span style="color:' + dim + '">: </span><span style="color:' + pc + '">Type</span> = value<br><strong style="color:' + pc + '">Function:</strong> <span style="color:' + green + '">param</span><span style="color:' + dim + '">: </span><span style="color:' + pc + '">Type</span> <span style="color:' + dim + '">→ </span><span style="color:' + pc + '">ReturnType</span></div></body></html>';
        }

        if (view === 'inference') {
          return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}</style></head><body><div class="hdr">Type Inference (Implicit)</div>' +
            '<div style="margin-bottom:12px;font-size:12px;color:' + muted + ';line-height:1.6">TypeScript infers types from values — no annotation needed:</div>' +
            typeRow('username', 'string (inferred)', '"' + name + '"', pc) +
            typeRow('age', 'number (inferred)', age, green) +
            typeRow('isActive', 'boolean (inferred)', 'true', purple) +
            '<div style="margin-top:16px;padding:10px;background:#141922;border:1px solid ' + pc + '22;border-radius:8px;font-size:11px;line-height:1.8;color:' + muted + '">' +
            '<strong style="color:' + orange + '">When to annotate?</strong><br>' +
            '• Function parameters — always annotate<br>' +
            '• Return types — annotate for clarity<br>' +
            '• Complex objects — annotate the shape<br>' +
            '• Simple variables — let TS infer' +
            '</div></body></html>';
        }

        // Errors view
        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}.err{padding:8px 12px;margin:6px 0;border-radius:6px;border-left:3px solid ' + red + ';background:' + red + '08;font-size:12px}.ok{border-color:' + green + ';background:' + green + '08}</style></head><body><div class="hdr">Type Errors Caught at Compile Time</div>' +
            '<div class="err"><span style="color:' + red + ';font-weight:600">TS2322:</span> Type <span style="color:' + pc + '">string</span> is not assignable to type <span style="color:' + pc + '">number</span><div style="font-size:10px;color:' + muted + ';margin-top:2px">age = "thirty" ← string, expected number</div></div>' +
            '<div class="err"><span style="color:' + red + ';font-weight:600">TS2345:</span> Argument of type <span style="color:' + pc + '">number</span> not assignable to <span style="color:' + pc + '">string</span><div style="font-size:10px;color:' + muted + ';margin-top:2px">greet(42) ← number, param expects string</div></div>' +
            '<div class="ok"><span style="color:' + green + ';font-weight:600">✓ No error:</span> greet("Bob") — types match</div>' +
            '<div style="margin-top:16px;padding:10px;background:#141922;border:1px solid ' + pc + '22;border-radius:8px;font-size:11px;color:' + muted + ';line-height:1.6"><strong style="color:' + pc + '">Key benefit:</strong> TypeScript catches type mismatches BEFORE runtime. These errors would be silent bugs in plain JavaScript.</div></body></html>';
      }
    }
  },
  react: {
    1: {
      title: 'Component Builder',
      lang: 'jsx',
      starterCode: 'function Welcome({ name, color }) {\n  return (\n    <div className="card">\n      <h2>Hello, {name}!</h2>\n      <p>This is a React component.</p>\n    </div>\n  );\n}\n\n// Render the component\nconst root = document.getElementById("root");\nroot.innerHTML = Welcome({ name: "World", color: "#5FA8FF" });',
      controls: [
        { label: 'View', type: 'select', default: 'preview', options: ['preview', 'props', 'tree'] },
        { label: 'Name', type: 'text', default: 'World' },
        { label: 'Accent Color', type: 'color', default: '#5FA8FF' },
        { label: 'Background', type: 'color', default: '#0A0C10' },
        { label: 'Border Radius', type: 'range', default: 10, min: 0, max: 30, step: 2, unit: 'px' }
      ],
      buildPreview: function (vals, code) {
        let view = vals[0] || 'preview';
        let name = escHtml(vals[1] || 'World');
        let col = vals[2] || '#5FA8FF';
        let bg = vals[3] || '#0A0C10';
        let rad = vals[4] || 10;
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let green = '#35D999';
        let orange = '#F5A623';
        let purple = '#A78BFA';
        let pc = purple; // prop-type colour (was undefined and crashed the Props view)

        if (view === 'props') {
          return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}.prop{display:grid;grid-template-columns:100px 80px 1fr;gap:6px 12px;align-items:center;font-size:12px;padding:6px 10px;margin:3px 0;background:#141922;border-radius:6px}</style></head><body><div class="hdr">Props Passed to &lt;Welcome /&gt;</div>' +
            '<div class="prop"><span style="color:' + green + ';font-weight:600">name</span><span style="color:' + pc + '">string</span><span style="color:' + orange + '">"' + name + '"</span></div>' +
            '<div class="prop"><span style="color:' + green + ';font-weight:600">color</span><span style="color:' + pc + '">string</span><span style="color:' + orange + '">' + col + '</span></div>' +
            '<div style="margin-top:16px;padding:10px;background:#141922;border:1px solid ' + col + '22;border-radius:8px;font-size:11px;line-height:1.8;color:' + muted + '">' +
            '<strong style="color:' + col + '">JSX Syntax:</strong><br>' +
            '&lt;<span style="color:' + green + '">Welcome</span> <span style="color:' + orange + '">name</span>=<span style="color:' + orange + '">"{' + name + '}"</span> <span style="color:' + orange + '">color</span>=<span style="color:' + orange + '">"{' + col + '}"</span> /&gt;' +
            '</div></body></html>';
        }

        if (view === 'tree') {
          return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}.node{border-left:3px solid;padding:6px 12px;margin:4px 0;border-radius:0 8px 8px 0}</style></head><body><div class="hdr">Component Tree</div>' +
            '<div class="node" style="border-color:' + muted + ';background:' + muted + '08"><span style="color:' + muted + ';font-family:monospace;font-size:12px">#root</span> <span style="color:' + dim + '">(div#root)</span></div>' +
            '<div class="node" style="border-color:' + col + ';background:' + col + '08;padding-left:28px"><span style="color:' + col + ';font-family:monospace;font-size:12px">&lt;Welcome /&gt;</span> <span style="color:' + dim + '">(component)</span></div>' +
            '<div class="node" style="border-color:' + green + ';background:' + green + '08;padding-left:48px"><span style="color:' + green + ';font-family:monospace;font-size:12px">div.card</span> <span style="color:' + dim + '">(host element)</span></div>' +
            '<div class="node" style="border-color:' + orange + ';background:' + orange + '08;padding-left:68px"><span style="color:' + orange + ';font-family:monospace;font-size:12px">h2</span> + <span style="color:' + orange + ';font-family:monospace;font-size:12px">p</span> <span style="color:' + dim + '">(children)</span></div></body></html>';
        }

        // Preview
        let comp = '<div style="padding:24px;background:' + col + '15;border-radius:' + rad + 'px;border:2px solid ' + col + '"><h2 style="color:' + col + ';margin:0 0 8px;font-size:20px">Hello, ' + name + '!</h2><p style="color:#E7EAF0;margin:0;font-size:14px">This is a React component rendered as JSX.</p></div>';
        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif}.hint{color:' + muted + ';font-size:11px;margin-bottom:8px;font-family:monospace;background:#0d1117;padding:8px 12px;border-radius:6px;border:1px solid ' + col + '22}</style></head><body><div class="hint">// &lt;Welcome name="' + name + '" color="' + col + '" /&gt;</div>' + comp + '</body></html>';
      }
    },
    6: {
      title: 'useEffect Lifecycle',
      lang: 'javascript',
      starterCode: 'let count = 0;\nconst interval = setInterval(() => {\n  count++;\n  console.log("tick:", count);\n  if (count >= 3) {\n    clearInterval(interval);\n    console.log("cleanup: interval cleared");\n  }\n}, 1000);\nconsole.log("effect: mounted");',
      controls: [
        { label: 'View', type: 'select', default: 'console', options: ['console', 'lifecycle', 'deps'] },
        { label: 'Tick Speed', type: 'range', default: 1, min: 0.5, max: 3, step: 0.5, unit: 's' },
        { label: 'Accent Color', type: 'color', default: '#5FA8FF' },
        { label: 'Background', type: 'color', default: '#0A0C10' }
      ],
      buildPreview: function (vals, code) {
        let view = vals[0] || 'console';
        let speed = parseFloat(vals[1]) || 1;
        let pc = vals[2] || '#5FA8FF';
        let bg = vals[3] || '#0A0C10';
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let green = '#35D999';
        let orange = '#F5A623';
        let red = '#FF6B6B';
        let purple = '#A78BFA';

        if (view === 'lifecycle') {
          return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.tl{position:relative;padding-left:24px}.tl::before{content:"";position:absolute;left:8px;top:0;bottom:0;width:2px;background:' + pc + '33}.step{position:relative;margin-bottom:14px;padding:10px 14px;background:#141922;border:1px solid;border-radius:8px}.step::before{content:"";position:absolute;left:-20px;top:14px;width:12px;height:12px;border-radius:50%}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}</style></head><body><div class="hdr">useEffect Lifecycle</div>' +
            '<div class="tl">' +
            '<div class="step" style="border-color:' + green + '"><div style="position:absolute;left:-20px;top:14px;width:12px;height:12px;border-radius:50%;background:' + green + '"></div><div style="font-size:9px;color:' + green + ';background:' + green + '18;padding:2px 8px;border-radius:10px;display:inline-block;margin-bottom:4px">MOUNT</div><div style="font-size:12px">effect: <span style="color:' + orange + '">mounted</span> — sets up interval</div></div>' +
            '<div class="step" style="border-color:' + pc + '"><div style="position:absolute;left:-20px;top:14px;width:12px;height:12px;border-radius:50%;background:' + pc + '"></div><div style="font-size:9px;color:' + pc + ';background:' + pc + '18;padding:2px 8px;border-radius:10px;display:inline-block;margin-bottom:4px">RENDER</div><div style="font-size:12px">tick: <span style="color:' + green + '">1</span>, <span style="color:' + green + '">2</span>, <span style="color:' + green + '">3</span> — component re-renders</div></div>' +
            '<div class="step" style="border-color:' + red + '"><div style="position:absolute;left:-20px;top:14px;width:12px;height:12px;border-radius:50%;background:' + red + '"></div><div style="font-size:9px;color:' + red + ';background:' + red + '18;padding:2px 8px;border-radius:10px;display:inline-block;margin-bottom:4px">UNMOUNT</div><div style="font-size:12px">cleanup: <span style="color:' + orange + '">interval cleared</span></div></div>' +
            '</div></body></html>';
        }

        if (view === 'deps') {
          return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.dep{padding:10px 14px;margin:6px 0;border-radius:8px;border:1px solid;font-size:12px;line-height:1.6}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}</style></head><body><div class="hdr">Dependency Array Patterns</div>' +
            '<div class="dep" style="border-color:' + green + ';background:' + green + '08"><span style="color:' + green + ';font-weight:600">[]</span> — <span style="color:' + muted + '">runs once on mount, cleanup on unmount</span></div>' +
            '<div class="dep" style="border-color:' + orange + ';background:' + orange + '08"><span style="color:' + orange + ';font-weight:600">[count]</span> — <span style="color:' + muted + '">runs when count changes</span></div>' +
            '<div class="dep" style="border-color:' + red + ';background:' + red + '08"><span style="color:' + red + ';font-weight:600">undefined</span> — <span style="color:' + muted + '">runs after EVERY render (dangerous!)</span></div>' +
            '<div class="dep" style="border-color:' + purple + ';background:' + purple + '08"><span style="color:' + purple + ';font-weight:600">[a, b]</span> — <span style="color:' + muted + '">runs when a or b changes</span></div>' +
            '<div style="margin-top:12px;padding:10px;background:#141922;border:1px solid ' + pc + '22;border-radius:8px;font-size:11px;color:' + muted + ';line-height:1.6"><strong style="color:' + pc + '">Rule:</strong> Include every value the effect reads. Missing deps = stale closures.</div></body></html>';
        }

        // Console
        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:monospace;font-size:13px}.code{background:#0d1117;border:1px solid ' + pc + '22;border-radius:8px;padding:10px 14px;margin-bottom:12px;overflow-x:auto;white-space:pre;line-height:1.6;font-size:12px}.out{border-top:1px solid ' + pc + '22;padding-top:10px;line-height:1.8}.ok{color:' + green + '}.warn{color:' + orange + '}.err{color:' + red + '}.label{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px;font-weight:600}</style></head><body><div class="label">Code</div><div class="code">' + escHtml(code) + '</div><div class="label">Output</div><div class="out" id="out"></div><script>var __log=console.log;var __out=document.getElementById("out");console.log=function(){var a=Array.from(arguments).join(" ");var cls=a.includes("mounted")?"ok":a.includes("cleanup")?"err":"warn";__out.innerHTML+="<span class=\\""+cls+"\\">> </span>"+a.replace(/</g,"&lt;").replace(/>/g,"&gt;")+"\\n";__log.apply(console,arguments)};' + code + '<\/script></body></html>';
      }
    }
  },
  node: {
    4: {
      title: 'Server Request Flow',
      lang: 'javascript',
      starterCode: 'const http = require("http");\n\nconst server = http.createServer((req, res) => {\n  console.log(req.method, req.url);\n  res.statusCode = 200;\n  res.setHeader("Content-Type", "text/plain");\n  res.end("Hello from Node.js!\\n");\n});\n\nserver.listen(3000, () => {\n  console.log("Server running on port 3000");\n});\n\n// Simulate a request\nconsole.log("GET /");\nconsole.log("→ 200 OK");',
      controls: [
        { label: 'Method', type: 'select', default: 'GET', options: ['GET', 'POST', 'PUT', 'DELETE'] },
        { label: 'Status', type: 'select', default: '200', options: ['200', '301', '404', '500'] },
        { label: 'Response Body', type: 'text', default: 'Hello from Node.js!' },
        { label: 'Show Headers', type: 'toggle', default: true },
        { label: 'Accent Color', type: 'color', default: '#5FA8FF' },
        { label: 'Background', type: 'color', default: '#0A0C10' }
      ],
      buildPreview: function (vals, code) {
        let method = vals[0] || 'GET';
        let status = vals[1] || '200';
        let body = escHtml(vals[2] || 'Hello from Node.js!');
        let headers = vals[3] === true || vals[3] === 'true';
        let pc = vals[4] || '#5FA8FF';
        let bg = vals[5] || '#0A0C10';
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let green = '#35D999';
        let orange = '#F5A623';
        let red = '#FF6B6B';

        let statusLabel = status === '200' ? 'OK' : status === '301' ? 'Moved Permanently' : status === '404' ? 'Not Found' : 'Internal Server Error';
        let statusColor = status.startsWith('2') ? green : status.startsWith('3') ? orange : red;

        let headersBlock = headers ? '<div style="background:#141922;border:1px solid ' + pc + '22;border-radius:8px;padding:10px;margin-top:10px">' +
          '<div style="font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px">Response Headers</div>' +
          '<div style="font-family:monospace;font-size:11px;line-height:1.8">' +
          '<span style="color:' + pc + '">Content-Type</span>: <span style="color:' + muted + '">text/plain</span><br>' +
          '<span style="color:' + pc + '">X-Powered-By</span>: <span style="color:' + muted + '">Node.js</span><br>' +
          '<span style="color:' + pc + '">Content-Length</span>: <span style="color:' + muted + '">' + body.length + '</span>' +
          '</div></div>' : '';

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.flow{display:flex;align-items:stretch;gap:0;margin-bottom:16px}.box{flex:1;padding:12px;border:1px solid;border-radius:8px;text-align:center}.arrow{display:flex;align-items:center;color:' + muted + ';font-size:20px;padding:0 6px}.hdr{font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;font-weight:600}</style></head><body><div class="hdr">HTTP Request/Response Flow</div>' +
            '<div class="flow">' +
            '<div class="box" style="border-color:' + pc + ';background:' + pc + '08"><div style="font-size:10px;color:' + pc + ';font-weight:600">Client</div><div style="font-family:monospace;font-size:12px;color:' + orange + ';margin-top:4px">' + method + ' /</div></div>' +
            '<div class="arrow">→</div>' +
            '<div class="box" style="border-color:' + green + ';background:' + green + '08"><div style="font-size:10px;color:' + green + ';font-weight:600">Server</div><div style="font-family:monospace;font-size:11px;color:' + muted + ';margin-top:4px">http.createServer()</div></div>' +
            '<div class="arrow">→</div>' +
            '<div class="box" style="border-color:' + statusColor + ';background:' + statusColor + '08"><div style="font-size:10px;color:' + statusColor + ';font-weight:600">Response</div><div style="font-family:monospace;font-size:12px;color:' + statusColor + ';margin-top:4px">' + status + ' ' + statusLabel + '</div></div>' +
            '</div>' +
            '<div style="background:#141922;border:1px solid ' + pc + '22;border-radius:8px;padding:10px 14px">' +
            '<div style="font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px">Body</div>' +
            '<div style="font-family:monospace;font-size:12px;color:' + green + '">&quot;' + body + '&quot;</div>' +
            '</div>' + headersBlock +
            '</body></html>';
      }
    }
  },
  sql: {
    1: {
      title: 'Database Table Explorer',
      lang: 'sql',
      starterCode: 'CREATE TABLE users (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL,\n  email TEXT UNIQUE,\n  age INTEGER\n);\n\nINSERT INTO users VALUES (1, "Alice", "alice@example.com", 30);\nINSERT INTO users VALUES (2, "Bob", "bob@example.com", 25);\nINSERT INTO users VALUES (3, "Carol", "carol@example.com", 35);\n\nSELECT * FROM users WHERE age > 28;',
      controls: [
        { label: 'Filter', type: 'select', default: 'all', options: ['all', 'age>25', 'age>30', 'nameLIKE_a'] },
        { label: 'Show Schema', type: 'toggle', default: true },
        { label: 'Show SQL', type: 'toggle', default: true },
        { label: 'Accent Color', type: 'color', default: '#5FA8FF' },
        { label: 'Background', type: 'color', default: '#0A0C10' }
      ],
      buildPreview: function (vals, code) {
        let filter = vals[0] || 'all';
        let schema = vals[1] === true || vals[1] === 'true';
        let showSQL = vals[2] === true || vals[2] === 'true';
        let pc = vals[3] || '#5FA8FF';
        let bg = vals[4] || '#0A0C10';
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let green = '#35D999';
        let orange = '#F5A623';
        let red = '#FF6B6B';

        let users = [
          { id: 1, name: 'Alice', email: 'alice@example.com', age: 30 },
          { id: 2, name: 'Bob', email: 'bob@example.com', age: 25 },
          { id: 3, name: 'Carol', email: 'carol@example.com', age: 35 },
          { id: 4, name: 'Dave', email: 'dave@example.com', age: 28 },
          { id: 5, name: 'Eve', email: 'eve@example.com', age: 22 }
        ];
        let sql = 'SELECT * FROM users';
        if (filter === 'age>25') { users = users.filter(function (u) { return u.age > 25; }); sql += ' WHERE age > 25'; }
        else if (filter === 'age>30') { users = users.filter(function (u) { return u.age > 30; }); sql += ' WHERE age > 30'; }
        else if (filter === 'nameLIKE_a') { users = users.filter(function (u) { return u.name.toLowerCase().includes('a'); }); sql += " WHERE name LIKE '%a%'"; }
        sql += ';';

        let schemaBlock = schema ? '<div style="background:#141922;border:1px solid ' + pc + '22;border-radius:8px;padding:10px;margin-bottom:12px">' +
          '<div style="font-size:10px;color:' + muted + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px">Schema</div>' +
          '<div style="font-family:monospace;font-size:11px;line-height:1.8">' +
          '<span style="color:' + pc + '">id</span> <span style="color:' + green + '">INTEGER</span> <span style="color:' + orange + '">PRIMARY KEY</span><br>' +
          '<span style="color:' + pc + '">name</span> <span style="color:' + green + '">TEXT</span> <span style="color:' + red + '">NOT NULL</span><br>' +
          '<span style="color:' + pc + '">email</span> <span style="color:' + green + '">TEXT</span> <span style="color:' + orange + '">UNIQUE</span><br>' +
          '<span style="color:' + pc + '">age</span> <span style="color:' + green + '">INTEGER</span>' +
          '</div></div>' : '';

        let sqlBlock = showSQL ? '<div style="background:#0d1117;border:1px solid ' + pc + '22;border-radius:8px;padding:10px 14px;margin-bottom:12px;font-family:monospace;font-size:12px;line-height:1.6">' +
          '<span style="color:' + pc + '">SELECT</span> <span style="color:' + orange + '">*</span> <span style="color:' + pc + '">FROM</span> <span style="color:' + green + '">users</span>' +
          (filter !== 'all' ? ' <span style="color:' + pc + '">WHERE</span> <span style="color:' + orange + '">' + (filter === 'age>25' ? 'age > 25' : filter === 'age>30' ? 'age > 30' : "name LIKE '%a%'") + '</span>' : '') +
          '<span style="color:' + muted + '">;</span></div>' : '';

        let rows = users.map(function (u) {
          return '<tr><td style="color:' + pc + '">' + u.id + '</td><td>' + u.name + '</td><td style="color:' + muted + '">' + u.email + '</td><td>' + u.age + '</td></tr>';
        }).join('');

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}table{border-collapse:collapse;width:100%}th{text-align:left;padding:8px 12px;background:#141922;color:' + pc + ';border:1px solid ' + pc + '22;font-size:11px;text-transform:uppercase;letter-spacing:.04em}td{padding:8px 12px;border:1px solid ' + pc + '15}tr:nth-child(even){background:' + pc + '05}.count{color:' + muted + ';font-size:11px;margin-top:8px}</style></head><body>' + schemaBlock + sqlBlock + '<table><thead><tr><th>id</th><th>name</th><th>email</th><th>age</th></tr></thead><tbody>' + rows + '</tbody></table><div class="count">' + users.length + ' row(s) returned</div></body></html>';
      }
    },
    4: {
      title: 'JOIN Visualizer',
      lang: 'sql',
      starterCode: 'SELECT users.name, orders.item, orders.total\nFROM users\nINNER JOIN orders ON users.id = orders.user_id\nWHERE orders.total > 50;',
      controls: [
        { label: 'Join Type', type: 'select', default: 'INNER', options: ['INNER', 'LEFT', 'RIGHT'] },
        { label: 'Min Total', type: 'range', default: 0, min: 0, max: 200, step: 25, unit: '' },
        { label: 'Show Tables', type: 'toggle', default: true },
        { label: 'Accent Color', type: 'color', default: '#5FA8FF' },
        { label: 'Background', type: 'color', default: '#0A0C10' }
      ],
      buildPreview: function (vals, code) {
        let joinType = vals[0] || 'INNER';
        let minTotal = parseInt(vals[1]) || 0;
        let showTables = vals[2] === true || vals[2] === 'true';
        let pc = vals[3] || '#5FA8FF';
        let bg = vals[4] || '#0A0C10';
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let green = '#35D999';
        let orange = '#F5A623';
        let red = '#FF6B6B';
        let purple = '#A78BFA';

        let users = [{ id: 1, name: 'Alice' }, { id: 2, name: 'Bob' }, { id: 3, name: 'Carol' }, { id: 4, name: 'Dave' }];
        let orders = [
          { id: 1, uid: 1, item: 'Laptop', total: 1200 },
          { id: 2, uid: 2, item: 'Mouse', total: 25 },
          { id: 3, uid: 1, item: 'Keyboard', total: 80 },
          { id: 4, uid: 3, item: 'Monitor', total: 350 },
          { id: 5, uid: 5, item: 'Desk', total: 450 }
        ];

        let rows = '';
        if (joinType === 'INNER') {
          users.forEach(function (u) { orders.filter(function (o) { return o.uid === u.id && o.total >= minTotal; }).forEach(function (o) { rows += '<tr><td style="color:' + pc + '">' + u.id + '</td><td>' + u.name + '</td><td>' + o.item + '</td><td style="color:' + green + '">$' + o.total + '</td></tr>'; }); });
        } else if (joinType === 'LEFT') {
          users.forEach(function (u) { var matched = orders.filter(function (o) { return o.uid === u.id && o.total >= minTotal; }); if (matched.length === 0) { rows += '<tr><td style="color:' + pc + '">' + u.id + '</td><td>' + u.name + '</td><td style="color:' + dim + '">NULL</td><td style="color:' + dim + '">NULL</td></tr>'; } else { matched.forEach(function (o) { rows += '<tr><td style="color:' + pc + '">' + u.id + '</td><td>' + u.name + '</td><td>' + o.item + '</td><td style="color:' + green + '">$' + o.total + '</td></tr>'; }); } });
        } else {
          orders.filter(function (o) { return o.total >= minTotal; }).forEach(function (o) { var u = users.find(function (x) { return x.id === o.uid; }); rows += '<tr><td style="color:' + pc + '">' + (u ? u.id : '<span style="color:' + dim + '">—</span>') + '</td><td>' + (u ? u.name : '<span style="color:' + dim + '">NULL</span>') + '</td><td>' + o.item + '</td><td style="color:' + green + '">$' + o.total + '</td></tr>'; });
        }

        let tables = showTables ? '<div style="display:flex;gap:16px;margin-bottom:12px">' +
          '<div style="flex:1;background:#141922;border:1px solid ' + pc + '22;border-radius:8px;padding:10px"><div style="color:' + pc + ';font-size:11px;font-weight:600;margin-bottom:4px">users</div><div style="font-family:monospace;font-size:10px;color:' + muted + '">id | name</div>' + users.map(function (u) { return '<div style="font-size:11px">' + u.id + ' | ' + u.name + '</div>'; }).join('') + '</div>' +
          '<div style="flex:1;background:#141922;border:1px solid ' + green + '22;border-radius:8px;padding:10px"><div style="color:' + green + ';font-size:11px;font-weight:600;margin-bottom:4px">orders</div><div style="font-family:monospace;font-size:10px;color:' + muted + '">id | uid | item | total</div>' + orders.map(function (o) { return '<div style="font-size:11px">' + o.id + ' | ' + o.uid + ' | ' + o.item + ' | $' + o.total + '</div>'; }).join('') + '</div></div>' : '';

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}table{border-collapse:collapse;width:100%}th{text-align:left;padding:8px 12px;background:#141922;color:' + pc + ';border:1px solid ' + pc + '22;font-size:11px;text-transform:uppercase}td{padding:8px 12px;border:1px solid ' + pc + '15}tr:nth-child(even){background:' + pc + '05}.tag{font-family:monospace;font-size:12px;color:' + pc + ';margin-bottom:8px}</style></head><body><div class="tag">▼ ' + joinType + ' JOIN users ON orders.uid = users.id</div>' + tables + '<table><thead><tr><th>user.id</th><th>name</th><th>item</th><th>total</th></tr></thead><tbody>' + rows + '</tbody></table></body></html>';
      }
    }
  },
  security: {
    1: {
      title: 'XSS Attack Lab',
      lang: 'html',
      starterCode: '<div class="comment">\n  <p><strong>User Comment:</strong></p>\n  <p id="comment">\n    Hello! This is a safe comment.\n  </p>\n</div>\n\n<script>\n  // Try typing: <img src=x onerror="alert(\'XSS\')">\n  const url = new URL(window.location.href);\n  const input = url.searchParams.get("q") || "Safe text";\n  document.getElementById("comment").innerHTML = input;\n<\/script>',
      controls: [
        { label: 'User Input', type: 'text', default: '<b>Safe text</b>' },
        { label: 'Escaped Mode', type: 'toggle', default: false },
        { label: 'Show Attack', type: 'toggle', default: true },
        { label: 'Show Fix', type: 'toggle', default: true },
        { label: 'Accent Color', type: 'color', default: '#FF6B6B' },
        { label: 'Background', type: 'color', default: '#0A0C10' }
      ],
      buildPreview: function (vals, code) {
        let input = vals[0] || '';
        let escaped = vals[1] === true || vals[1] === 'true';
        let showAttack = vals[2] === true || vals[2] === 'true';
        let showFix = vals[3] === true || vals[3] === 'true';
        let pc = vals[4] || '#FF6B6B';
        let bg = vals[5] || '#0A0C10';
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let green = '#35D999';
        let orange = '#F5A623';
        let red = '#FF6B6B';
        let purple = '#A78BFA';

        let display = escaped ? escHtml(input) : input;
        let isXSS = input.toLowerCase().includes('script') || input.toLowerCase().includes('onerror') || input.toLowerCase().includes('alert');
        let isSQLi = input.includes("'") || input.includes('--') || input.toLowerCase().includes('or 1=1');
        let isPath = input.includes('../') || input.includes('etc/passwd');
        let vulnType = isXSS ? 'XSS' : isSQLi ? 'SQL Injection' : isPath ? 'Path Traversal' : null;

        let attackBlock = showAttack && vulnType ? '<div style="background:' + red + '11;border:1px solid ' + red + '33;border-radius:8px;padding:10px;margin-top:12px">' +
          '<div style="font-size:10px;color:' + red + ';text-transform:uppercase;letter-spacing:.06em;font-weight:600">⚠ ' + vulnType + ' DETECTED</div>' +
          '<div style="color:' + muted + ';font-size:11px;margin-top:4px">' +
          (vulnType === 'XSS' ? 'Script injection via innerHTML — attacker code executes in browser' : vulnType === 'SQL Injection' ? 'SQL syntax in user input — query can be manipulated' : 'Path traversal detected — file system access possible') +
          '</div></div>' : '';

        let fixBlock = showFix ? '<div style="background:#141922;border:1px solid ' + green + '22;border-radius:8px;padding:10px;margin-top:12px">' +
          '<div style="font-size:10px;color:' + green + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px">How to Fix</div>' +
          '<div style="font-family:monospace;font-size:11px;line-height:1.7;color:' + muted + '">' +
          (vulnType === 'XSS' ? '<span style="color:' + green + '">✓ Use textContent instead of innerHTML</span><br><span style="color:' + green + '">✓ Sanitize with DOMPurify.sanitize()</span><br><span style="color:' + green + '">✓ Validate + encode user input</span>' :
            vulnType === 'SQL Injection' ? '<span style="color:' + green + '">✓ Use parameterized queries: db.query("WHERE name=?", [input])</span><br><span style="color:' + green + '">✓ Validate input types + length</span><br><span style="color:' + green + '">✓ Least-privilege database user</span>' :
              vulnType === 'Path Traversal' ? '<span style="color:' + green + '">✓ Validate: path.resolve(base, input).startsWith(base)</span><br><span style="color:' + green + '">✓ Use allowlist of permitted paths</span><br><span style="color:' + green + '">✓ Chroot / sandbox filesystem</span>' :
                '<span style="color:' + muted + '">No vulnerability detected — try a malicious input!</span>') +
          '</div></div>' : '';

        let codeSnippet = escaped ? 'el.textContent = input; <span style="color:' + green + '//">// safe</span>' : 'el.innerHTML = input; <span style="color:' + red + '//">// dangerous</span>';

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.output{padding:12px;background:#0D1117;border:1px solid #232A35;border-radius:6px;margin-top:8px;min-height:30px}.code{font-family:monospace;font-size:11px;padding:8px 12px;background:#141922;border:1px solid ' + pc + '22;border-radius:6px;margin-top:8px;color:' + muted + '}</style></head><body>' +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><span style="font-size:16px">🛡</span><span style="font-weight:600;color:' + pc + '">XSS Attack Lab</span>' + (escaped ? '<span style="font-size:10px;padding:2px 8px;border-radius:4px;background:' + green + '22;color:' + green + ';font-weight:600">ESCAPED</span>' : '<span style="font-size:10px;padding:2px 8px;border-radius:4px;background:' + red + '22;color:' + red + ';font-weight:600">VULNERABLE</span>') + '</div>' +
          '<div style="background:#141922;border:1px solid #232A35;border-radius:8px;padding:14px;max-width:500px">' +
          '<div style="font-size:11px;color:' + muted + ';text-transform:uppercase;letter-spacing:.04em;margin-bottom:8px">User Comment Output</div>' +
          '<div class="output">' + (display || '<span style="color:' + dim + '">No output</span>') + '</div>' +
          '</div>' +
          '<div class="code"><span style="color:' + muted + '">> </span>' + codeSnippet + '</div>' +
          attackBlock + fixBlock +
          '</body></html>';
      }
    }
  },
  devops: {
    1: {
      title: 'Docker Layer Explorer',
      lang: 'text',
      starterCode: 'FROM node:18-alpine AS base\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --only=production\nCOPY . .\nEXPOSE 3000\nCMD ["node", "server.js"]',
      controls: [
        { label: 'Show Layer Sizes', type: 'toggle', default: true },
        { label: 'Highlight Cache', type: 'toggle', default: true },
        { label: 'Build Speed', type: 'range', default: 1, min: 0.5, max: 3, step: 0.5, unit: 'x' },
        { label: 'Accent Color', type: 'color', default: '#5FA8FF' },
        { label: 'Background', type: 'color', default: '#0A0C10' }
      ],
      buildPreview: function (vals, code) {
        let sizes = vals[0] === true || vals[0] === 'true';
        let cache = vals[1] === true || vals[1] === 'true';
        let speed = parseFloat(vals[2]) || 1;
        let pc = vals[3] || '#5FA8FF';
        let bg = vals[4] || '#0A0C10';
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let green = '#35D999';
        let orange = '#F5A623';
        let red = '#FF6B6B';
        let purple = '#A78BFA';

        let layers = [
          { cmd: 'FROM node:18-alpine AS base', size: '120MB', cached: true, desc: 'Base image pull', icon: '📦' },
          { cmd: 'WORKDIR /app', size: '0MB', cached: true, desc: 'Create working directory', icon: '📁' },
          { cmd: 'COPY package*.json ./', size: '0.1MB', cached: true, desc: 'Copy dependency manifest', icon: '📄' },
          { cmd: 'RUN npm ci --only=production', size: '280MB', cached: false, desc: 'Install dependencies', icon: '⏳' },
          { cmd: 'COPY . .', size: '1.2MB', cached: false, desc: 'Copy source code', icon: '📂' },
          { cmd: 'EXPOSE 3000', size: '0MB', cached: true, desc: 'Document port', icon: '🔌' },
          { cmd: 'CMD ["node", "server.js"]', size: '0MB', cached: true, desc: 'Runtime command', icon: '🚀' }
        ];

        let totalSize = layers.reduce(function (sum, l) { return sum + parseFloat(l.size); }, 0);
        let cachedCount = layers.filter(function (l) { return l.cached; }).length;

        let layersHTML = layers.map(function (l, i) {
          let borderColor = cache && l.cached ? green : cache && !l.cached ? orange : pc + '33';
          let bgColor = cache && l.cached ? green + '08' : cache && !l.cached ? orange + '08' : 'transparent';
          return '<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid #232A35;background:' + bgColor + ';border-left:3px solid ' + borderColor + '">' +
            '<span style="font-size:14px">' + l.icon + '</span>' +
            '<div style="flex:1;min-width:0">' +
            '<div style="font-family:monospace;font-size:12px;color:#E7EAF0">' + escHtml(l.cmd) + '</div>' +
            '<div style="font-size:10px;color:' + muted + ';margin-top:2px">' + l.desc + '</div>' +
            '</div>' +
            (sizes ? '<div style="font-family:monospace;font-size:11px;color:' + (l.size === '0MB' ? dim : purple) + ';text-align:right;min-width:50px">' + l.size + '</div>' : '') +
            (cache ? '<div style="font-size:10px;width:50px;text-align:right;color:' + (l.cached ? green : orange) + '">' + (l.cached ? 'cached' : 'rebuild') + '</div>' : '') +
            '</div>';
        }).join('');

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.layer-stack{background:#141922;border:1px solid #232A35;border-radius:8px;overflow:hidden}</style></head><body>' +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px"><span style="font-size:16px">🐳</span><span style="font-weight:600;color:' + pc + '">Dockerfile Layers</span><span style="font-size:10px;padding:2px 8px;border-radius:4px;background:' + purple + '22;color:' + purple + ';font-weight:600">' + totalSize.toFixed(0) + 'MB total</span></div>' +
          '<div class="layer-stack">' + layersHTML + '</div>' +
          '<div style="display:flex;justify-content:space-between;margin-top:8px;font-size:11px;color:' + muted + '">' +
          '<span>' + cachedCount + '/' + layers.length + ' layers cached</span>' +
          (speed !== 1 ? '<span>Build speed: ' + speed + 'x</span>' : '') +
          '</div>' +
          '</body></html>';
      }
    }
  },
  testing: {
    1: {
      title: 'Test Runner Simulator',
      lang: 'javascript',
      starterCode: 'function add(a, b) {\n  return a + b;\n}\n\nfunction multiply(a, b) {\n  return a * b;\n}\n\n// Tests\nconsole.log("✓ add(2,3) =", add(2,3));\nconsole.log(add(2,3) === 5 ? "✓ PASS" : "✗ FAIL");\nconsole.log("✓ multiply(4,5) =", multiply(4,5));\nconsole.log(multiply(4,5) === 20 ? "✓ PASS" : "✗ FAIL");\nconsole.log("✓ add(0,0) =", add(0,0));\nconsole.log(add(0,0) === 0 ? "✓ PASS" : "✗ FAIL");',
      controls: [
        { label: 'Show Score', type: 'toggle', default: true },
        { label: 'Show Coverage', type: 'toggle', default: true },
        { label: 'Fail Rate', type: 'range', default: 0, min: 0, max: 100, step: 25, unit: '%' },
        { label: 'Accent Color', type: 'color', default: '#5FA8FF' },
        { label: 'Background', type: 'color', default: '#0A0C10' }
      ],
      buildPreview: function (vals, code) {
        let showScore = vals[0] === true || vals[0] === 'true';
        let showCoverage = vals[1] === true || vals[1] === 'true';
        let failRate = parseInt(vals[2]) || 0;
        let pc = vals[3] || '#5FA8FF';
        let bg = vals[4] || '#0A0C10';
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let green = '#35D999';
        let orange = '#F5A623';
        let red = '#FF6B6B';
        let purple = '#A78BFA';

        let pass = Math.floor(3 * (1 - failRate / 100));
        let fail = 3 - pass;
        let total = 3;

        let coverage = [
          { name: 'add()', pct: 100, branches: 2, tested: 2 },
          { name: 'multiply()', pct: 100, branches: 2, tested: 2 },
          { name: 'divide()', pct: 0, branches: 2, tested: 0 }
        ];
        let avgCoverage = Math.round(coverage.reduce(function (s, c) { return s + c.pct; }, 0) / coverage.length);

        let tests = [
          { name: 'add(2,3) === 5', status: failRate >= 100 ? 'fail' : 'pass' },
          { name: 'multiply(4,5) === 20', status: failRate >= 50 ? 'fail' : 'pass' },
          { name: 'add(0,0) === 0', status: 'pass' }
        ];

        let testHTML = tests.map(function (t) {
          let col = t.status === 'pass' ? green : red;
          let icon = t.status === 'pass' ? '✓' : '✗';
          return '<div style="display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid #232A35"><span style="color:' + col + ';font-weight:600;font-size:14px">' + icon + '</span><span style="font-family:monospace;font-size:12px;color:#E7EAF0">' + t.name + '</span><span style="margin-left:auto;font-size:10px;padding:2px 8px;border-radius:4px;background:' + col + '22;color:' + col + '">' + t.status.toUpperCase() + '</span></div>';
        }).join('');

        let scoreBlock = showScore ? '<div style="display:flex;gap:16px;margin-bottom:12px">' +
          '<div style="flex:1;background:#141922;border:1px solid ' + green + '22;border-radius:8px;padding:10px;text-align:center"><div style="font-size:20px;font-weight:700;color:' + green + '">' + pass + '</div><div style="font-size:10px;color:' + muted + ';text-transform:uppercase">Passed</div></div>' +
          '<div style="flex:1;background:#141922;border:1px solid ' + red + '22;border-radius:8px;padding:10px;text-align:center"><div style="font-size:20px;font-weight:700;color:' + red + '">' + fail + '</div><div style="font-size:10px;color:' + muted + ';text-transform:uppercase">Failed</div></div>' +
          '<div style="flex:1;background:#141922;border:1px solid ' + pc + '22;border-radius:8px;padding:10px;text-align:center"><div style="font-size:20px;font-weight:700;color:' + pc + '">' + Math.round(pass / total * 100) + '%</div><div style="font-size:10px;color:' + muted + ';text-transform:uppercase">Pass Rate</div></div>' +
          '</div>' : '';

        let coverageBlock = showCoverage ? '<div style="background:#141922;border:1px solid ' + purple + '22;border-radius:8px;padding:10px;margin-top:12px">' +
          '<div style="font-size:10px;color:' + purple + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px;font-weight:600">Coverage: ' + avgCoverage + '%</div>' +
          coverage.map(function (c) {
            return '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">' +
              '<span style="font-family:monospace;font-size:11px;color:#E7EAF0;min-width:90px">' + c.name + '</span>' +
              '<div style="flex:1;height:6px;background:#0d1117;border-radius:3px;overflow:hidden"><div style="width:' + c.pct + '%;height:100%;background:' + (c.pct === 100 ? green : c.pct === 0 ? red : orange) + ';border-radius:3px"></div></div>' +
              '<span style="font-size:10px;color:' + (c.pct === 100 ? green : c.pct === 0 ? red : orange) + ';min-width:30px;text-align:right">' + c.pct + '%</span>' +
              '</div>';
          }).join('') + '</div>' : '';

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.test-list{background:#141922;border:1px solid #232A35;border-radius:8px;overflow:hidden}</style></head><body>' +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px"><span style="font-size:16px">🧪</span><span style="font-weight:600;color:' + pc + '">Test Runner</span></div>' +
          scoreBlock +
          '<div class="test-list">' + testHTML + '</div>' +
          coverageBlock +
          '</body></html>';
      }
    }
  },
  vue: {
    1: {
      title: 'Reactive Data Binding',
      lang: 'vue',
      starterCode: '<template>\n  <div class="card">\n    <h3>{{ title }}</h3>\n    <p>{{ description }}</p>\n    <span :style="{color: accent}">Count: {{ count }}</span>\n    <button @click="count++">+1</button>\n  </div>\n</template>\n<script>\nexport default {\n  data() {\n    return {\n      title: "Vue Component",\n      description: "Reactive data binding demo",\n      count: 0,\n      accent: "#41B883"\n    }\n  }\n}\n<\/script>',
      controls: [
        { label: 'Title', type: 'text', default: 'Vue Component' },
        { label: 'Description', type: 'text', default: 'Reactive data binding demo' },
        { label: 'Accent Color', type: 'color', default: '#41B883' },
        { label: 'Count', type: 'range', default: 0, min: 0, max: 20, step: 1, unit: '' },
        { label: 'Show Template', type: 'toggle', default: true },
        { label: 'Background', type: 'color', default: '#0A0C10' }
      ],
      buildPreview: function (vals, code) {
        let title = escHtml(vals[0] || 'Vue Component');
        let desc = escHtml(vals[1] || 'Reactive data binding demo');
        let accent = vals[2] || '#41B883';
        let count = parseInt(vals[3]) || 0;
        let showTemplate = vals[4] === true || vals[4] === 'true';
        let bg = vals[5] || '#0A0C10';
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let green = '#35D999';
        let orange = '#F5A623';

        let templateBlock = showTemplate ? '<div style="background:#0d1117;border:1px solid ' + accent + '22;border-radius:8px;padding:10px;margin-top:12px">' +
          '<div style="font-size:10px;color:' + accent + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px;font-weight:600">Template</div>' +
          '<div style="font-family:monospace;font-size:11px;line-height:1.7;color:' + muted + '">' +
          '<span style="color:' + accent + '">&lt;template&gt;</span><br>' +
          '&nbsp;&nbsp;<span style="color:#E7EAF0">&lt;div class="card"&gt;</span><br>' +
          '&nbsp;&nbsp;&nbsp;&nbsp;<span style="color:#E7EAF0">&lt;h3&gt;</span><span style="color:' + orange + '">{{ title }}</span><span style="color:#E7EAF0">&lt;/h3&gt;</span><br>' +
          '&nbsp;&nbsp;&nbsp;&nbsp;<span style="color:#E7EAF0">&lt;p&gt;</span><span style="color:' + orange + '">{{ description }}</span><span style="color:#E7EAF0">&lt;/p&gt;</span><br>' +
          '&nbsp;&nbsp;&nbsp;&nbsp;<span style="color:#E7EAF0">&lt;span :style=</span><span style="color:' + accent + '">"{color: accent}"</span><span style="color:#E7EAF0">&gt;</span><span style="color:' + orange + '">{{ count }}</span><span style="color:#E7EAF0">&lt;/span&gt;</span><br>' +
          '&nbsp;&nbsp;&nbsp;&nbsp;<span style="color:#E7EAF0">&lt;button @click=</span><span style="color:' + accent + '">"count++"</span><span style="color:#E7EAF0">&gt;+1&lt;/button&gt;</span><br>' +
          '&nbsp;&nbsp;<span style="color:#E7EAF0">&lt;/div&gt;</span><br>' +
          '<span style="color:' + accent + '">&lt;/template&gt;</span>' +
          '</div></div>' : '';

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.card{background:#141922;border:1px solid ' + accent + '33;border-radius:10px;padding:20px;max-width:380px}.card h3{color:' + accent + ';margin:0 0 8px}.card p{color:' + muted + ';margin:0 0 10px}.btn{background:' + accent + ';color:#fff;border:none;padding:8px 16px;border-radius:6px;cursor:pointer;font-weight:600;font-size:13px}.tag{font-family:monospace;font-size:11px;color:' + accent + ';margin-bottom:10px}</style></head><body>' +
          '<div class="tag">&lt;VueComponent&gt; — ' + count + ' reactive bindings</div>' +
          '<div class="card"><h3>' + title + '</h3><p>' + desc + '</p><div style="display:flex;align-items:center;gap:12px"><span style="color:' + accent + ';font-weight:700;font-size:14px">Count: ' + count + '</span><button class="btn">+1</button></div>' +
          '<div style="display:flex;gap:6px;margin-top:10px"><span style="font-size:10px;padding:2px 8px;border-radius:4px;background:' + accent + '22;color:' + accent + '">reactive</span><span style="font-size:10px;padding:2px 8px;border-radius:4px;background:' + orange + '22;color:' + orange + '">two-way binding</span></div></div>' +
          templateBlock +
          '</body></html>';
      }
    }
  },
  angular: {
    1: {
      title: 'Component Architecture',
      lang: 'typescript',
      starterCode: 'import { Component } from "@angular/core";\n\n@Component({\n  selector: "app-user-card",\n  template: `\n    <div class="card">\n      <h3>{{ name }}</h3>\n      <p>{{ role }}</p>\n      <button (click)="toggleActive()">\n        {{ isActive ? "Deactivate" : "Activate" }}\n      </button>\n    </div>\n  `\n})\nexport class UserCard {\n  name = "Alice";\n  role = "Developer";\n  isActive = true;\n\n  toggleActive() {\n    this.isActive = !this.isActive;\n  }\n}',
      controls: [
        { label: 'Name', type: 'text', default: 'Alice' },
        { label: 'Role', type: 'text', default: 'Developer' },
        { label: 'Active Color', type: 'color', default: '#35D999' },
        { label: 'Inactive Color', type: 'color', default: '#FF6B6B' },
        { label: 'Show Decorator', type: 'toggle', default: true },
        { label: 'Background', type: 'color', default: '#0A0C10' }
      ],
      buildPreview: function (vals, code) {
        let name = escHtml(vals[0] || 'Alice');
        let role = escHtml(vals[1] || 'Developer');
        let activeCol = vals[2] || '#35D999';
        let inactiveCol = vals[3] || '#FF6B6B';
        let showDecorator = vals[4] === true || vals[4] === 'true';
        let bg = vals[5] || '#0A0C10';
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let red = '#DD0031';
        let purple = '#A78BFA';
        let green = '#35D999'; // was undefined and crashed the decorator view

        let decoratorBlock = showDecorator ? '<div style="background:#0d1117;border:1px solid ' + red + '22;border-radius:8px;padding:10px;margin-top:12px">' +
          '<div style="font-size:10px;color:' + red + ';text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px;font-weight:600">@Component Decorator</div>' +
          '<div style="font-family:monospace;font-size:11px;line-height:1.7;color:' + muted + '">' +
          '<span style="color:' + red + '">@Component</span>({<br>' +
          '&nbsp;&nbsp;<span style="color:' + purple + '">selector</span>: <span style="color:' + green + '">\'app-user-card\'</span>,<br>' +
          '&nbsp;&nbsp;<span style="color:' + purple + '">template</span>: <span style="color:' + green + '">\'...\'</span>,<br>' +
          '&nbsp;&nbsp;<span style="color:' + purple + '">styleUrls</span>: [<span style="color:' + green + '">\'./card.css\'</span>]<br>' +
          '})' +
          '</div></div>' : '';

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.card{background:#141922;border:1px solid ' + red + '33;border-radius:10px;padding:20px;max-width:350px}.card h3{color:' + red + ';margin:0 0 4px}.card p{color:' + muted + ';margin:0 0 12px}.btn{padding:8px 16px;border:none;border-radius:6px;cursor:pointer;color:#fff;font-weight:600;font-size:13px}.tag{font-family:monospace;font-size:11px;color:' + red + ';margin-bottom:10px}.badge{font-size:10px;padding:2px 8px;border-radius:4px;font-weight:600}</style></head><body>' +
          '<div class="tag">&lt;app-user-card&gt;</div>' +
          '<div class="card"><h3>' + name + '</h3><p>' + role + '</p><div style="display:flex;align-items:center;gap:8px"><button class="btn" style="background:' + activeCol + '">Activate</button><span class="badge" style="background:' + activeCol + '22;color:' + activeCol + '">active</span></div>' +
          '<div style="display:flex;gap:6px;margin-top:10px"><span class="badge" style="background:' + red + '22;color:' + red + '">Angular</span><span class="badge" style="background:' + purple + '22;color:' + purple + '">TypeScript</span><span class="badge" style="background:' + muted + '22;color:' + muted + '">@Component</span></div></div>' +
          decoratorBlock +
          '</body></html>';
      }
    }
  },
  polyglot: {
    1: {
      title: 'Language Comparison',
      lang: 'text',
      starterCode: '# Python\ndef greet(name):\n    return f"Hello, {name}!"\n\n// JavaScript\nfunction greet(name) {\n  return `Hello, ${name}!`;\n}\n\n// Go\nfunc greet(name string) string {\n    return fmt.Sprintf("Hello, %s!", name)\n}\n\n// Rust\nfn greet(name: &str) -> String {\n    format!("Hello, {}!", name)\n}',
      controls: [
        { label: 'Name', type: 'text', default: 'World' },
        { label: 'Highlight Language', type: 'select', default: 'all', options: ['all', 'Python', 'JavaScript', 'Go', 'Rust'] },
        { label: 'Font Size', type: 'range', default: 13, min: 10, max: 20, step: 1, unit: 'px' },
        { label: 'Show Output', type: 'toggle', default: true },
        { label: 'Accent Color', type: 'color', default: '#A78BFA' },
        { label: 'Background', type: 'color', default: '#0A0C10' }
      ],
      buildPreview: function (vals, code) {
        let name = escHtml(vals[0] || 'World');
        let hl = vals[1] || 'all';
        let size = parseInt(vals[2]) || 13;
        let showOutput = vals[3] === true || vals[3] === 'true';
        let pc = vals[4] || '#A78BFA';
        let bg = vals[5] || '#0A0C10';
        let dim = '#545D6D';
        let muted = '#8A93A3';
        let green = '#35D999';

        let langs = [
          { name: 'Python', code: 'def greet(name):\n    return f"Hello, {name}!"', col: '#FFD43B', icon: '🐍', typed: 'def greet(name: str) -> str:', typCol: '#35D999', output: 'Hello, ' + name + '!', features: ['Dynamic typing', 'f-strings', 'Indentation-based'] },
          { name: 'JavaScript', code: 'function greet(name) {\n  return `Hello, ${name}!`;\n}', col: '#F0DB4F', icon: '📜', typed: 'function greet(name: string): string', typCol: '#5FA8FF', output: 'Hello, ' + name + '!', features: ['Prototype-based', 'Closures', 'Event loop'] },
          { name: 'Go', code: 'func greet(name string) string {\n    return fmt.Sprintf("Hello, %s!", name)\n}', col: '#00ADD8', icon: '🐹', typed: 'func greet(name string) string', typCol: '#A78BFA', output: 'Hello, ' + name + '!', features: ['Static typing', 'Goroutines', 'No inheritance'] },
          { name: 'Rust', code: 'fn greet(name: &str) -> String {\n    format!("Hello, {}!", name)\n}', col: '#DEA584', icon: '🦀', typed: 'fn greet(name: &str) -> String', typCol: '#F5A623', output: 'Hello, ' + name + '!', features: ['Ownership', 'Zero-cost abstractions', 'No null'] }
        ];

        let cards = langs.filter(function (l) { return hl === 'all' || l.name === hl; }).map(function (l) {
          let highlight = hl === l.name;
          return '<div style="background:#141922;border:1px solid ' + l.col + (highlight ? '66' : '22') + ';border-radius:8px;padding:12px;margin-bottom:8px' + (highlight ? ';box-shadow:0 0 20px ' + l.col + '11' : '') + '">' +
            '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><span style="font-size:16px">' + l.icon + '</span><span style="color:' + l.col + ';font-weight:700;font-size:13px">' + l.name + '</span></div>' +
            '<div style="font-size:' + size + 'px;line-height:1.5;color:#E7EAF0;white-space:pre-wrap;font-family:monospace">' + escHtml(l.code) + '</div>' +
            (showOutput ? '<div style="color:' + green + ';font-family:monospace;font-size:' + size + 'px;margin-top:6px">→ "' + l.output + '"</div>' : '') +
            '<div style="display:flex;gap:4px;margin-top:8px;flex-wrap:wrap">' + l.features.map(function (f) { return '<span style="font-size:9px;padding:2px 6px;border-radius:3px;background:' + l.col + '15;color:' + l.col + '">' + f + '</span>'; }).join('') + '</div>' +
            '</div>';
        }).join('');

        return '<!DOCTYPE html><html><head><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:' + bg + ';color:#E7EAF0;font-family:system-ui,sans-serif;font-size:13px}.hdr{font-weight:600;margin-bottom:12px;font-size:14px;color:' + pc + '}</style></head><body><div class="hdr">▼ greet("' + name + '") Across Languages</div>' + cards + '</body></html>';
      }
    }
  }
};

const CHAPTER_FALLBACKS = {
  html: {
    controls: [
      { label: 'Background', type: 'color', default: '#0A0C10' },
      { label: 'Text Color', type: 'color', default: '#E7EAF0' },
      { label: 'Accent Color', type: 'color', default: '#5FA8FF' },
      { label: 'Font Size', type: 'range', default: 16, min: 10, max: 28, step: 2, unit: 'px' },
      { label: 'Content Width', type: 'range', default: 80, min: 40, max: 100, step: 5, unit: '%' }
    ],
    lang: 'html',
    starterCode: '<h1>HTML Demo</h1>\n<p>Edit the code or use controls to customize.</p>\n<button>Click me</button>',
    buildPreview: function (vals, code) { let bg = vals[0] || '#0A0C10', txt = vals[1] || '#E7EAF0', pc = vals[2] || '#5FA8FF', size = vals[3] || 16, w = vals[4] || 80; return '<!DOCTYPE html><html><head><style>body{background:' + bg + ';color:' + txt + ';font-family:system-ui,sans-serif;font-size:' + size + 'px;padding:20px;margin:0;max-width:' + w + '%;margin:auto}button{background:' + pc + ';color:#fff;border:none;padding:8px 16px;border-radius:6px;cursor:pointer}</style></head><body>' + code + '</body></html>'; }
  },
  css: {
    controls: [
      { label: 'Background', type: 'color', default: '#0A0C10' },
      { label: 'Text Color', type: 'color', default: '#E7EAF0' },
      { label: 'Accent Color', type: 'color', default: '#5FA8FF' },
      { label: 'Padding', type: 'range', default: 16, min: 4, max: 40, step: 4, unit: 'px' },
      { label: 'Border Radius', type: 'range', default: 8, min: 0, max: 30, step: 2, unit: 'px' }
    ],
    lang: 'css',
    starterCode: '.demo {\n  padding: 24px;\n  background: #141922;\n  border: 2px solid #5FA8FF;\n  border-radius: 12px;\n  color: #E7EAF0;\n  text-align: center;\n}',
    buildPreview: function (vals, code) { let bg = vals[0] || '#0A0C10', txt = vals[1] || '#E7EAF0', pc = vals[2] || '#5FA8FF', pad = vals[3] || 16, rad = vals[4] || 8; return '<!DOCTYPE html><html><head><style>body{background:' + bg + ';color:' + txt + ';font-family:system-ui,sans-serif;padding:20px;margin:0}.demo{background:#141922;border:2px solid ' + pc + ';border-radius:' + rad + 'px;padding:' + pad + 'px;color:' + txt + ';text-align:center}.demo h2{color:' + pc + '}</style></head><body><div class="demo"><h2>CSS Demo</h2><p>Edit the CSS code or adjust controls.</p></div></body></html>'; }
  },
  javascript: {
    controls: [
      { label: 'Run on Load', type: 'toggle', default: true },
      { label: 'Log Level', type: 'select', default: 'normal', options: ['normal', 'quiet'] }
    ],
    lang: 'javascript',
    starterCode: 'console.log("Hello from JavaScript!");\nconst items = [1, 2, 3];\nitems.forEach(i => console.log("item:", i));',
    buildPreview: function (vals, code) { return '<!DOCTYPE html><html><head><style>body{margin:0;padding:16px;background:#0A0C10;color:#E7EAF0;font-family:monospace;font-size:14px}#out{white-space:pre-wrap}.ok{color:#35D999}</style></head><body><div style="color:#5FA8FF;font-weight:600;margin-bottom:8px">▼ Console</div><div id="out"></div><script>let __log=console.log;let __out=document.getElementById("out");console.log=function(){let a=Array.from(arguments).join(" ");__out.innerHTML+="<span class=\\"ok\\">> </span>"+a+"\\n";__log.apply(console,arguments)};' + code + '<\/script></body></html>'; }
  },
  default: {
    controls: [
      { label: 'Background', type: 'color', default: '#0A0C10' },
      { label: 'Text Color', type: 'color', default: '#E7EAF0' },
      { label: 'Accent Color', type: 'color', default: '#5FA8FF' }
    ],
    lang: 'text',
    starterCode: '/* Interactive Demo */\n// Edit code or tweak controls',
    buildPreview: function (vals, code) { let bg = vals[0] || '#0A0C10', txt = vals[1] || '#E7EAF0', pc = vals[2] || '#5FA8FF'; return '<!DOCTYPE html><html><head><style>body{margin:0;padding:20px;background:' + bg + ';color:' + txt + ';font-family:system-ui,sans-serif}.card{background:#141922;border:1px solid ' + pc + ';border-radius:10px;padding:20px;text-align:center}pre{font-family:monospace;color:' + pc + '}</style></head><body><div class="card"><h2>Interactive Demo</h2><p>Edit code on the left or tweak controls.</p><pre>Ctrl+S to preview changes</pre></div></body></html>'; }
  }
};

function getChapterDemo(lessonId, chapterNum) {
  let lessonDemos = CHAPTER_DEMOS[lessonId];
  if (lessonDemos && lessonDemos[chapterNum]) return lessonDemos[chapterNum];
  let fallback = CHAPTER_FALLBACKS[lessonId] || CHAPTER_FALLBACKS.default;
  return { title: 'Chapter ' + chapterNum + ' Demo', lang: fallback.lang, starterCode: fallback.starterCode, controls: fallback.controls, buildPreview: fallback.buildPreview };
}

// Per-chapter AnimLab metaphor mapping (lessonId → chapterNum → metaphorId[])
const CHAPTER_METAPHORS = {
  jscore: {
    1: ['variables', 'const-vs-let'],
    2: ['datatypes'],
    3: ['functions', 'closure'],
    6: ['promises'],
    10: ['event-loop']
  },
  css: {
    3: ['css-cascade'],
    7: ['css-grid']
  },
  node: {
    4: ['http']
  }
};

function getChapterMetaphors(lessonId, chapterNum) {
  let lessonMeta = CHAPTER_METAPHORS[lessonId];
  if (lessonMeta && lessonMeta[chapterNum]) return lessonMeta[chapterNum];
  return [];
}

// Per-chapter AnimLab animation mapping (lessonId → chapterNum → animationId[])
// CSS animation IDs reference the ANIMATION_EXPLORER array below.
const CHAPTER_ANIMATIONS = {
  css: {
    9: ['bounce', 'spin', 'pulse', 'fade'],
    10: ['flip', 'typing']
  },
  'css-anim': {
    1: ['fade', 'slide'],
    2: ['spin', 'flip'],
    3: ['bounce', 'pulse', 'bounce2d'],
    4: ['bounce', 'spin', 'pulse', 'shake', 'fade', 'wiggle', 'flip', 'slide', 'typing', 'bounce2d'],
    5: ['fade', 'pulse'],
    6: ['typing', 'wiggle', 'shake', 'slide']
  },
  jscore: {
    15: ['bounce', 'fade', 'pulse']
  }
};

function getChapterAnimations(lessonId, chapterNum) {
  let lessonAnims = CHAPTER_ANIMATIONS[lessonId];
  if (lessonAnims && lessonAnims[chapterNum]) return lessonAnims[chapterNum];
  return null; // null = show all
}

// ==================== WATCH MODE ====================
// Opens an interactive sandbox with:
//   - Left: property controls (sliders, toggles, colors, text inputs)
//   - Middle: editable code editor (syncs with controls)
//   - Right: live preview iframe

// Animation explorer data — each entry is a live demo loaded into the Animation Lab tab
const ANIMATION_EXPLORER = [
  {
    id: 'bounce', name: 'Bounce', desc: 'Vertical bounce — translateY with ease',
    css: '@keyframes bounce {\n  0%,100% { transform: translateY(0); }\n  50% { transform: translateY(-30px); }\n}\n.anim-el { animation: bounce 0.6s ease infinite; }',
    mini: '<div style="width:28px;height:28px;background:linear-gradient(135deg,#4facfe,#00f2fe);border-radius:50%;animation:bounce .6s ease infinite"></div>',
    full: '<!DOCTYPE html><html><head><style>@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-30px)}}body{display:flex;align-items:center;justify-content:center;height:100%;margin:0;background:#fff}</style></head><body><div style="width:28px;height:28px;background:linear-gradient(135deg,#4facfe,#00f2fe);border-radius:50%;animation:bounce .6s ease infinite"></div></body></html>'
  },
  {
    id: 'spin', name: 'Spin', desc: 'Continuous rotation',
    css: '@keyframes spin {\n  to { transform: rotate(360deg); }\n}\n.anim-el { animation: spin 1s linear infinite; }',
    mini: '<div style="width:26px;height:26px;border:3px solid #e0e0e0;border-top-color:#4caf50;border-radius:50%;animation:spin 1s linear infinite"></div>',
    full: '<!DOCTYPE html><html><head><style>@keyframes spin{to{transform:rotate(360deg)}}body{display:flex;align-items:center;justify-content:center;height:100%;margin:0;background:#fff}</style></head><body><div style="width:26px;height:26px;border:3px solid #e0e0e0;border-top-color:#4caf50;border-radius:50%;animation:spin 1s linear infinite"></div></body></html>'
  },
  {
    id: 'pulse', name: 'Pulse', desc: 'Scale + opacity pulse',
    css: '@keyframes pulse {\n  0% { transform: scale(1); opacity: 1; }\n  50% { transform: scale(1.15); opacity: .7; }\n  100% { transform: scale(1); opacity: 1; }\n}\n.anim-el { animation: pulse 1.2s ease infinite; }',
    mini: '<div style="width:32px;height:32px;background:#4caf50;border-radius:6px;animation:pulse 1.2s ease infinite"></div>',
    full: '<!DOCTYPE html><html><head><style>@keyframes pulse{0%{transform:scale(1);opacity:1}50%{transform:scale(1.15);opacity:.7}100%{transform:scale(1);opacity:1}}body{display:flex;align-items:center;justify-content:center;height:100%;margin:0;background:#fff}</style></head><body><div style="width:32px;height:32px;background:#4caf50;border-radius:6px;animation:pulse 1.2s ease infinite"></div></body></html>'
  },
  {
    id: 'shake', name: 'Shake', desc: 'Horizontal shake — translateX alternating',
    css: '@keyframes shake {\n  0%,100% { transform: translateX(0); }\n  25% { transform: translateX(-6px); }\n  75% { transform: translateX(6px); }\n}\n.anim-el { animation: shake 0.4s ease infinite; }',
    mini: '<div style="width:32px;height:32px;background:#ff6b6b;border-radius:6px;animation:shake .4s ease infinite"></div>',
    full: '<!DOCTYPE html><html><head><style>@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}body{display:flex;align-items:center;justify-content:center;height:100%;margin:0;background:#fff}</style></head><body><div style="width:32px;height:32px;background:#ff6b6b;border-radius:6px;animation:shake .4s ease infinite"></div></body></html>'
  },
  {
    id: 'fade', name: 'Fade In', desc: 'Opacity + translateY entrance',
    css: '@keyframes fadeIn {\n  from { opacity: 0; transform: translateY(12px); }\n  to { opacity: 1; transform: translateY(0); }\n}\n.anim-el { animation: fadeIn 0.8s ease forwards; }',
    mini: '<div style="width:32px;height:32px;background:#a78bfa;border-radius:6px;animation:fadeIn .8s ease infinite"></div>',
    full: '<!DOCTYPE html><html><head><style>@keyframes fadeIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}body{display:flex;align-items:center;justify-content:center;height:100%;margin:0;background:#fff}</style></head><body><div style="width:32px;height:32px;background:#a78bfa;border-radius:6px;animation:fadeIn .8s ease infinite"></div></body></html>'
  },
  {
    id: 'wiggle', name: 'Wiggle', desc: 'Playful rotate alternating',
    css: '@keyframes wiggle {\n  0%,100% { transform: rotate(0deg); }\n  25% { transform: rotate(-8deg); }\n  75% { transform: rotate(8deg); }\n}\n.anim-el { animation: wiggle 0.35s ease infinite; }',
    mini: '<div style="width:30px;height:30px;background:#f5a623;border-radius:6px;animation:wiggle .35s ease infinite"></div>',
    full: '<!DOCTYPE html><html><head><style>@keyframes wiggle{0%,100%{transform:rotate(0deg)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}body{display:flex;align-items:center;justify-content:center;height:100%;margin:0;background:#fff}</style></head><body><div style="width:30px;height:30px;background:#f5a623;border-radius:6px;animation:wiggle .35s ease infinite"></div></body></html>'
  },
  {
    id: 'flip', name: 'Flip', desc: '3D Y-axis rotation',
    css: '@keyframes flip {\n  0% { transform: perspective(300px) rotateY(0); }\n  100% { transform: perspective(300px) rotateY(360deg); }\n}\n.anim-el { animation: flip 1s ease infinite; }',
    mini: '<div style="width:30px;height:30px;background:linear-gradient(135deg,#667eea,#764ba2);border-radius:4px;animation:flip 1s ease infinite"></div>',
    full: '<!DOCTYPE html><html><head><style>@keyframes flip{0%{transform:perspective(300px) rotateY(0)}100%{transform:perspective(300px) rotateY(360deg)}}body{display:flex;align-items:center;justify-content:center;height:100%;margin:0;background:#fff}</style></head><body><div style="width:30px;height:30px;background:linear-gradient(135deg,#667eea,#764ba2);border-radius:4px;animation:flip 1s ease infinite"></div></body></html>'
  },
  {
    id: 'slide', name: 'Slide In', desc: 'Slide from left with fade',
    css: '@keyframes slideIn {\n  from { transform: translateX(-60px); opacity: 0; }\n  to { transform: translateX(0); opacity: 1; }\n}\n.anim-el { animation: slideIn 0.7s ease forwards; }',
    mini: '<div style="width:32px;height:32px;background:#35d999;border-radius:6px;animation:slideIn .7s ease infinite"></div>',
    full: '<!DOCTYPE html><html><head><style>@keyframes slideIn{from{transform:translateX(-60px);opacity:0}to{transform:translateX(0);opacity:1}}body{display:flex;align-items:center;justify-content:center;height:100%;margin:0;background:#fff}</style></head><body><div style="width:32px;height:32px;background:#35d999;border-radius:6px;animation:slideIn .7s ease infinite"></div></body></html>'
  },
  {
    id: 'typing', name: 'Typing', desc: 'Width reveal using steps()',
    css: '@keyframes typing {\n  from { width: 0; }\n  to { width: 100%; }\n}\n@keyframes blink { 50% { border-color: transparent; } }\n.anim-el {\n  overflow: hidden; white-space: nowrap;\n  border-right: 2px solid #333;\n  animation: typing 1.5s steps(10) infinite, blink .6s step-end infinite;\n}',
    mini: '<div style="font:bold 13px monospace;overflow:hidden;white-space:nowrap;border-right:2px solid #333;padding-right:2px;color:#333;animation:typing 1.5s steps(10) infinite,blink .6s step-end infinite">Hello!</div>',
    full: '<!DOCTYPE html><html><head><style>@keyframes typing{from{width:0}to{width:100%}}@keyframes blink{50%{border-color:transparent}}body{display:flex;align-items:center;justify-content:center;height:100%;margin:0;padding:0 10px;background:#fff;box-sizing:border-box}div{font:bold 13px monospace;overflow:hidden;white-space:nowrap;border-right:2px solid #333;color:#333;animation:typing 1.5s steps(10) infinite,blink .6s step-end infinite}</style></head><body><div>Hello!</div></body></html>'
  },
  {
    id: 'bounce2d', name: 'Bounce 2D', desc: 'Bounce with squash & stretch',
    css: '@keyframes bounce2d {\n  0%,100% { transform: translateY(0) scaleY(1); }\n  30% { transform: translateY(-28px) scaleY(1); }\n  50% { transform: translateY(-28px) scaleY(1); }\n  80% { transform: translateY(0) scaleY(.7); }\n}\n.anim-el { animation: bounce2d 0.7s ease infinite; transform-origin: bottom; }',
    mini: '<div style="width:26px;height:26px;background:linear-gradient(135deg,#ff6b6b,#ee5a24);border-radius:50%;animation:bounce2d .7s ease infinite"></div>',
    full: '<!DOCTYPE html><html><head><style>@keyframes bounce2d{0%,100%{transform:translateY(0) scaleY(1)}30%{transform:translateY(-28px) scaleY(1)}50%{transform:translateY(-28px) scaleY(1)}80%{transform:translateY(0) scaleY(.7)}}body{display:flex;align-items:center;justify-content:center;height:100%;margin:0;background:#fff}</style></head><body><div style="width:26px;height:26px;background:linear-gradient(135deg,#ff6b6b,#ee5a24);border-radius:50%;animation:bounce2d .7s ease infinite"></div></body></html>'
  }
];

function showWatchModal(lesson, chapter) {
  if (document.querySelector('.watch-overlay')) return;

  let demo = getChapterDemo(lesson.id, chapter.num);

  let overlay = document.createElement('div');
  overlay.className = 'watch-overlay';

  overlay.innerHTML =
    '<div class="watch-modal">' +
    '<div class="watch-header">' +
    '<span class="watch-title">🎬 ' + esc(lesson.name) + ' — ' + esc(demo.title) + '</span>' +
    '<button class="watch-close" id="watchCloseBtn">✕</button>' +
    '</div>' +
    '<div class="watch-body">' +
    '<div class="watch-left" id="watchLeftPane">' +
    '<div class="watch-props">' +
    '<h4>Properties</h4>' +
    '<div id="watchPropsContainer"><p style="color:var(--text-muted);padding:10px">Loading...</p></div>' +
    '</div>' +
    '</div>' +
    '<div class="watch-middle" id="watchMiddlePane">' +
    '<div class="watch-code-header">Editable Code <span class="watch-code-lang" id="watchCodeLang">' + (demo.lang || 'text') + '</span></div>' +
    '<textarea class="watch-code-editor" id="watchCodeEditor" spellcheck="false" wrap="off"></textarea>' +
    '</div>' +
    '<div class="watch-divider" id="watchDivider"></div>' +
    '<div class="watch-right" id="watchRightPane">' +
    '<div class="watch-preview-header">Live Preview</div>' +
    '<iframe class="watch-preview-iframe" id="watchPreviewIframe" sandbox="allow-scripts"></iframe>' +
    '</div>' +
    '</div>' +
    '</div>';

  document.body.appendChild(overlay);
  trapFocus(overlay);

  let iframe = document.getElementById('watchPreviewIframe');
  let codeEditor = document.getElementById('watchCodeEditor');
  let propsContainer = document.getElementById('watchPropsContainer');
  let lessonId = lesson.id;
  let controls = demo.controls;
  let buildPreview = demo.buildPreview;

  // Populate code editor with starter code
  codeEditor.value = demo.starterCode || '';
  assistEditor(codeEditor, lessonId.startsWith('python') ? 'python' : 'web');

  // Build interactive controls
  propsContainer.innerHTML = '';
  controls.forEach(function (ctrl, i) {
    let row = document.createElement('div');
    row.className = 'watch-prop-row';
    row.innerHTML = '<label class="watch-prop-label">' + esc(ctrl.label) + '<span class="watch-prop-value" id="watchVal_' + i + '">' + esc(ctrl.default) + '</span></label>';

    if (ctrl.type === 'select') {
      let sel = document.createElement('select');
      sel.className = 'watch-prop-input';
      sel.id = 'watchCtrl_' + i;
      ctrl.options.forEach(function (o) {
        let opt = document.createElement('option');
        opt.value = o;
        opt.textContent = o;
        if (o === ctrl.default) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.onchange = function () { controlsToCode(lessonId, controls, codeEditor, buildPreview, iframe); };
      row.appendChild(sel);

    } else if (ctrl.type === 'color') {
      let inp = document.createElement('input');
      inp.type = 'color';
      inp.className = 'watch-prop-input watch-color';
      inp.id = 'watchCtrl_' + i;
      inp.value = ctrl.default;
      inp.oninput = function () { controlsToCode(lessonId, controls, codeEditor, buildPreview, iframe); };
      row.appendChild(inp);

    } else if (ctrl.type === 'range') {
      let rangeWrap = document.createElement('div');
      rangeWrap.style.cssText = 'display:flex;align-items:center;gap:8px';
      let rng = document.createElement('input');
      rng.type = 'range';
      rng.className = 'watch-prop-input watch-range';
      rng.id = 'watchCtrl_' + i;
      rng.min = ctrl.min || '0';
      rng.max = ctrl.max || '100';
      rng.step = ctrl.step || '1';
      rng.value = String(ctrl.default);
      rng.oninput = function () {
        document.getElementById('watchVal_' + i).textContent = rng.value + (ctrl.unit || '');
        controlsToCode(lessonId, controls, codeEditor, buildPreview, iframe);
      };
      rangeWrap.appendChild(rng);
      row.appendChild(rangeWrap);

    } else if (ctrl.type === 'text') {
      let txt = document.createElement('input');
      txt.type = 'text';
      txt.className = 'watch-prop-input';
      txt.id = 'watchCtrl_' + i;
      txt.value = ctrl.default;
      txt.oninput = function () { controlsToCode(lessonId, controls, codeEditor, buildPreview, iframe); };
      row.appendChild(txt);

    } else if (ctrl.type === 'toggle') {
      let tog = document.createElement('label');
      tog.className = 'watch-toggle';
      let cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.id = 'watchCtrl_' + i;
      cb.checked = ctrl.default === true || ctrl.default === 'true';
      cb.onchange = function () { controlsToCode(lessonId, controls, codeEditor, buildPreview, iframe); };
      tog.appendChild(cb);
      tog.appendChild(document.createElement('span'));
      row.appendChild(tog);
    }
    propsContainer.appendChild(row);
  });

  // Close handlers
  document.getElementById('watchCloseBtn').onclick = function () { releaseFocus(); overlay.remove(); };
  overlay.onclick = function (e) { if (e.target === overlay) { releaseFocus(); overlay.remove(); } };

  // Draggable divider between code editor and preview
  (function () {
    var divider = document.getElementById('watchDivider');
    var middle = document.getElementById('watchMiddlePane');
    var right = document.getElementById('watchRightPane');
    if (!divider || !middle || !right) return;
    var dragging = false;
    divider.addEventListener('mousedown', function (e) {
      dragging = true;
      divider.classList.add('wd-dragging');
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      e.preventDefault();
    });
    document.addEventListener('mousemove', function (e) {
      if (!dragging) return;
      var total = middle.offsetWidth + divider.offsetWidth + right.offsetWidth;
      var midW = e.clientX - middle.getBoundingClientRect().left;
      if (midW < 160) midW = 160;
      if (midW > total - 160) midW = total - 160;
      middle.style.flex = '0 0 ' + midW + 'px';
      right.style.flex = '1 1 ' + (total - midW - divider.offsetWidth) + 'px';
    });
    document.addEventListener('mouseup', function () {
      if (dragging) {
        dragging = false;
        divider.classList.remove('wd-dragging');
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    });
  })();

  // Code editor ↔ controls bidirectional sync
  codeEditor.oninput = function () {
    // When user types in code editor, update preview directly
    // (do NOT update controls — too lossy)
    updatePreviewFromCode(buildPreview, controls, iframe, codeEditor.value);
  };

  // Initial render
  controlsToCode(lessonId, controls, codeEditor, buildPreview, iframe);
}

function controlsToCode(lessonId, controls, codeEditor, buildPreview, iframe) {
  let vals = controls.map(function (_, i) {
    let el = document.getElementById('watchCtrl_' + i);
    if (!el) return null;
    if (el.type === 'checkbox') return el.checked;
    return el.value;
  });
  updatePreviewFromCode(buildPreview, controls, iframe, null, vals);
}

function updatePreviewFromCode(buildPreview, controls, iframe, directCode, vals) {
  if (!vals) {
    if (directCode != null) {
      let html = typeof buildPreview === 'function' ? buildPreview(controls.map(function () { return ''; }), directCode) : '<html><body><pre>' + escHtml(directCode) + '</pre></body></html>';
      iframe.srcdoc = html;
      return;
    }
  }

  let codeEditor = document.getElementById('watchCodeEditor');
  let code = codeEditor ? codeEditor.value : '';

  let html = typeof buildPreview === 'function' ? buildPreview(vals, code) : '<html><body><pre>' + escHtml(code) + '</pre></body></html>';
  iframe.src = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
}

// ==================== FULL-PAGE ANIMATION LAB ====================
function showAnimationLab(lesson, chapter) {
  if (document.querySelector('.animlab-overlay')) return;
  var overlay = document.createElement('div');
  overlay.className = 'animlab-overlay';

  var isPython = (lesson && lesson.id && lesson.id.startsWith('python')) ||
    (VIEW && VIEW.trackId && VIEW.trackId.startsWith('python')) ||
    (VIEW && VIEW.lessonId && VIEW.lessonId.startsWith('python'));
  if (isPython) {
    // Derive the anchor from the chapter title (e.g. "Chapter 4B — ..." → "#ch4b")
    var animAnchor = '';
    if (chapter && chapter.title) {
      var anchorMatch = chapter.title.match(/Chapter\s+([0-9a-zA-Z]+)/i);
      if (anchorMatch) animAnchor = '#ch' + anchorMatch[1].toLowerCase();
    }
    overlay.innerHTML =
      '<div class="animlab-modal">' +
      '<div class="animlab-header">' +
      '<span class="animlab-title">🧪 Python Animation Lab</span>' +
      '<button class="watch-close animlab-close" id="animlabCloseBtn">✕</button>' +
      '</div>' +
      '<div class="animlab-body" style="padding:0; overflow:hidden;">' +
      '<iframe src="languages/python/lesson/animlab_designs.html' + animAnchor + '" style="width:100%;height:100%;border:none;"></iframe>' +
      '</div></div>';
    document.body.appendChild(overlay);
    document.getElementById('animlabCloseBtn').onclick = function () { releaseFocus(); overlay.remove(); };
    trapFocus(overlay);
    return;
  }

  overlay.innerHTML =
    '<div class="animlab-modal">' +
    '<div class="animlab-header">' +
    '<span class="animlab-title">🧪 Animation Lab</span>' +
    '<button class="watch-close animlab-close" id="animlabCloseBtn">✕</button>' +
    '</div>' +
    '<div class="animlab-body">' +
    '<div class="animlab-left" id="animlabLeft">' +
    '<div class="animlab-left-header">Animations <span class="animlab-left-count" id="animlabCount"></span></div>' +
    '<div class="animlab-help" id="animlabHelp">Click any card to load its animation into the editor. Edit the CSS on the right to tweak values &mdash; preview updates live.</div>' +
    '<div class="animlab-list" id="animlabList"></div>' +
    '</div>' +
    '<div class="animlab-right">' +
    '<div class="animlab-right-top">' +
    '<textarea class="animlab-editor" id="animlabEditor" spellcheck="false" wrap="off"></textarea>' +
    '<div class="animlab-ref-panel" id="animlabRefPanel">' +
    '<div class="animlab-ref-title">Property Reference</div>' +
    '<div class="animlab-ref-item"><div class="animlab-ref-prop">animation-duration</div><div class="animlab-ref-desc">Length of one complete animation cycle.</div><div class="animlab-ref-values"><strong>0.1s–5s:</strong> shorter = snappier, longer = slower/more dramatic</div></div>' +
    '<div class="animlab-ref-item"><div class="animlab-ref-prop">animation-delay</div><div class="animlab-ref-desc">Wait time before the animation begins.</div><div class="animlab-ref-values"><strong>0s–3s:</strong> 0 = immediate, positive values delay the start</div></div>' +
    '<div class="animlab-ref-item"><div class="animlab-ref-prop">animation-timing-function</div><div class="animlab-ref-desc">Speed curve of each animation cycle.</div><div class="animlab-ref-values"><strong>ease</strong> — slow start/end, gentle feel<br><strong>linear</strong> — constant, robotic/smooth<br><strong>ease-in</strong> — slow start, fast finish<br><strong>ease-out</strong> — fast start, slow finish<br><strong>ease-in-out</strong> — slow both ends, polished</div></div>' +
    '<div class="animlab-ref-item"><div class="animlab-ref-prop">animation-iteration-count</div><div class="animlab-ref-desc">Number of times to repeat.</div><div class="animlab-ref-values"><strong>1:</strong> play once, stop. <strong>infinite:</strong> loop forever. <strong>2, 3, ...:</strong> play N times then stop</div></div>' +
    '<div class="animlab-ref-item"><div class="animlab-ref-prop">animation-direction</div><div class="animlab-ref-desc">Which direction each cycle runs.</div><div class="animlab-ref-values"><strong>normal</strong> — 0% → 100% each cycle<br><strong>reverse</strong> — 100% → 0% each cycle<br><strong>alternate</strong> — 0%→100%, then 100%→0%, ping‑pong</div></div>' +
    '</div>' +
    '</div>' +
    '<div class="animlab-controls" id="animlabControls">' +
    '<div class="animlab-ctrl"><label>Duration</label><input type="range" class="animlab-range" id="animlabDur" min="0.1" max="5" step="0.1" value="1"><span class="animlab-val" id="animlabDurVal">1s</span></div>' +
    '<div class="animlab-ctrl"><label>Delay</label><input type="range" class="animlab-range" id="animlabDelay" min="0" max="3" step="0.1" value="0"><span class="animlab-val" id="animlabDelayVal">0s</span></div>' +
    '<div class="animlab-ctrl"><label>Easing</label><select class="animlab-select" id="animlabEasing"><option>ease</option><option>linear</option><option>ease-in</option><option>ease-out</option><option>ease-in-out</option></select></div>' +
    '<div class="animlab-ctrl"><label>Repeat</label><select class="animlab-select" id="animlabRepeat"><option>1</option><option>2</option><option>3</option><option selected>infinite</option></select></div>' +
    '<div class="animlab-ctrl"><label>Direction</label><select class="animlab-select" id="animlabDir"><option>normal</option><option>reverse</option><option>alternate</option></select></div>' +
    '</div>' +
    '<div class="animlab-htmlbar" id="animlabHtmlBar">HTML element: <code id="animlabHtmlCode"></code></div>' +
    '<iframe class="animlab-preview" id="animlabPreview" sandbox="allow-scripts"></iframe>' +
    '</div>' +
    '</div>' +
    '</div>';
  document.body.appendChild(overlay);
  trapFocus(overlay);

  // Close handlers
  document.getElementById('animlabCloseBtn').onclick = function () { releaseFocus(); overlay.remove(); };
  overlay.onclick = function (e) { if (e.target === overlay) { releaseFocus(); overlay.remove(); } };

  var list = document.getElementById('animlabList');
  var editor = document.getElementById('animlabEditor');
  var preview = document.getElementById('animlabPreview');

  // Filter animations based on current chapter context
  var visibleAnimations = ANIMATION_EXPLORER;
  var chapterAnimIds = (lesson && chapter) ? getChapterAnimations(lesson.id, chapter.num) : null;
  if (chapterAnimIds) {
    visibleAnimations = ANIMATION_EXPLORER.filter(function (a) { return chapterAnimIds.indexOf(a.id) !== -1; });
  }
  document.getElementById('animlabCount').textContent = visibleAnimations.length + ' items' + (chapterAnimIds ? ' (Ch ' + chapter.num + ')' : '');
  var helpEl = document.getElementById('animlabHelp');
  if (helpEl && chapterAnimIds) {
    helpEl.textContent = 'Animations relevant to this chapter are shown below. Click any card to load it into the editor.';
  }

  // Control elements
  var durInp = document.getElementById('animlabDur');
  var delayInp = document.getElementById('animlabDelay');
  var easingSel = document.getElementById('animlabEasing');
  var repeatSel = document.getElementById('animlabRepeat');
  var dirSel = document.getElementById('animlabDir');
  var durVal = document.getElementById('animlabDurVal');
  var delayVal = document.getElementById('animlabDelayVal');
  var htmlCode = document.getElementById('animlabHtmlCode');

  // Track parsed parts of the currently loaded animation
  var currentKeyframes = '';
  var currentSelector = '.anim-el';
  var currentAnimName = 'bounce';
  var currentBody = '';

  // Rebuild CSS from the tracked parts + current control values
  function rebuildCSS() {
    var dur = durInp.value, delay = delayInp.value;
    var easing = easingSel.value, repeat = repeatSel.value, dir = dirSel.value;
    var props = '  animation-name: ' + currentAnimName + ';\n' +
      '  animation-duration: ' + dur + 's;\n' +
      '  animation-delay: ' + delay + 's;\n' +
      '  animation-timing-function: ' + easing + ';\n' +
      '  animation-iteration-count: ' + repeat + ';\n' +
      '  animation-direction: ' + dir + ';\n';
    editor.value = (currentKeyframes ? currentKeyframes + '\n\n' : '') + currentSelector + ' {\n' + props + '}';
    updateLabPreview();
  }

  function updateLabPreview() {
    var bodyHtml = currentBody || '<div style="display:flex;align-items:center;justify-content:center;height:100%;font-family:sans-serif;color:#888;font-size:13px">Select an animation card or write your own CSS above</div>';
    var doc = '<!DOCTYPE html><html><head><style>' + editor.value + '</style></head><body style="margin:0;display:flex;align-items:center;justify-content:center;height:100vh;background:#fff">' + bodyHtml + '</body></html>';
    preview.srcdoc = doc;
  }

  function onControlChange() {
    durVal.textContent = durInp.value + 's';
    delayVal.textContent = delayInp.value + 's';
    rebuildCSS();
  }

  durInp.oninput = onControlChange;
  delayInp.oninput = onControlChange;
  easingSel.onchange = onControlChange;
  repeatSel.onchange = onControlChange;
  dirSel.onchange = onControlChange;

  // Allow free-form editing — when user types manually, only update preview, don't rebuild
  editor.oninput = updateLabPreview;

  // Parse an ANIMATION_EXPLORER entry and load it into the lab
  function loadAnimation(anim) {
    currentBody = anim.mini;
    htmlCode.textContent = anim.mini;

    // Extract @keyframes block
    var kfMatch = anim.css.match(/@keyframes\s+[\w-]+\s*\{[\s\S]*?\}/);
    currentKeyframes = kfMatch ? kfMatch[0] : '';

    // Extract selector and animation name
    var clsMatch = anim.css.match(/\.([\w-]+)/);
    currentSelector = clsMatch ? '.' + clsMatch[1] : '.anim-el';
    var nameMatch = anim.css.match(/animation\s*:\s*([\w-]+)/);
    currentAnimName = nameMatch ? nameMatch[1] : 'bounce';

    // Reset controls to match the CSS as closely as possible
    var durMatch = anim.css.match(/([\d.]+)s/);
    durInp.value = durMatch ? durMatch[1] : '1';
    durVal.textContent = durInp.value + 's';

    delayInp.value = '0'; delayVal.textContent = '0s';
    easingSel.value = 'ease';
    repeatSel.value = 'infinite';
    dirSel.value = 'normal';

    // If the shorthand contains easing, repeat, or dir, detect them
    var parts = anim.css.match(/animation\s*:\s*[\w-]+\s+[\d.]+s\s+(\S+)\s+(\S+)(?:\s+(\S+))?/);
    if (parts) {
      if (['ease', 'linear', 'ease-in', 'ease-out', 'ease-in-out'].indexOf(parts[1]) !== -1) easingSel.value = parts[1];
      if (parts[2] === 'infinite' || parts[2] === '1' || parts[2] === '2' || parts[2] === '3') repeatSel.value = parts[2];
      if (parts[3] && ['normal', 'reverse', 'alternate'].indexOf(parts[3]) !== -1) dirSel.value = parts[3];
    }

    rebuildCSS();
  }

  // Build card list
  visibleAnimations.forEach(function (anim) {
    var card = document.createElement('div');
    card.className = 'animlab-card';

    var top = document.createElement('div');
    top.className = 'animlab-card-top';
    top.innerHTML = '<strong class="animlab-card-name">' + esc(anim.name) + '</strong><span class="animlab-card-desc">' + esc(anim.desc) + '</span>';
    card.appendChild(top);

    var pre = document.createElement('pre');
    pre.className = 'animlab-card-code';
    pre.textContent = anim.css;
    card.appendChild(pre);

    var miniFrame = document.createElement('iframe');
    miniFrame.className = 'animlab-card-frame';
    card.appendChild(miniFrame);

    list.appendChild(card);

    setTimeout(function () { miniFrame.srcdoc = anim.full; }, 30);

    card.tabIndex = 0;
    card.addEventListener('click', function () { loadAnimation(anim); });
  });
}
window.showAnimationLab = showAnimationLab;

// ==================== CSS PREVIEW HTML GENERATOR ====================
// Problem: CSS code blocks only contain CSS rules (like ".btn { color: red; }").
// The iframe needs actual HTML elements that match those selectors to show anything.
// Solution: scan the CSS for class/tag selectors and auto-generate matching HTML.
// Renders a flex list: each item shows selector name (left) + live preview (right).
// Click any item to isolate it; click "Show all" to restore the full list.
function buildCSSPreviewDoc(css) {
  // Only the selectors count: words in comments and values are no elements.
  const selectors = (css.replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{};]+(?=\{)/g) || [])
    .map(part => part.trim()).filter(part => !part.startsWith('@')).map(part => part + ' {').join('\n');
  let items = '';
  let seen = {};

  // ── Tag selectors: h1, p, button, a, etc. ─────────────────
  let tagRe = /(?:^|[\s,>+~])([a-z][a-z0-9]*)(?=\s*(?:\[|:|\.|#|\s|,|{))/gm;
  let m;
  while ((m = tagRe.exec(selectors)) !== null) {
    let tag = m[1];
    if (/^(html|head|body|style|script|link|meta|base|from|to)$/.test(tag)) continue; // from and to: steps of @keyframes
    if (seen[tag]) continue;
    seen[tag] = true;
    let el;
    if (/^(input|img|hr|br)$/.test(tag)) {
      el = '<' + tag + ' class="preview-el" placeholder="' + tag + '">';
    } else if (tag === 'li') {
      el = '<li class="preview-el">list item</li>';
    } else {
      el = '<' + tag + ' class="preview-el">' + tag + ' element</' + tag + '>';
    }
    items += '<div class="preview-item" onclick="isolate(this)"><span class="preview-label">' + tag + '</span><span class="preview-content">' + el + '</span></div>\n';
  }

  // ── Class selectors ──────────────────────────────────────
  let clsRe = /\.([\w-]+)(?=\s*(?:\[|:|\.|#|\s|,|{))/g;
  while ((m = clsRe.exec(selectors)) !== null) {
    let cls = m[1];
    if (seen['.' + cls]) continue;
    seen['.' + cls] = true;
    let tag2 = 'div';
    if (/btn|button/.test(cls)) tag2 = 'button';
    else if (/input|field/.test(cls)) tag2 = 'input type="text"';
    else if (/link|anchor/.test(cls)) tag2 = 'a href="#"';
    else if (/img|avatar|photo/.test(cls)) tag2 = 'img src="" alt="' + cls + '"';
    else if (/ul|list/.test(cls)) tag2 = 'ul';
    else if (/li|item/.test(cls)) tag2 = 'li';
    else if (/h1|heading/.test(cls)) tag2 = 'h1';
    else if (/h2/.test(cls)) tag2 = 'h2';
    else if (/p\b|para/.test(cls)) tag2 = 'p';
    else if (/card|panel|box/.test(cls)) tag2 = 'div';
    else if (/nav|menu|header|footer/.test(cls)) tag2 = 'div';
    else if (/table|row|col/.test(cls)) tag2 = 'div';
    else if (/wrapper|container|wrap/.test(cls)) tag2 = 'div';
    else if (/grid/.test(cls)) tag2 = 'div';
    else if (/hero|banner/.test(cls)) tag2 = 'div';
    else if (/badge|tag|label/.test(cls)) tag2 = 'span';
    else if (/icon/.test(cls)) tag2 = 'span';
    else if (/title|heading/.test(cls)) tag2 = 'h3';
    else if (/desc|subtitle/.test(cls)) tag2 = 'p';
    let baseTag = tag2.split(' ')[0];
    let attrs = tag2.includes(' ') ? ' ' + tag2.split(' ').slice(1).join(' ') : '';
    let isSC = /^(input|img|hr|br)$/.test(baseTag);
    let el2;
    if (isSC) {
      el2 = '<' + baseTag + attrs + ' class="' + cls + ' preview-el">';
    } else {
      el2 = '<' + baseTag + attrs + ' class="' + cls + ' preview-el">' + cls + '</' + baseTag + '>';
    }
    items += '<div class="preview-item" onclick="isolate(this)"><span class="preview-label">.' + cls + '</span><span class="preview-content">' + el2 + '</span></div>\n';
  }

  // ── ID selectors ─────────────────────────────────────────
  let idRe = /#([\w-]+)(?=\s*(?:\[|:|\.|#|\s|,|{))/g;
  while ((m = idRe.exec(selectors)) !== null) {
    let id = m[1];
    if (seen['#' + id]) continue;
    seen['#' + id] = true;
    items += '<div class="preview-item" onclick="isolate(this)"><span class="preview-label">#' + id + '</span><span class="preview-content"><div id="' + id + '" class="preview-el">#' + id + '</div></span></div>\n';
  }

  // If user wrote pseudo-class rules (:hover, :focus, etc) for elements we already have, note them
  let hasPseudo = /::?(before|after|hover|focus|active|checked|disabled|first-child|last-child|nth-child)/.test(css);
  if (hasPseudo && !seen['_pseudo_note']) {
    seen['_pseudo_note'] = true;
    items += '<div class="pseudo-note">&#9889; Pseudo-class/selector rules detected &mdash; interact with elements above</div>\n';
  }

  return [
    '<!DOCTYPE html><html><head>',
    '<style>',
    '* { box-sizing: border-box; }',
    'body { margin: 0; padding: 10px; font-family: system-ui, sans-serif; background: #fff; color: #222; }',
    '.preview-item { display: flex; align-items: center; gap: 10px; padding: 5px 8px; border: 1px solid #e8e8e8; border-radius: 4px; cursor: pointer; }',
    '.preview-item + .preview-item { margin-top: 4px; }',
    '.preview-item:hover { background: #f8f8f8; }',
    '.preview-label { flex-shrink: 0; font-family: monospace; font-size: 12px; color: #c7254e; background: #f0f0f0; padding: 2px 8px; border-radius: 3px; min-width: 60px; text-align: center; }',
    '.preview-content { flex: 1; min-width: 0; }',
    '.preview-el { margin: 0; }',
    '.pseudo-note { margin-top: 6px; padding: 8px; background: #f0f7ff; font-size: 12px; color: #333; border: 1px dashed #99cfff; border-radius: 4px; }',
    '#show-all { margin-top: 8px; padding: 4px 14px; font-size: 12px; cursor: pointer; border: 1px solid #ccc; border-radius: 3px; background: #fff; }',
    '#show-all:hover { background: #f0f0f0; }',
    '</style>',
    '<style id="user-css">' + css + '</style>',
    '</head><body>',
    items ? (
      '<div class="preview-list">' + items + '</div>' +
      '<button id="show-all" style="display:none" onclick="showAll()">Show all</button>' +
      '<script>' +
      'function isolate(el){var items=document.querySelectorAll(".preview-item");for(var i=0;i<items.length;i++)items[i].style.display=items[i]===el?"":"none";document.getElementById("show-all").style.display="inline-block"}' +
      'function showAll(){var items=document.querySelectorAll(".preview-item");for(var i=0;i<items.length;i++)items[i].style.display="";document.getElementById("show-all").style.display="none"}' +
      '</script>'
    ) : '<p style="padding:8px;color:#888;font-size:13px;">No HTML selectors detected &mdash; try writing rules for tags like <code>p</code>, <code>.my-class</code>, or <code>#my-id</code></p>',
    '</body></html>'
  ].join('');
}

// ── SQL preview: color-coded query display + mock results ───────────
function buildSQLPreview(sql) {
  let hl = syntaxHighlight(sql, 'sql');
  let hasSelect = /select\b/i.test(sql);
  let hasFrom = /from\b/i.test(sql);
  let tableMatch = sql.match(/from\s+(\w+)/i);
  let tableName = tableMatch ? tableMatch[1] : '?';
  let isDelete = /delete\b/i.test(sql);
  let isInsert = /insert\b/i.test(sql);
  let isUpdate = /update\b/i.test(sql);
  let isJoin = /join\b/i.test(sql);

  // Generate mock results for SELECT queries with FROM
  let mockRows = '';
  if (hasSelect && hasFrom && !isDelete && !isInsert && !isUpdate) {
    let colMatch = sql.match(/select\s+([\s\S]*?)\s+from/i);
    let cols = colMatch ? colMatch[1].split(',').map(function (c) { return c.trim().split(/\s+/).pop(); }) : ['*'];
    let colNames = (cols.length === 1 && cols[0] === '*') ? ['id', 'name', 'email', 'created_at'] : cols.map(function (c) { return c.split(/\s+/).pop(); });
    let sampleData = [
      ['1', 'Alice', 'alice@example.com', '2023-01-01'],
      ['2', 'Bob', 'bob@example.com', '2023-01-05'],
      ['3', 'Carol', 'carol@example.com', '2023-02-10']
    ];
    let thead = '<tr>' + colNames.map(function (c) { return '<th>' + escHtml(c) + '</th>'; }).join('') + '</tr>';
    let tbody = sampleData.slice(0, 3).map(function (row) {
      return '<tr>' + colNames.map(function (_, i) {
        return '<td>' + escHtml(row[i] || '—') + '</td>';
      }).join('') + '</tr>';
    }).join('');
    let rowCount = sampleData.length;
    mockRows = '<div class="sql-results"><div class="sql-results-title">Result <span class="sql-row-count">' + rowCount + ' row(s)</span></div><table class="sql-table"><thead>' + thead + '</thead><tbody>' + tbody + '</tbody></table></div>';
  }

  let typeIcon = isDelete ? '🗑' : isInsert ? '➕' : isUpdate ? '✏' : isJoin ? '🔗' : '▶';
  let typeLabel = isDelete ? 'Destructive' : isInsert ? 'Insert' : isUpdate ? 'Update' : isJoin ? 'Join Query' : hasSelect ? 'Query' : 'SQL Statement';

  return [
    '<!DOCTYPE html><html><head><style>',
    'body{margin:0;padding:0;font-family:"Cascadia Code","Fira Code",Consolas,monospace;background:#0d1117;color:#c9d1d9;font-size:14px;line-height:1.5}',
    /* SQL header */
    '.sql-wrap{background:#161b22;border:1px solid #30363d;border-radius:8px;overflow:hidden;margin:0}',
    '.sql-header{padding:8px 14px;background:#21262d;border-bottom:1px solid #30363d;font-size:11px;color:#8b949e;text-transform:uppercase;letter-spacing:0.05em}',
    '.sql-body{padding:14px;white-space:pre-wrap;overflow-x:auto;font-size:14px;line-height:1.7}',
    /* Results table */
    '.sql-results{border-top:2px solid #30363d;padding:12px 14px}',
    '.sql-results-title{font-size:12px;color:#8b949e;margin-bottom:8px;text-transform:uppercase;letter-spacing:0.03em}',
    '.sql-row-count{color:#58a6ff;font-weight:600}',
    '.sql-table{border-collapse:collapse;width:100%;font-size:13px;margin-top:4px}',
    '.sql-table th{text-align:left;padding:6px 10px;background:#21262d;color:#58a6ff;border:1px solid #30363d;font-weight:600}',
    '.sql-table td{padding:6px 10px;border:1px solid #30363d;color:#c9d1d9}',
    '.sql-table tr:nth-child(even){background:#161b22}',
    '.sql-table tr:hover{background:#1c2333}',
    /* Highlight classes */
    '.hl-sql-select{color:#79C0FF;font-weight:600}.hl-sql-delete{color:#FF6B6B;font-weight:600}',
    '.hl-sql-join{color:#35D999;font-weight:600}.hl-sql-table{color:#56D4DD}',
    '.hl-sql-func{color:#D2A8FF}.hl-sql-ops{color:#FFA657}',
    '.hl-sql-string{color:#A5D6FF}.hl-sql-number{color:#79C0FF}',
    '.hl-comment{color:#8B949E;font-style:italic}',
    /* Warning banner for destructive ops */
    '.warn-banner{display:flex;align-items:center;gap:8px;padding:8px 14px;background:#3d1a1a;color:#ff6b6b;font-size:12px;border-bottom:1px solid #5c1a1a}',
    '</style></head><body>',
    '<div class="sql-wrap">',
    '<div class="sql-header">', typeIcon, ' ', typeLabel, ' &nbsp;<span style="float:right;color:#58a6ff">SQL Output</span></div>',
    (isDelete ? '<div class="warn-banner">⚠ This operation modifies/deletes data — use with caution in production</div>' : ''),
    (mockRows ? mockRows : '<div class="sql-body"><span style="color:#8b949e;font-style:italic">Statement executed successfully. No rows returned.</span></div>'),
    '</div>',
    '</body></html>'
  ].join('');
}

// ── Vue preview: simulate reactive template rendering ──────────────
function buildVuePreview(code) {
  let hl = syntaxHighlight(code, 'vue');
  let template = code;
  // Extract data model: look for data/return objects in Vue component options
  let dataProps = {};
  let dataMatch = code.match(/data\s*[\(:]\s*function\s*\(\)\s*{[\s\S]*?return\s*{([\s\S]*?)}/i)
    || code.match(/data\s*:\s*{([\s\S]*?)}/i);
  if (dataMatch) {
    let dataBlock = dataMatch[1];
    let propRe = /(\w+)\s*:\s*([^,\n]+)/g;
    let m2;
    while ((m2 = propRe.exec(dataBlock)) !== null) {
      dataProps[m2[1]] = m2[2].trim().replace(/['"]/g, '');
    }
  }
  // Simpler: look for variable assignments like msg = 'hello' or count = 0
  if (Object.keys(dataProps).length === 0) {
    let varRe = /(\w+)\s*[:=]\s*(&#39;[^&#]+?&#39;|&quot;[^&]+?&quot;|\d+|true|false)/g;
    let m3;
    while ((m3 = varRe.exec(code)) !== null) {
      dataProps[m3[1]] = m3[2];
    }
  }
  // Render template: replace {{ expr }} with interpolated data values
  let renderedTemplate = template.replace(/\{\{\s*([\w.]+)\s*\}\}/g, function (_, expr) {
    let parts = expr.split('.');
    let val = dataProps[parts[0]];
    if (val === undefined) val = '{{' + expr + '}}';
    return escHtml(String(val));
  });
  // Also strip directive attributes (v-if, v-for, v-model) for visual clarity
  renderedTemplate = renderedTemplate.replace(/\s+v-if="[^"]*"/g, '');
  renderedTemplate = renderedTemplate.replace(/\s+v-for="[^"]*"/g, '');
  renderedTemplate = renderedTemplate.replace(/\s+v-model="[^"]*"/g, '');
  renderedTemplate = renderedTemplate.replace(/\s+v-show="[^"]*"/g, '');
  renderedTemplate = renderedTemplate.replace(/\s+:[\w-]+="[^"]*"/g, '');
  renderedTemplate = renderedTemplate.replace(/\s+@[\w-]+="[^"]*"/g, '');

  return [
    '<!DOCTYPE html><html><head><style>',
    'body{margin:0;padding:0;font-family:system-ui,sans-serif;background:#1e1e2e;color:#cdd6f4;padding:16px}',
    '.vue-header{font-size:11px;color:#6c7086;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:10px;border-bottom:1px solid #313244;padding-bottom:6px}',
    '.vue-header span{color:#41B883;font-weight:700}',
    '.rendered{padding:12px;background:#181825;border-radius:8px;border:1px solid #313244;min-height:40px;line-height:1.6}',
    '.code-panel{margin-top:12px;background:#11111b;border:1px solid #313244;border-radius:8px;overflow:hidden}',
    '.code-panel-header{padding:6px 12px;background:#181825;border-bottom:1px solid #313244;font-size:10px;color:#6c7086;text-transform:uppercase}',
    '.code-panel-body{padding:12px;white-space:pre-wrap;font-family:"Cascadia Code","Fira Code",Consolas,monospace;font-size:13px;line-height:1.6;color:#bac2de}',
    '.hl-tag{color:#89b4fa}.hl-attr{color:#89dceb}.hl-string{color:#a6e3a1}',
    '.hl-comment{color:#6c7086;font-style:italic}.hl-vue-directive{color:#41B883;font-weight:600}',
    '</style></head><body>',
    '<div class="vue-header"><span>Vue</span> • Template Output</div>',
    '<div class="rendered">', escHtml(renderedTemplate.replace(/^[\s\S]*?<template>/, '').replace(/<\/template>[\s\S]*$/, '').trim() || renderedTemplate), '</div>',
    '<div class="code-panel">',
    '<div class="code-panel-header">Source Template</div>',
    '<div class="code-panel-body">', hl, '</div>',
    '</div>',
    '</body></html>'
  ].join('');
}

// ==================== LIVE PREVIEW ====================
// Helper: assign onload before setting src to avoid race condition
function onPreviewLoad(previewEl) {
  previewEl.onload = function () {
    try {
      let h = previewEl.contentDocument.body.scrollHeight;
      if (h > 60) previewEl.style.height = Math.min(h + 24, 400) + 'px';
    } catch (e) { }
  };
}

// Renders user's editable code inside the paired <iframe> below each code block.
// Called on load (for static preview) and on every keystroke (debounced 350ms).
// Shared runtime for lesson JS previews: a readable console (Map/Set/Error/objects),
// console.error/warn/table/time/assert, unhandled promise rejections, and an in-memory
// localStorage/sessionStorage (the sandboxed frame has no real storage and would throw).
// getBox is JS source for a function that returns the element logs go into.
function gcPreviewRuntime(getBox) {
  return '(function(){' +
    'function mem(){var d={};return{getItem:function(k){k=String(k);return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[String(k)]=String(v)},removeItem:function(k){delete d[String(k)]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}}}' +
    '["localStorage","sessionStorage"].forEach(function(n){try{window[n].getItem("x")}catch(e){try{Object.defineProperty(window,n,{value:mem(),configurable:true})}catch(e2){}}});' +
    'var box=' + getBox + ';' +
    'function fmt(a,depth){depth=depth||0;if(typeof a==="string")return depth?JSON.stringify(a):a;if(a===undefined)return"undefined";if(a===null)return"null";if(typeof a==="function")return"ƒ "+(a.name||"anonymous")+"()";if(typeof a==="symbol"||typeof a==="bigint")return String(a)+(typeof a==="bigint"?"n":"");if(typeof a!=="object")return String(a);if(depth>3)return"…";' +
    'if(a instanceof Error)return a.name+": "+a.message;if(a instanceof Date)return isNaN(a)?"Invalid Date":a.toString();if(a instanceof RegExp)return String(a);' +
    'if(a instanceof Map)return"Map("+a.size+") {"+Array.from(a).map(function(e){return fmt(e[0],depth+1)+" => "+fmt(e[1],depth+1)}).join(", ")+"}";' +
    'if(a instanceof Set)return"Set("+a.size+") {"+Array.from(a).map(function(v){return fmt(v,depth+1)}).join(", ")+"}";' +
    'if(typeof Element!=="undefined"&&a instanceof Element)return"<"+a.tagName.toLowerCase()+(a.id?"#"+a.id:"")+">";' +
    'if(Array.isArray(a))return"["+a.map(function(v){return fmt(v,depth+1)}).join(", ")+"]";' +
    'if(typeof a.then==="function")return"Promise {…}";' +
    'try{var ks=Object.keys(a);var nm=a.constructor&&a.constructor!==Object&&a.constructor.name?a.constructor.name+" ":"";return nm+"{ "+ks.map(function(k){return k+": "+fmt(a[k],depth+1)}).join(", ")+(ks.length?" }":"}")}catch(e){return String(a)}}' +
    'function put(cls,args){var b=box();if(!b)return;var d=document.createElement("div");d.className=cls;if(cls!=="log")d.style.color=cls==="err"?"#f38ba8":"#f9e2af";d.textContent=(cls==="log"?"> ":cls==="warn"?"⚠ ":"✖ ")+Array.prototype.map.call(args,function(a){return fmt(a)}).join(" ");b.appendChild(d);b.scrollTop=b.scrollHeight}' +
    'console.log=console.info=console.debug=function(){put("log",arguments)};console.warn=function(){put("warn",arguments)};console.error=function(){put("err",arguments)};' +
    'console.table=function(t){put("log",[t])};console.dir=function(o){put("log",[o])};var tm={};console.time=function(l){tm[l||"default"]=performance.now()};console.timeEnd=function(l){l=l||"default";put("log",[l+": "+(performance.now()-(tm[l]||performance.now())).toFixed(2)+" ms"])};' +
    'var cn={};console.count=function(l){l=l||"default";cn[l]=(cn[l]||0)+1;put("log",[l+": "+cn[l]])};console.assert=function(c){if(!c)put("err",["Assertion failed:"].concat(Array.prototype.slice.call(arguments,1)))};console.group=console.groupEnd=function(){};' +
    'window.onerror=function(msg,src,line){put("err",["Error"+(line?" (line "+line+")":"")+": "+String(msg).replace(/^Uncaught /,"")]);return true};' +
    'window.addEventListener("unhandledrejection",function(e){var r=e.reason;put("err",["Uncaught (in promise) "+(r&&r.message?(r.name||"Error")+": "+r.message:fmt(r))]);e.preventDefault()});' +
    '})();';
}

/** Blocks that run only when the learner presses ▶ Run. The others show their result at once. */
function runsOnClick(lang) {
  return lang === 'python' || lang === 'java' || !!RUNNERS[lang] || (lang === 'sql' && VIEW.lessonId === 'sql') ||
    ((lang === 'javascript' || lang === 'js') && VIEW.lessonId === 'node');
}

window.updateTutorialPreview = function (id, lang, opts) {
  opts = opts || {};
  let codeEl = document.getElementById(id);
  let previewEl = document.getElementById('preview_' + id);
  if (!codeEl || !previewEl) return; // elements might not exist yet — bail safely

  let code = codeEl.innerText; // innerText respects line breaks correctly

  if (VIEW.lessonId === 'node' && (lang === 'js' || lang === 'javascript')) {
    // The Node lesson runs in a small Node and Express made for this page (js/engine/nodekit.js).
    previewEl.style.height = opts.run ? '76px' : '64px';
    previewEl.srcdoc = opts.run ? nodePreviewDoc(code)
      : pyVizPlaceholderDoc(opts.edited ? '✏️ Code changed. Press <b>▶ Run</b> to run it again.' : '<b>▶ Run</b> to start this in Node.');
    return;
  }

  // ── HTML previews: write the user's code wrapped in a full document ──
  if (lang === 'html') {
    let tableStyles = '';
    code = guardHtml(code);
    if (code.indexOf('<table') !== -1) {
      tableStyles = 'table{border-collapse:collapse;margin:8px 0}td,th{border:1px solid #aaa;padding:6px 10px;text-align:left}th{background:#f0f0f0;font-weight:600}caption{caption-side:bottom;font-size:12px;color:#666;padding:4px}';
    }
    // White page with readable defaults; the frame reports its height so it fits its content.
    let baseCss = 'html{background:#fff}body{margin:12px 16px;font-family:system-ui,sans-serif;color:#1a1a1a;line-height:1.5}img{max-width:100%;height:auto}label{display:block;margin:10px 0 3px}label:has(input[type=radio]),label:has(input[type=checkbox]){display:inline-block;margin-right:14px}input,select,textarea,button{font:inherit}fieldset{margin:10px 0;border:1px solid #ccc;border-radius:8px}';
    let fitJs = '<script>(function(){var s=0;function f(){var h=document.documentElement.scrollHeight;if(Math.abs(h-s)>2){s=h;parent.postMessage({gcVizHeight:h},"*")}}addEventListener("load",f);setTimeout(f,60);setTimeout(f,400);try{new ResizeObserver(f).observe(document.body)}catch(e){}})()<\/script>';
    let htmlDoc = code.indexOf('<html') !== -1 ? code : '<!DOCTYPE html><html><head><meta charset="utf-8"><base href="' + location.href.replace(/[^/]*$/, '') + '"><style>' + baseCss + tableStyles + '</style></head><body>' + code + fitJs + '</body></html>';
    if (/<script/i.test(code)) {
      // Pages with JavaScript get the same console + storage runtime; logs show in a box under the page.
      let logBox = '(function(){var el;return function(){if(el)return el;if(!document.body)return null;el=document.createElement("div");el.id="gc-console";el.style.cssText="margin-top:14px;background:#1e1e2e;color:#cdd6f4;font:13px/1.5 monospace;padding:8px 10px;border-radius:8px;white-space:pre-wrap;max-height:200px;overflow:auto";document.body.appendChild(el);return el}})()';
      let rt = '<script>' + gcPreviewRuntime(logBox) + '<\/script>';
      htmlDoc = htmlDoc.indexOf('<head>') !== -1 ? htmlDoc.replace('<head>', '<head>' + rt) : rt + htmlDoc;
    }
    previewEl.classList.add('is-page');
    previewEl.srcdoc = htmlDoc;

    // ── CSS previews: generate a full HTML doc with auto-matched elements ──
  } else if (lang === 'css') {
    let cssDoc = buildCSSPreviewDoc(code);
    onPreviewLoad(previewEl);
    previewEl.srcdoc = cssDoc;

    // ── JS/TS/JSX previews: wrap code in a controlled HTML shell ──
  } else if (lang === 'js' || lang === 'javascript' || lang === 'ts' || lang === 'typescript' || lang === 'jsx') {
    // Why blob URL and not doc.write()?
    // doc.write() breaks when the code contains backtick template literals,
    // nested quotes, or </script> sequences. Blob is always safe.
    if (lang === 'jsx') {
      // React: compile the JSX, render <App /> into #root, console output under it.
      let rseq = previewEl.__tsSeq = (previewEl.__tsSeq || 0) + 1;
      if (!previewEl.srcdoc) previewEl.srcdoc = '<p style="font:13px system-ui;color:#888;padding:10px">Starting React…</p>';
      import('../engine/reactrun.js').then(function (rr) {
        return rr.prepareReact(code).then(function (prep) {
          if (previewEl.__tsSeq !== rseq) return;
          let box = '(function(){var el;return function(){if(el)return el;if(!document.body)return null;el=document.createElement("div");el.id="gc-console";el.style.cssText="margin-top:14px;background:#1e1e2e;color:#cdd6f4;font:13px/1.5 monospace;padding:8px 10px;border-radius:8px;white-space:pre-wrap;max-height:200px;overflow:auto";document.body.appendChild(el);return el}})()';
          let fit = '<script>(function(){var s=0;function f(){var h=document.documentElement.scrollHeight;if(Math.abs(h-s)>2){s=h;parent.postMessage({gcVizHeight:h},"*")}}addEventListener("load",f);setTimeout(f,80);setTimeout(f,500);try{new ResizeObserver(f).observe(document.body)}catch(e){}})()<\/script>';
          let head = '<meta charset="utf-8"><style>html{background:#fff}body{margin:12px 16px;font:15px/1.5 system-ui,sans-serif;color:#1a1a1a}button{font:inherit;margin:4px 6px 4px 0;padding:4px 12px;cursor:pointer}input,select,textarea{font:inherit;padding:4px 6px}li{margin:2px 0}</style>' +
            '<script>' + gcPreviewRuntime(box) + '<\/script>' + rr.reactHead();
          let body = prep.errors.length
            ? '<pre style="color:#b42318;background:#fff0f0;padding:8px 10px;border-radius:6px;white-space:pre-wrap;font:12px/1.6 monospace">✖ JSX syntax error, line ' + prep.errors[0].line + ': ' + escHtml(prep.errors[0].message.split('\n')[0]) + '</pre>'
            : '<div id="root"></div><script>' + prep.js.replace(/<\/(script)/gi, '<\\/$1') + '\n<\/script>';
          previewEl.classList.add('is-page');
          previewEl.srcdoc = '<!DOCTYPE html><html><head>' + head + '</head><body>' + body + fit + '</body></html>';
        });
      }).catch(function (e) {
        if (previewEl.__tsSeq === rseq) previewEl.srcdoc = '<p style="color:#b42318;font:13px monospace;padding:10px">✖ ' + escHtml(e.message) + '</p>';
      });
      return;
    }
    let isTsOrJsx = lang === 'ts' || lang === 'typescript' || lang === 'jsx';
    let tsBanner = '';
    if (lang === 'ts' || lang === 'typescript') {
      // Real TypeScript: the compiler checks the block (strict), then its JavaScript runs.
      if (!opts._ts) {
        let seq = previewEl.__tsSeq = (previewEl.__tsSeq || 0) + 1;
        import('../engine/tsclient.js').then(function (m) { return m.tsCheck(code); }).then(function (res) {
          if (previewEl.__tsSeq === seq) window.updateTutorialPreview(id, lang, Object.assign({}, opts, { _ts: res }));
        }).catch(function (e) {
          if (previewEl.__tsSeq === seq) window.updateTutorialPreview(id, lang, Object.assign({}, opts, { _ts: { js: '', errors: [], failed: e.message } }));
        });
        if (!previewEl.srcdoc) previewEl.srcdoc = '<p style="font:13px system-ui;color:#888;padding:10px">Checking types…</p>';
        return;
      }
      let tsErrs = opts._ts.errors || [];
      tsBanner = opts._ts.failed
        ? '<div class="ts-banner bad">TypeScript checker could not load: ' + escHtml(opts._ts.failed) + '</div>'
        : tsErrs.length
          ? '<div class="ts-banner bad"><b>✖ TypeScript: ' + tsErrs.length + ' type error' + (tsErrs.length > 1 ? 's' : '') + '</b>' + tsErrs.slice(0, 6).map(function (e) { return '<div>Line ' + e.line + ': ' + escHtml(e.message.split('\n')[0]) + ' <small>TS' + e.code + '</small></div>'; }).join('') + '<div class="ts-note">The JavaScript still runs below, like tsc without noEmitOnError.</div></div>'
          : '<div class="ts-banner ok">✓ TypeScript: no type errors (strict)</div>';
      code = opts._ts.js || '';
      isTsOrJsx = false;
    }
    // Code that never touches the page only needs the console, not the demo buttons.
    let consoleOnly = !/document|window|demo-|alert\(|prompt\(/.test(code);
    let topAwait = usesTopLevelAwait(code);
    let jsDoc = [
      '<!DOCTYPE html><html><head>',
      '<style>',
      '.section-label{display:flex;align-items:center;gap:6px;padding:5px 12px;background:#f0f0f0;border-bottom:1px solid #ddd;font-size:10px;text-transform:uppercase;letter-spacing:0.05em;color:#666;font-family:system-ui,sans-serif;flex-shrink:0}',
      '.section-label .dot{width:6px;height:6px;border-radius:50%;display:inline-block}',
      'body { margin:0; padding:0; font-family: system-ui, sans-serif; background:#fff; color:#222; display:flex; flex-direction:column; height:100vh; overflow:hidden; }',
      '#ui-layer { padding: 15px; flex: 1; overflow-y: auto; }',
      '#ui-layer h3 { margin-top: 0; color: #222; font-size: 15px; }',
      '#ui-layer p { color: #555; font-size: 13px; }',
      '#ui-layer button { padding: 8px 16px; cursor: pointer; background: #007ACC; color: #fff; border: none; border-radius: 5px; margin-right: 6px; font-weight: 600; font-size: 13px; transition: background .15s; }',
      '#ui-layer button:hover { background: #005A9E; }',
      '#ui-layer input { padding: 8px 10px; border: 1px solid #bbb; border-radius: 4px; margin-right: 6px; font-size: 13px; }',
      '#ui-layer .box { padding: 12px; background: #f5f5f5; border: 1px solid #ddd; margin-top: 10px; border-radius: 5px; transition: all 0.3s; }',
      '#divider-handle { height: 6px; cursor: row-resize; background: #e0e0e0; border-top: 1px solid #ccc; border-bottom: 1px solid #ccc; flex-shrink: 0; position: relative; }',
      '#divider-handle:hover, #divider-handle.dragging { background: #007ACC; }',
      '#divider-handle::after { content: ""; position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); width: 30px; height: 2px; background: #999; border-radius: 2px; }',
      '#divider-handle:hover::after { background: #fff; }',
      '#console-layer { height: 80px; min-height: 60px; background:#1e1e2e; color:#cdd6f4; font-family: monospace; font-size: 13px; overflow-y: auto; padding: 10px; flex-shrink: 0; }',
      '.warn-banner { padding: 6px 10px; background: #fff3cd; color: #856404; font-size: 11px; border-bottom: 1px solid #ffc107; font-family: monospace; }',
      '.err { color:#f38ba8; margin: 2px 0; }',
      '.ts-banner{padding:7px 12px;font:12px/1.55 ui-monospace,monospace;flex-shrink:0;max-height:45%;overflow:auto}.ts-banner.ok{background:#effaf3;color:#1d6b3d;border-bottom:1px solid #bfe6cc}.ts-banner.bad{background:#fff0f0;color:#8a1c1c;border-bottom:1px solid #f3c0c0}.ts-banner b{font-family:system-ui}.ts-banner small{color:#999}.ts-note{color:#777;font-family:system-ui;font-size:11px;margin-top:2px}',
      (consoleOnly ? '#ui-layer,#divider-handle,.ui-label{display:none} #console-layer{flex:1;height:auto;font-size:14px}' : ''),
      '.log { color:#a6e3a1; border-bottom: 1px solid rgba(255,255,255,0.05); padding: 3px 0; }',
      '</style></head><body>',
      tsBanner + (isTsOrJsx ? '<div class="warn-banner">🧪 Running as JavaScript in the browser — type annotations/JSX are stripped at runtime</div>' : '') +
      '<div class="section-label ui-label"><span class="dot" style="background:#007ACC"></span> UI Output</div>' +
      '<div id="ui-layer">',
      '  <h3 id="demo-title">Interactive ' + (isTsOrJsx ? (lang === 'jsx' ? 'JSX' : 'TypeScript') : 'JS') + ' Area</h3>',
      '  <p id="demo-text">Edit the code and see results live below.</p>',
      '  <input type="text" id="demo-input" placeholder="Type something..." />',
      '  <button id="demo-btn">Click Me!</button>',
      '  <div id="demo-box" class="box">A demo box element (id="demo-box")</div>',
      '</div>',
      '<div id="divider-handle"></div>',
      '<div class="section-label" style="background:#1e1e2e;border-bottom-color:#333;color:#8a93a3"><span class="dot" style="background:#f38ba8"></span> Console</div>' +
      '<div id="console-layer"></div>',
      '<script>',
      // Draggable divider between UI and console (uses pointer capture so it
      // works even when the pointer leaves the sandboxed iframe).
      '(function(){var d=document.getElementById("divider-handle"),c=document.getElementById("console-layer"),dr=!1;d.addEventListener("pointerdown",function(e){dr=!0;d.setPointerCapture(e.pointerId);d.classList.add("dragging");e.preventDefault()});d.addEventListener("pointermove",function(e){if(!dr)return;var h=window.innerHeight-e.clientY-d.offsetHeight;h<60?h=60:h>window.innerHeight*.7&&(h=window.innerHeight*.7);c.style.height=h+"px"});d.addEventListener("pointerup",function(){dr=!1;d.classList.remove("dragging")})})();',
      // Intercept console.log so output appears in the iframe div
      'var __out = document.getElementById("console-layer");',
      gcPreviewRuntime('function(){return document.getElementById("console-layer")}'),
      // Wrap user code in try/catch so compile errors show nicely
      topAwait ? '(async function () { try {' : 'try {',
      guardLoops(code),
      '} catch(e) {',
      '  let d = document.createElement("div");',
      '  d.className = "err";',
      '  d.textContent = "✖ Error: " + e.message;',
      '  __out.appendChild(d);',
      '  __out.scrollTop = __out.scrollHeight;',
      topAwait ? '} })()' : '}',
      '<\/script></body></html>'
    ].join('\n');

    // Set a large enough height for the split layout (UI + divider + console)
    previewEl.style.height = (consoleOnly ? 200 : 400) + (tsBanner ? (tsBanner.indexOf('ts-banner bad') !== -1 ? 40 + 20 * Math.min(6, (opts._ts.errors || []).length) : 30) : 0) + 'px';
    onPreviewLoad(previewEl);
    previewEl.srcdoc = jsDoc;

    // ── SQL previews: show colored query + mock result table ──
  } else if (lang === 'sql' && VIEW.lessonId === 'sql') {
    // The SQL lesson runs on a real database, a fresh copy of the practice shop for every run.
    if (!opts.run) {
      const note = opts.edited ? '✏️ Code changed. Press <b>▶ Run</b> to run it again.' : '<b>▶ Run</b> to ask the real practice database.';
      previewEl.style.height = '64px';
      previewEl.srcdoc = pyVizPlaceholderDoc(note);
      return;
    }
    const turn = previewEl.__sqlTurn = (previewEl.__sqlTurn || 0) + 1;
    previewEl.style.height = '76px';
    previewEl.srcdoc = pyVizLoadingDoc({ lang });
    runSqlPreview(code).then(function (result) {
      if (previewEl.__sqlTurn === turn) previewEl.srcdoc = sqlResultDoc(result);
    });
  } else if (lang === 'sql') {
    let sqlResult = buildSQLPreview(code);
    previewEl.srcdoc = sqlResult;

    // ── Vue previews: render Vue-like template with reactivity ──
  } else if (lang === 'vue') {
    let vueDoc = buildVuePreview(code);
    onPreviewLoad(previewEl);
    previewEl.srcdoc = vueDoc;

    // ── Python and Java: real runs, step by step ──
  } else if (lang === 'python' || lang === 'java') {
    const isJava = lang === 'java';
    // Real Python (Pyodide) or Java (WebAssembly) with a step-by-step visualiser. Runs only when the learner
    // presses Run: loading Python for every block on the page would be far too heavy.
    let phMsg = opts.edited ? '✏️ Code changed. Press <b>▶ Run</b> to run it again.' : null;
    if (!opts.run) {
      if (previewEl.tagName !== 'IFRAME') {
        previewEl.innerHTML = phMsg || '<b>▶ Run</b> to run this code as real ' + (isJava ? 'Java' : 'Python') + ' and watch it step by step.';
        return;
      }
      previewEl.style.height = '64px';
      previewEl.srcdoc = pyVizPlaceholderDoc(phMsg);
      return;
    }
    if (previewEl.tagName !== 'IFRAME') {
      let frame = document.createElement('iframe');
      frame.id = previewEl.id;
      frame.className = 'code-preview-iframe';
      frame.setAttribute('sandbox', 'allow-scripts');
      previewEl.replaceWith(frame);
      previewEl = frame;
    }
    // Comment pills like "# input: Dhileep" give values to input() calls.
    let block = codeEl.closest('.live-code-block');
    let inputs = [];
    if (block) block.querySelectorAll('.code-comment-pill').forEach(function (p) {
      let m = p.textContent.match(/^input:\s*(.*)$/i);
      if (m) inputs.push(m[1]);
    });
    let runIt = function () {
      previewEl.style.height = '76px';
      previewEl.srcdoc = pyVizLoadingDoc({ lang });
      (isJava ? runJava(code, inputs.map(function (x) { return x + '\n'; }).join('')) : tracePython(code, inputs, 15000, setupFor(codeEl))).then(function (result) {
        if (!isJava) suggestPythonSetup(codeEl, result.error);
        let nLines = code.replace(/\n$/, '').split('\n').length;
        previewEl.style.height = Math.min(720, 300 + Math.min(nLines, 16) * 20) + 'px';
        previewEl.srcdoc = pyVizDoc(code, result, { lang });
      });
    };
    previewEl.gcRetry = runIt;
    runIt();

    // ── PHP, Go, C#, Ruby, Kotlin, Swift: the real language (js/engine/runners.js), a fresh start for each run ──
  } else if (RUNNERS[lang]) {
    if (!opts.run) {
      previewEl.style.height = '64px';
      previewEl.srcdoc = pyVizPlaceholderDoc(opts.edited ? '✏️ Code changed. Press <b>▶ Run</b> to run it again.' : '<b>▶ Run</b> to run this as real ' + RUNNERS[lang].name + '.');
      return;
    }
    const inputs = [...(codeEl.closest('.live-code-block')?.querySelectorAll('.code-comment-pill') || [])].map(p => p.textContent.replace(/^input:\s*/i, '') + '\n').join('');
    const turn = previewEl.__runTurn = (previewEl.__runTurn || 0) + 1;
    previewEl.style.height = '76px';
    previewEl.srcdoc = pyVizLoadingDoc({ runner: RUNNERS[lang] });
    RUNNERS[lang].run(code, inputs).then(function (result) {
      if (previewEl.__runTurn === turn) previewEl.srcdoc = RUNNERS[lang].doc(result);
    });
  }

  // onload already assigned before src set for each branch above
};

// ==================== DEBOUNCE ====================
// Delays calling updateTutorialPreview until the user stops typing for 350ms.
// Without debounce, every keystroke triggers an iframe reload — janky and slow.
function debounce(fn, delay) {
  let timer;
  return function () {
    let args = arguments;
    clearTimeout(timer); // cancel previous pending call
    timer = setTimeout(function () { fn.apply(null, args); }, delay);
  };
}
// Global reference so the inline oninput= attribute can call it
window.debouncedPreview = debounce(function (id, lang) {
  window.updateTutorialPreview(id, lang);
}, 350);

// ==================== XP SYSTEM ====================
// XP is ONLY awarded for correct quiz answers.
// Scroll-based XP was removed because users were just scrolling to the bottom
// for the XP without actually reading the content.
function awardXP(amount, label) {
  STATE.lessonXp = (STATE.lessonXp || 0) + amount; // accumulate session total
  saveProgress(STATE);

  // Update the HUD counter in the sticky top bar
  let counter = document.querySelector('#lessonXpHud .xp-counter');
  if (counter) {
    counter.textContent = STATE.lessonXp + ' XP';
    counter.classList.add('xp-pop');          // CSS animation defined in style.css
    setTimeout(function () { counter.classList.remove('xp-pop'); }, 500);
  }

  // Show a flying toast notification from the bottom-right
  let toast = document.createElement('div');
  toast.className = 'xp-toast';
  toast.innerHTML = '<span class="xp-toast-icon">⚡</span> +' + amount + ' XP' +
    (label ? ' — ' + label : '');
  document.body.appendChild(toast);
  setTimeout(function () { toast.classList.add('show'); }, 10);   // trigger CSS transition
  setTimeout(function () {
    toast.classList.remove('show');
    setTimeout(function () { toast.remove(); }, 300); // remove after fade-out
  }, 2200);
}

// ==================== CONFETTI ====================
// Fires confetti particles from inside a given element (used on correct quiz answers).
function fireConfetti(el) {
  let colors = ['#5FA8FF', '#35D999', '#F5A623', '#FF6B6B', '#A78BFA'];
  for (var i = 0; i < 16; i++) {
    (function (idx) {
      let p = document.createElement('div');
      p.className = 'confetti-particle';
      p.style.cssText = [
        'left:' + Math.round(Math.random() * 100) + '%',
        'background:' + colors[idx % colors.length],
        'width:' + (6 + Math.floor(Math.random() * 8)) + 'px',
        'height:' + (6 + Math.floor(Math.random() * 8)) + 'px',
        'animation-delay:' + (Math.random() * 0.3).toFixed(2) + 's',
        'animation-duration:' + (0.8 + Math.random() * 0.5).toFixed(2) + 's'
      ].join(';');
      el.appendChild(p);
      setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 1500);
    })(i);
  }
}

// ==================== PROGRESS RING ====================
// Renders an SVG circular progress ring showing % of labs done.
function makeProgressRing(pct) {
  let r = 22;
  let circ = 2 * Math.PI * r; // full circumference
  // stroke-dashoffset trick: start full (all gap), reduce as progress increases
  let offset = circ - (pct / 100) * circ;
  return [
    '<svg width="56" height="56" viewBox="0 0 56 56">',
    '<circle cx="28" cy="28" r="' + r + '" stroke="var(--border)" stroke-width="4" fill="none"/>',
    '<circle cx="28" cy="28" r="' + r + '" stroke="var(--accent)" stroke-width="4" fill="none"',
    ' stroke-dasharray="' + circ.toFixed(1) + '"',
    ' stroke-dashoffset="' + offset.toFixed(1) + '"',
    ' stroke-linecap="round" transform="rotate(-90 28 28)"',
    ' style="transition:stroke-dashoffset 0.6s ease"/>',
    '<text x="28" y="33" text-anchor="middle" fill="var(--text)"',
    ' font-size="10" font-family="var(--mono)">' + pct + '%</text>',
    '</svg>'
  ].join('');
}

// ==================== QUIZ DATA ====================
// Quizzes are keyed by lessonId, then by chapter number (1-based).
// `after` = the chapter NUMBER the quiz should appear at the END of.
// Each chapter ideally has 3 questions. The `after` values must match
// the markdown ## heading numbers exactly (NOT counting intro preamble).
let QUIZ_DATA = {
  java: [
    {
      after: 1, q: "What does this print?\n\n```java\nString a = \"A7\";\nString b = new String(\"A7\");\nSystem.out.println(a == b);\nSystem.out.println(a.equals(b));\n```",
      options: ["true, then true", "true, then false", "false, then true", "It does not compile"],
      answer: 2,
      explanation: "== asks whether it is the same object, equals asks whether it is the same text. Compare text with equals."
    },
    {
      after: 1, q: "What is `(int) 9.99`?",
      options: ["9", "10", "9.99", "It does not compile"],
      answer: 0,
      explanation: "A cast to int cuts the decimals off. It does not round. For rounding use Math.round."
    },
    {
      after: 1, q: "When does Java find the mistake in `int n = \"twelve\";`?",
      options: ["When that line runs", "Before the program starts", "When n is printed", "Never"],
      answer: 1,
      explanation: "The compiler checks all types first. Nothing runs until every promise about types is kept."
    },
    {
      after: 2, q: "What does this print?\n\n```java\nint kg = 3;\nif (kg <= 25) {\n    System.out.println(\"large\");\n} else if (kg <= 5) {\n    System.out.println(\"small\");\n}\n```",
      options: ["small", "large and small", "nothing", "large"],
      answer: 3,
      explanation: "The first question that fits wins. 3 <= 25 is true, so the second question is never asked. Put the narrow case first."
    },
    {
      after: 2, q: "Which part of `for (int i = 0; i < 5; i++)` runs after every lap?",
      options: ["int i = 0", "i++", "i < 5", "All three"],
      answer: 1,
      explanation: "The start runs once, the question before each lap, and the step after each lap."
    },
    {
      after: 2, q: "Why is `n > 0 && 100 / n > 5` safe when n is 0?",
      options: ["Java stops at the first false", "100 / 0 is 0 in Java", "&& asks the right side first", "It is not safe"],
      answer: 0,
      explanation: "With && Java stops as soon as the answer is clear. n > 0 is false, so 100 / n is never worked out."
    },
    {
      after: 3, q: "What happens?\n\n```java\nint[] a = {1, 2, 3};\nint[] b = a;\nb[0] = 99;\nSystem.out.println(a[0]);\n```",
      options: ["It prints 1", "It prints 0", "It prints 99", "It crashes"],
      answer: 2,
      explanation: "b = a does not copy the array. Both names point to the same one. Use Arrays.copyOf for a real copy."
    },
    {
      after: 3, q: "The key \"glue\" is not in the map. What does `stock.getOrDefault(\"glue\", 0)` give?",
      options: ["null", "It crashes", "\"glue\"", "0"],
      answer: 3,
      explanation: "getOrDefault gives the second value when the key is missing. A plain get would give null."
    },
    {
      after: 3, q: "You ask \"have I seen this name before?\" a million times. What do you use?",
      options: ["ArrayList", "HashSet", "An array", "String"],
      answer: 1,
      explanation: "A HashSet finds a value in one step. A list has to look at every item."
    },
    {
      after: 4, q: "What is the difference between `map` and `filter`?",
      options: ["map changes each item, filter keeps or drops it", "map keeps or drops, filter changes", "There is no difference", "filter sorts the items"],
      answer: 0,
      explanation: "filter asks a yes or no question. map turns every item into something else, so the number of items stays the same."
    },
    {
      after: 4, q: "What does `list.stream().filter(x -> x > 1);` print or return on its own?",
      options: ["A new list", "The filtered items are printed", "Nothing happens without an end operation", "It changes the list"],
      answer: 2,
      explanation: "A stream is lazy. It starts to work only when an end operation such as toList(), count() or forEach asks for a result."
    },
    {
      after: 4, q: "A search may find nothing. Which way is safe?",
      options: ["result.get()", "result.orElse(0)", "result == null", "(int) result"],
      answer: 1,
      explanation: "An Optional may be empty. orElse gives your fallback, while get() crashes on an empty box."
    },
    {"after":5,"q":"Why does the recursive call use i + 1?","options":["It moves closer to the base case","It shares one index across calls","It sorts the array"],"answer":0,"explanation":"One fewer parcel remains on each call. Returning at the array length prevents an invalid read."},
    {"after":6,"q":"What must be true for this binary search?","options":["All prices differ","Prices are sorted ascending","Length is even"],"answer":1,"explanation":"Discarding half the range depends on sorted order. Duplicates are allowed."},
    {"after":7,"q":"What does this print?\n\n```java\nstatic int f(int... n) { return n.length; }\nSystem.out.println(f());\n```","options":["It does not compile","null","0","1"],"answer":2,"explanation":"With no values, a varargs input is an empty array, not null."},
    {"after":7,"q":"What does this print?\n\n```java\nIntUnaryOperator a = p -> p - 20;\nIntUnaryOperator b = p -> p * 2;\nSystem.out.println(a.andThen(b).applyAsInt(100));\n```","options":["160","180","80","200"],"answer":0,"explanation":"andThen runs a first: 100 - 20 is 80, and then 80 * 2 is 160. With compose it would be 180."},
    {"after":7,"q":"Why does this not compile?\n\n```java\nint rate = 3;\nIntUnaryOperator p = kg -> kg * rate;\nrate = 5;\n```","options":["A lambda cannot use numbers","rate gets a second value","p needs a return","rate must be static"],"answer":1,"explanation":"A lambda copies the local variable, so the variable must keep its first value."},
    {"after":8,"q":"What does this print?\n\n```java\nclass Drawer { int cash = 100; }\nDrawer a = new Drawer();\nDrawer b = a;\nb.cash = 5;\nSystem.out.println(a.cash);\n```","options":["100","0","It does not compile","5"],"answer":3,"explanation":"There is only one new, so there is one drawer with two names."},
    {"after":8,"q":"A class has equals but no hashCode. What goes wrong?","options":["It does not compile","println stops working","A HashSet may not find an equal object","== returns true"],"answer":2,"explanation":"HashSet looks in the place that hashCode names. Two equal objects with different hash codes are searched for in different places."},
    {"after":8,"q":"A Ticket variable holds a StudentTicket. Both classes have price(). Which one runs?","options":["The one in StudentTicket","The one in Ticket","Both","It does not compile"],"answer":0,"explanation":"The object decides, not the type of the variable. This is polymorphism."},
    {"after":9,"q":"What does this print?\n\n```java\nObject o = null;\nSystem.out.println(o instanceof String);\n```","options":["It crashes","false","true","null"],"answer":1,"explanation":"null is never an instance of anything, so the question is safe."},
    {"after":9,"q":"A method only reads numbers from a list. Which input accepts both a List<Integer> and a List<Double>?","options":["List<Number>","List<Object>","List<? super Number>","List<? extends Number>"],"answer":3,"explanation":"A List<Integer> is not a List<Number>. With ? extends Number, the list may hold any kind of Number, and you can read from it."},
    {"after":9,"q":"Why leave out default in a switch over a sealed type?","options":["The compiler can then point at a missing case","It is faster","default is not allowed","It saves memory"],"answer":0,"explanation":"The compiler knows all the kinds. A default would hide a new one that you forgot to handle."},
    {"after":10,"q":"What does this print?\n\n```java\ntry {\n    System.out.print(\"A\");\n    Integer.parseInt(\"4x\");\n    System.out.print(\"B\");\n} catch (NumberFormatException e) {\n    System.out.print(\"C\");\n} finally {\n    System.out.print(\"D\");\n}\n```","options":["ABCD","ACD","AC","AD"],"answer":1,"explanation":"parseInt fails, so B is skipped. The catch prints C, and finally always runs."},
    {"after":10,"q":"Where do you start reading a long stack trace?","options":["At the first line","At the last \"Caused by\"","In the middle","At the line with the longest name"],"answer":1,"explanation":"The last \"Caused by\" is the real problem. From there, look for the first line with your own file name."},
    {"after":10,"q":"Which problem is worth trying again automatically?","options":["The text \"4x\" is not a number","The weight is negative","The network did not answer","A name is null"],"answer":2,"explanation":"Only a problem that can fix itself is worth another try. A wrong input is still wrong the fifth time."},
    {"after":11,"q":"The file already has ten lines. What does Files.writeString(p, \"hi\") do?","options":["Adds hi at the end","Throws an error","Adds hi at the start","Replaces everything with hi"],"answer":3,"explanation":"writeString replaces the file. To add to the end, hand in StandardOpenOption.APPEND."},
    {"after":11,"q":"What is \"a.b\".split(\".\").length?","options":["0","2","1","3"],"answer":0,"explanation":"In a regular expression the dot means any character, so everything is a border and only empty pieces are left. Write split(\"\\\\.\")."},
    {"after":11,"q":"You need to count the ERROR lines in a 5 GB log. What fits?","options":["Files.readString","Files.readAllLines","Files.lines inside try ( ... )","new Scanner(args[0])"],"answer":2,"explanation":"Files.lines reads line by line, so the file does not have to fit into memory. The try closes it."},
    {"after":12,"q":"What protects a query against SQL injection?","options":["Removing quotes by hand","A PreparedStatement with ? and setString","A longer password","An index"],"answer":1,"explanation":"The database receives the SQL and the value separately, so the value can never become a command."},
    {"after":12,"q":"UPDATE ... WHERE id = 7 AND version = 1 changes 0 rows. What is the likely reason?","options":["Someone saved the row before you","The database is full","The table has no index","The connection is too slow"],"answer":0,"explanation":"The version has moved on, so somebody was faster. Read the row again and decide."},
    {"after":12,"q":"You load 100 customers and then ask each one for its parcels. How many queries run?","options":["1","2","100","101"],"answer":3,"explanation":"One query for the list and one for each customer. This is the N+1 problem. One query with a join fixes it."},
    {"after":13,"q":"The rule says \"free from 500 rupees\". Which three values test it best?","options":["0, 100, 1000","499, 500, 501","500, 500, 500","1, 2, 3"],"answer":1,"explanation":"Bugs live at the edges, so test the limit, one below and one above."},
    {"after":13,"q":"All lines of a method ran during the tests. What does this prove?","options":["The method is correct","The tests are good","Only that the lines ran","That there are no edge cases"],"answer":2,"explanation":"Coverage shows what was not tested. It does not say whether the answers were checked."},
    {"after":13,"q":"Why does assertThrows take a lambda?","options":["Because it must run the code itself and catch the error","Because lambdas are faster","To skip the test","To hide the message"],"answer":0,"explanation":"If you called the method directly, the exception would fly past before assertThrows could look at it."},
    {"after":14,"q":"A request is well formed, but there is not enough stock. Which status code fits?","options":["400","409","404","500"],"answer":1,"explanation":"The request makes sense, it just does not fit the current state. That is a conflict, 409."},
    {"after":14,"q":"Every address of a new Spring Boot app gives 404. What do you check first?","options":["The port","The Java version","Whether the controller lies below the package of the main class","The database"],"answer":2,"explanation":"Spring searches for classes only in the package of the main class and below."},
    {"after":14,"q":"The rules @NotBlank and @Min are on the record, but wrong data still gets in. What is missing?","options":["@Valid in front of the parameter","@Service on the record","A constructor","@Autowired"],"answer":0,"explanation":"The rules are only checked when the controller asks for it with @Valid."},
    {"after":15,"q":"Why does count++ go wrong with two threads?","options":["Integers are too small","Java forbids it","++ is slow","It is three steps: read, add, write"],"answer":3,"explanation":"Both threads can read the same old value, and then one of the two additions is lost."},
    {"after":15,"q":"A loop calls submit(job).get() for ten jobs that each take a second. How long does it take?","options":["About 10 seconds","About 1 second","It never ends","About 5 seconds"],"answer":0,"explanation":"get() waits right after each job, so nothing runs together. Hand in all jobs first, then collect the results."},
    {"after":15,"q":"What are virtual threads good for?","options":["Calculating faster","Many tasks that mostly wait","Replacing the database","Avoiding every race condition"],"answer":1,"explanation":"They cost almost nothing while they wait. The processor does not get more cores."},
    {"after":16,"q":"Only the server has news, such as a progress bar. What is the simplest fit?","options":["WebSocket","Polling every 10 ms","Server-sent events","E-mail"],"answer":2,"explanation":"SSE goes from server to client over normal HTTP and reconnects by itself."},
    {"after":16,"q":"You have confirmed up to 3. Messages 5 and 6 arrive. What may you confirm?","options":["3","5","6","4"],"answer":0,"explanation":"Number 4 is missing, and a confirmation promises that everything before it is there."},
    {"after":17,"q":"A logged-in user opens the receipt of somebody else. Which code fits?","options":["401","200","403","500"],"answer":2,"explanation":"We know who it is, but they may not see it. 401 would mean: please log in."},
    {"after":17,"q":"What can anyone do with a JWT they have seen?","options":["Change the name inside","Read what is inside","Nothing at all","Find out the secret"],"answer":1,"explanation":"The content is only encoded, not encrypted. The signature prevents changes, not reading."},
    {"after":17,"q":"Which one is right for storing passwords?","options":["SHA-256","Base64","MD5","BCrypt"],"answer":3,"explanation":"BCrypt is slow on purpose and adds a salt. The others are fast or can be reversed."},
    {"after":18,"q":"Why is pom.xml copied before the source code in the Dockerfile?","options":["So the layer with the libraries can be reused","Because Maven demands it","To hide the code","To make the image public"],"answer":0,"explanation":"Code changes often, libraries rarely. From the first changed layer on, everything is built again."},
    {"after":18,"q":"SERVER_PORT=80 is set, and application.properties says 8080. Which port is used?","options":["8080","It does not start","80","Both"],"answer":2,"explanation":"The environment wins over the file, so the same JAR can run anywhere."},
    {"after":18,"q":"Inside a container, what does localhost mean?","options":["Your PC","The database","The Docker server","The container itself"],"answer":3,"explanation":"Every container has its own localhost. Reach the others by their service names, such as db."},
    {"after":19,"q":"What does fetch do when the server answers 500?","options":["It throws an error","It succeeds, and res.ok is false","It tries again","It returns null"],"answer":1,"explanation":"fetch fails only when there is no answer at all. Always check res.ok."},
    {"after":19,"q":"Where do you repair a CORS problem?","options":["In the frontend code","In the database","In the browser settings of each visitor","On the server"],"answer":3,"explanation":"The server says which other origins may read its answers."},
    {"after":19,"q":"Answers to an old search arrive after the new one. What helps?","options":["Number the questions and show only the latest","Ask twice","A longer waiting time","A bigger server"],"answer":0,"explanation":"An answer with an old number is thrown away, so it cannot replace the current one."},
    {"after":20,"q":"The value was written at second 10 and lives for 5 seconds. Is it still valid at second 15?","options":["Yes","No","Only on the first read","Only in Redis"],"answer":1,"explanation":"It is valid from 10 up to, but not including, 15."},
    {"after":20,"q":"@Cacheable has no effect. The method is called from another method in the same class. Why?","options":["The method is too fast","The cache is full","The call goes past Spring's proxy","It needs @Async too"],"answer":2,"explanation":"Spring puts a guard in front of the object. A call from inside never meets it."},
    {"after":20,"q":"Which answer is worth another try?","options":["400","404","401","503"],"answer":3,"explanation":"503 means the server cannot answer right now. The others stay wrong until you change the request."},
    {"after":21,"q":"New rows arrive while somebody reads page after page. What avoids double rows?","options":["A cursor: rows after the last id","Bigger pages","Sorting by name","A page number"],"answer":0,"explanation":"A cursor points at a row, not at a position, so new rows cannot move it."},
    {"after":21,"q":"Which change breaks existing callers?","options":["A new field in the answer","A new optional field in the request","Renaming a field","A new address"],"answer":2,"explanation":"Their programs still look for the old name."},
    {"after":21,"q":"The same idempotency key arrives with a different amount. What do you answer?","options":["201, book again","409","200 with the old answer","Nothing"],"answer":1,"explanation":"The same key must mean the same operation. Here somebody made a mistake, so say so."},
    {"after":22,"q":"The database is gone for a minute. Which probe should fail?","options":["Liveness","Both","None","Readiness"],"answer":3,"explanation":"No new visitors for the moment, but a restart would not bring the database back."},
    {"after":22,"q":"Nine requests take 10 ms and one takes 1000 ms. What does the average of about 109 ms tell you?","options":["Nothing that any visitor experienced","Most people waited 109 ms","The server is broken","The p95 is 109 ms"],"answer":0,"explanation":"Nobody waited 109 ms. Percentiles show the fast many and the slow few."},
    {"after":22,"q":"Which tag is dangerous for a metric?","options":["status","city","customer id","method"],"answer":2,"explanation":"Every new value makes a new time series. A million customers mean a million series."},
    {"after":23,"q":"\"2.10.0\".compareTo(\"2.9.0\") is negative. Why?","options":["2.10.0 is older","Text is compared character by character","A bug in Java","The dots are ignored"],"answer":1,"explanation":"The character 1 comes before 9. Compare the parts as numbers."},
    {"after":23,"q":"What does ./mvnw give a team?","options":["Faster code","A new JDK","Automatic tests","The same Maven version for everybody"],"answer":3,"explanation":"The wrapper downloads exactly the version that the project names."},
    {"after":23,"q":"Two modules both need only core. How can they be built?","options":["At the same time, after core","Only one after the other","Before core","Not at all"],"answer":0,"explanation":"They do not need each other, so nothing forces an order between them."},
  ],
  go: [
    {"after":1,"q":"What does the compiler say when a variable is never used?","options":["Nothing", "A warning, and the program starts", "It becomes 0", "An error, and the program doesn't start"],"answer":3,"explanation":"Go refuses leftovers: unused variables and unused imports are errors."},
    {"after":2,"q":"for x := range []int{7, 8, 9} prints x. What comes out?","options":["0 1 2", "7 8 9", "1 2 3", "Nothing"],"answer":0,"explanation":"With one name you get the index. Write for _, x := range list for the values."},
    {"after":3,"q":"Which check finds ErrBusy inside of fmt.Errorf(\"call 3: %w\", ErrBusy)?","options":["err == ErrBusy", "errors.Is(err, ErrBusy)", "err.Error() == \"busy\"", "err != nil"],"answer":1,"explanation":"errors.Is looks through all wrappings. == compares only the outer one."},
    {"after":4,"q":"How does a type tell Go that it fits an interface?","options":["With the word implements", "With a comment", "It has the methods, that is all", "It must embed the interface"],"answer":2,"explanation":"No declaration is needed. The compiler compares the methods."},
    {"after":5,"q":"A list is sorted and has 1,000,000 values. How many looks does binary search need?","options":["1,000,000", "About 1,000", "500,000", "About 20"],"answer":3,"explanation":"Each look throws away one half: 2 to the power of 20 is about a million."},
    {"after":6,"q":"Your tests are green. What tells you that they find something?","options":["You break the code and they turn red", "They are fast", "There are many of them", "Coverage is 100%"],"answer":0,"explanation":"Coverage says that a line ran, not that somebody looked at the result."},
    {"after":7,"q":"Why does a function take io.Reader and not a file name?","options":["It is faster", "Then it reads files, uploads and texts in a test", "A file name could be wrong", "JSON needs it"],"answer":1,"explanation":"The function only needs something to read from. Where it comes from is the business of the caller."},
    {"after":8,"q":"make(chan int) has no buffer. When does ch <- 5 go on?","options":["At once", "After one second", "As soon as somebody takes the 5", "When the channel is closed"],"answer":2,"explanation":"Giver and taker meet at the same moment. A buffer would let the giver go on earlier."},
    {"after":9,"q":"The first line of a crash says price.go:12, below it stands cart.go:31. What is cart.go:31?","options":["The second bug", "The place of the test", "The next line that runs", "The place that called price"],"answer":3,"explanation":"The list goes from the crash down to main. A wrong value often comes from a caller."},
    {"after":10,"q":"You call fmt.Fprint(w, ...) and then w.WriteHeader(201). Which status arrives?","options":["200", "201", "500", "None"],"answer":0,"explanation":"The first byte of the body sends the head with status 200. After that it is too late."},
    {"after":11,"q":"Why is there the same message for an unknown name and a wrong password?","options":["It is less work", "Nobody should learn which names exist", "The database wants it", "It looks nicer"],"answer":1,"explanation":"With two messages an attacker can collect the names of your users."},
    {"after":12,"q":"What do you do first with a task that looks too big?","options":["Look for a framework", "Write main from top to bottom", "Solve one small example by hand", "Set up Docker"],"answer":2,"explanation":"If you can do it by hand, you can write it down as steps."},
  ],
  rust: [
    {"after":1, "q":"let a = String::from(\"saw\"); let b = a; What is a now?", "options":["A second saw", "Empty text", "Gone: the text belongs to b", "A borrow of b"], "answer":2, "explanation":"A String has one owner. Take &a to look, or a.clone() for a second one."},
    {"after":2, "q":"list is empty. What does 0..list.len() - 1 do?", "options":["It stops the program: a usize can't go below 0", "Nothing, the range is empty", "It runs once", "It counts down"], "answer":0, "explanation":"Go through the list itself, or ask is_empty() first."},
    {"after":3, "q":"What is allowed at the same time?", "options":["Two &mut", "One &mut and one &", "Anything, if you write clone()", "Many &, or one single &mut"], "answer":3, "explanation":"Many may look, or one may change. A borrow ends at its last use."},
    {"after":4, "q":"Why is an enum better here than four fields and two bool?", "options":["It is shorter", "States that make no sense can't even be written down", "It needs no match", "It is faster to compile"], "answer":1, "explanation":"And when a new case comes, each match without _ tells you where to think."},
    {"after":5, "q":"list.contains(x) stands in a loop over 100,000 elements. What helps?", "options":["cargo run --release", "A second loop", "A HashSet", "clone()"], "answer":2, "explanation":"A set answers in one step. The release version is quicker, but still O(n²)."},
    {"after":6, "q":"What does the ? do behind a call?", "options":["Ok gives the value, Err leaves the function with the error", "It ignores the error", "It tries again", "It stops the program"], "answer":0, "explanation":"So the function itself must return a Result, or an Option for None."},
    {"after":7, "q":"What does \"Café\".len() say?", "options":["4", "5, because é takes two bytes", "It doesn't compile", "8"], "answer":1, "explanation":"len() counts bytes. chars().count() counts the signs."},
    {"after":8, "q":"list.iter().map(|x| println!(\"{x}\")); prints nothing. Why?", "options":["println! doesn't work in closures", "The list was moved", "A mut is missing", "Iterators do nothing until somebody asks for the values"], "answer":3, "explanation":"Take a for loop when you want to do something with each element."},
    {"after":9, "q":"for m in rx waits for ever, although all threads are done. What was forgotten?", "options":["A Mutex", "To drop the first tx in main", "A second channel", "join"], "answer":1, "explanation":"The loop ends when all senders are gone, and main still holds one."},
    {"after":10, "q":"A panic says main.rs:12, index out of bounds. Where is the mistake?", "options":["Always in line 12", "In the standard library", "Line 12 noticed it, but the wrong number may come from elsewhere", "In Cargo.toml"], "answer":2, "explanation":"Ask who called with this value. RUST_BACKTRACE=1 shows the way."},
    {"after":11, "q":"A request says amount=70000, and the code writes n as u16. What happens?", "options":["The amount quietly becomes 4464", "A panic", "An error 400", "The compiler refuses it"], "answer":0, "explanation":"as cuts without a word. u16::try_from asks first."},
    {"after":12, "q":"You start with an empty file in Rust. What do you decide early?", "options":["The names of the tests", "How many threads", "Which crates", "The types, and who owns the data"], "answer":3, "explanation":"When the ownership is clear, most fights with the compiler never happen."}
  ],
  swift: [
    {"after":1, "q":"var a = [1, 2]; var b = a; b.append(3). What is a.count?", "options":["3", "2", "1", "An error"], "answer":1, "explanation":"b is a copy. Arrays, dictionaries, texts and structs are values."},
    {"after":2, "q":"count is 0. What does for i in 1...count do?", "options":["It runs once", "Nothing", "It runs without an end", "It crashes"], "answer":3, "explanation":"A range must not end before it starts. 0..<count is empty for 0."},
    {"after":3, "q":"What is a good answer to the compiler's 'value of optional type must be unwrapped'?", "options":["guard let or ??, with a decision what happens for nil", "A ! behind it", "Make everything optional", "try?"], "answer":0, "explanation":"The compiler asks what should happen without a value. The ! answers: crash."},
    {"after":4, "q":"Two objects of classes hold each other. What happens?", "options":["The program doesn't compile", "Swift finds it and frees both", "Both stay in memory for ever", "The first one is freed"], "answer":2, "explanation":"Each count stays at 1. Make one of the two references weak."},
    {"after":5, "q":"You call list.contains(x) in a loop over 100,000 elements. How do you make it fast?", "options":["Sort the list in each round", "Ask a Set instead", "Take a while loop", "Use first(where:)"], "answer":1, "explanation":"A Set answers in one step, the list looks at up to 100,000 elements."},
    {"after":6, "q":"What does try? do when the function throws an error?", "options":["It gives nil, and the reason is lost", "It tries again", "It crashes", "It prints the error"], "answer":0, "explanation":"That is fine only if you really don't need the reason."},
    {"after":7, "q":"Why is there no text[3] in Swift?", "options":["It was forgotten", "Texts can't be changed", "It is only slower to write", "Letters have different sizes, so finding a place means counting from the front"], "answer":3, "explanation":"Take prefix, suffix, first, or make an Array of the text."},
    {"after":8, "q":"An actor checks free > 0, then awaits, then writes free -= 1. What can happen?", "options":["Nothing, an actor is safe", "A compiler error", "Somebody else gets in during the await, and a seat is sold twice", "The await is skipped"], "answer":2, "explanation":"Change the state before you wait, or check again afterwards."},
    {"after":9, "q":"A test is green ten times and red once. What do you look at first in Swift?", "options":["The order of a Dictionary or Set", "The version of the compiler", "The colour of the editor", "The number of tests"], "answer":0, "explanation":"Their order is new at each start. Sort before you compare."},
    {"after":10, "q":"Somebody types quickly, and the results of an old search appear. What was forgotten?", "options":["A longer pause", "To ask after the await whether this task still counts", "A second search field", "A Set"], "answer":1, "explanation":"Cancel the old task, and look at Task.isCancelled after each await."},
    {"after":11, "q":"A handler has Int(id)! with a value from the path. What does /films/abc do?", "options":["404", "500 for this guest", "Nothing", "It ends the server for all guests"], "answer":3, "explanation":"A crash is no error that can be caught. Use guard let and answer with 404."},
    {"after":12, "q":"You start a program with an empty file. What do you write first?", "options":["All structs", "The error handling", "Two or three examples with input and result", "The settings"], "answer":2, "explanation":"If you can't write an example by hand, you don't know the task yet."}
  ],
  kotlin: [
    {"after":1, "q":"val list = mutableListOf(1). What is allowed?", "options":["list = mutableListOf(2)", "list.add(2)", "Both", "Neither"], "answer":1, "explanation":"val locks the name. What is in the list may still change."},
    {"after":2, "q":"Which numbers does 0..<3 go through?", "options":["0, 1, 2", "0, 1, 2, 3", "1, 2, 3", "1, 2"], "answer":0, "explanation":"The sign < keeps the end out. 0..3 has the 3 in it."},
    {"after":3, "q":"name is a String?. What does name?.length ?: 0 give for null?", "options":["null", "A crash", "An error of the compiler", "0"], "answer":3, "explanation":"?. gives null, and ?: puts the 0 in its place."},
    {"after":4, "q":"Why is there no else in a when over a sealed type?", "options":["It would be slower", "else is not allowed there", "The compiler then tells you when a new kind is missing", "It is only shorter"], "answer":2, "explanation":"With an else, a new kind would silently get the old answer."},
    {"after":5, "q":"You need the smallest element again and again, while new ones come in. What do you take?", "options":["A list that you sort each time", "A heap (PriorityQueue)", "A set", "A map"], "answer":1, "explanation":"A heap gives the smallest one in a few steps, without sorting everything."},
    {"after":6, "q":"What is wrong with catch (e: Exception) { 0 }?", "options":["It hides every bug as a 0", "It is too slow", "It doesn't compile", "Nothing"], "answer":0, "explanation":"Catch only the error that you expect. All others should be seen."},
    {"after":7, "q":"A form has three wrong fields. What does a good server answer?", "options":["The first mistake", "\"Something is wrong\"", "An exception", "All three mistakes at once"], "answer":3, "explanation":"Nobody likes to send a form again and again to learn about the mistakes one by one."},
    {"after":8, "q":"for (x in list) async { load(x) }.await(). Why is it slow?", "options":["async is always slow", "The list is too long", "Each one waits before the next one starts", "await is missing"], "answer":2, "explanation":"First start all, then wait for all: list.map { async { load(it) } }.awaitAll()."},
    {"after":9, "q":"What comes first when you got a bug report?", "options":["Change the line that looks strange", "See the bug yourself with a certain input", "Write the function again", "Update all libraries"], "answer":1, "explanation":"Without an input that shows the bug each time, you can't know whether your fix helped."},
    {"after":10, "q":"state.value.items.add(x) changes the list, but the screen stays old. Why?", "options":["The StateFlow still holds the same object", "The list is full", "collect is missing a delay", "The phone is slow"], "answer":0, "explanation":"Make a new state: update { it.copy(items = it.items + x) }."},
    {"after":11, "q":"Who is logged in may not see this page. Which status fits?", "options":["200", "401", "500", "403"], "answer":3, "explanation":"401 asks who you are. 403 says: I know you, but you may not."},
    {"after":12, "q":"You start a program with an empty file. What do you write first?", "options":["All classes", "The error handling", "Two or three examples with input and result", "The settings"], "answer":2, "explanation":"If you can't write an example by hand, you don't know the task yet."}
  ],
  ruby: [
    {"after":1, "q":"What does Integer(\"2 beds\", exception: false) give?", "options":["2", "0", "nil", "An error that ends the program"], "answer":2, "explanation":"Integer accepts only a whole number. to_i would take the 2 and stay silent."},
    {"after":2, "q":"What is (0...5).include?(5)?", "options":["false", "true", "nil", "An error"], "answer":0, "explanation":"Three dots leave out the end. Two dots keep it."},
    {"after":3, "q":"Which value counts as no in an if?", "options":["0", "The empty text", "The empty list", "nil"], "answer":3, "explanation":"Only nil and false count as no. Ask empty? or zero? for the others."},
    {"after":4, "q":"A class has attr_reader :guests, and guests is a list. What can others do with it?", "options":["Only read it", "Add and delete guests", "Nothing", "Only sort a copy"], "answer":1, "explanation":"attr_reader gives the list itself. Return @guests.dup if others may only look."},
    {"after":5, "q":"You ask 100,000 times whether a name is in a list. What makes it fast?", "options":["Sorting the list each time", "A while loop", "A Set made from the list", "A longer list"], "answer":2, "explanation":"A Set finds the name at once, a list looks at every entry."},
    {"after":6, "q":"list has no equal values. What does list.uniq! return?", "options":["nil", "The list", "true", "An empty list"], "answer":0, "explanation":"The methods with a bang return nil when there was nothing to change."},
    {"after":7, "q":"Which expression checks that the whole text is only digits?", "options":["/\\d+/", "/^\\d+$/", "/[0-9]/", "/\\A\\d+\\z/"], "answer":3, "explanation":"^ and $ mean a line. A second line with anything in it would slip through."},
    {"after":8, "q":"A class has prepend Loud and include Polite, and all three have a method sign. Who answers first?", "options":["Polite", "Loud", "The class", "Nobody, that is an error"], "answer":1, "explanation":"prepend puts the module in front of the class, include behind it."},
    {"after":9, "q":"How do you test a discount that exists only on Mondays?", "options":["Run the tests on Mondays", "Change the clock of the computer", "Hand in the date, and use a fixed one in the test", "Leave it without a test"], "answer":2, "explanation":"What comes from outside is handed in. Then a test can choose it."},
    {"after":10, "q":"In Sinatra, a route counts visitors with @count. What do three visitors see?", "options":["1, 1, 1", "1, 2, 3", "0, 1, 2", "3, 3, 3"], "answer":0, "explanation":"For each request Sinatra makes a new object, so @count is new each time."},
    {"after":11, "q":"Where does the text of a visitor belong in an SQL command?", "options":["Between quotes with #{ }", "In a comment", "Behind h( )", "In the list of values, with a ? in the command"], "answer":3, "explanation":"With ? the value travels separately and can never become a part of the command."},
    {"after":12, "q":"You rewrote an old method. How do you see that it still does the same?", "options":["Read it twice", "Run both with the same cases and compare", "Ask a friend", "It is shorter, so it is right"], "answer":1, "explanation":"Let the old and the new version run against each other before you delete the old one."}
  ],
  csharp: [
    {"after":1, "q":"What does 7 / 2 give in C#?", "options":["3.5", "3", "4", "An error"], "answer":1, "explanation":"Both are whole numbers, so the result is one, too. Write 7 / 2.0 for 3.5."},
    {"after":2, "q":"d is a Dictionary<string, int> without the key \"Goa\". What does d[\"Goa\"] do?", "options":["It gives 0", "It gives null", "It throws a KeyNotFoundException", "It adds the key"], "answer":2, "explanation":"TryGetValue or GetValueOrDefault ask without a crash."},
    {"after":3, "q":"What does name?.Length ?? 0 give when name is null?", "options":["0", "null", "A NullReferenceException", "It doesn't compile"], "answer":0, "explanation":"?. gives null instead of a crash, and ?? puts 0 in the place of null."},
    {"after":4, "q":"a and b are records with the same values. What is a == b?", "options":["false, they are two objects", "An error", "It depends on the constructor", "true, records compare their content"], "answer":3, "explanation":"Classes compare whether it is the same object, records compare the values."},
    {"after":5, "q":"You check for each of 100,000 tickets whether it stands in a second list. What makes it fast?", "options":["A for loop in place of foreach", "A HashSet made from the second list", "Sorting the first list", "An array in place of the list"], "answer":1, "explanation":"The set answers each question in about one step. The list looks at up to 100,000 values."},
    {"after":6, "q":"var q = names.Where(n => n.Length > 3); When does the filter run?", "options":["At once", "When the method ends", "Never, without a loop", "Each time somebody uses q"], "answer":3, "explanation":"A query is a plan. ToList writes down the result of one run."},
    {"after":7, "q":"What does the serializer do when the JSON has no value for a string property?", "options":["It throws a JsonException", "It writes an empty text", "It leaves null in it, without a word", "It asks for a default"], "answer":2, "explanation":"So check the object after reading, before you use it."},
    {"after":8, "q":"You call SaveAsync() without await, and it fails. Who hears of it?", "options":["Nobody", "The try around the call", "The compiler", "The next await"], "answer":0, "explanation":"The exception stays inside of the task. The compiler warns only that an await is missing."},
    {"after":9, "q":"A test was green from the first moment. What do you do?", "options":["Go on with the next one", "Delete it", "Break the code once and see if it turns red", "Write it again"], "answer":2, "explanation":"A test that can't fail says nothing."},
    {"after":10, "q":"A shopping cart is registered with AddSingleton. What happens?", "options":["Each request gets a new cart", "All visitors share one cart", "It doesn't start", "Each visitor gets a cart"], "answer":1, "explanation":"A singleton exists once in the whole program."},
    {"after":11, "q":"What is wrong with (await db.Trains.ToListAsync()).Where(t => t.Id == 5)?", "options":["The whole table travels into your memory first", "Nothing", "It changes the table", "Where doesn't work on lists"], "answer":0, "explanation":"Put Where in front of ToListAsync. Then the database does the search."},
    {"after":12, "q":"You are stuck for 20 minutes. What helps most?", "options":["Writing everything new", "Changing lines until it works", "A faster computer", "Saying aloud what each line does"], "answer":3, "explanation":"You find the line where it does something else than you thought."},
  ],
  php: [
    {"after":1,"q":"A visitor looks at the source of your page in the browser. What do they see of your PHP code?","options":["All of it","Only the comments","Nothing, only what it has printed","Only the variables"],"answer":2,"explanation":"PHP runs on the server. The browser gets the result."},
    {"after":2,"q":"What does match do when no case fits and there is no default?","options":["It throws an UnhandledMatchError","It returns null","It takes the last case","It returns false"],"answer":0,"explanation":"match never stays silent. switch does."},
    {"after":3,"q":"$b = $a; and $a is an array. Then you change $b. What happens to $a?","options":["It changes, too","It becomes empty","PHP stops with an error","Nothing, $b is a copy"],"answer":3,"explanation":"Arrays are values and get copied. Objects are not."},
    {"after":4,"q":"What does a function with yield give back when you call it?","options":["An array","A generator that waits","The first value","null"],"answer":1,"explanation":"Nothing inside has run yet. The first foreach step starts it."},
    {"after":5,"q":"A sorted list has 1,000,000 entries. How many looks does binary search need at most?","options":["About 1,000","500,000","About 20","1,000,000"],"answer":2,"explanation":"Every look throws away half: 2 to the power of 20 is about a million."},
    {"after":6,"q":"Which text gives null with Paper::tryFrom()?","options":["An empty enum","Every text","The name instead of the object","One that no case has"],"answer":3,"explanation":"tryFrom gives null for unknown values, from throws a ValueError."},
    {"after":7,"q":"Where does declare(strict_types=1) count?","options":["For the calls in this file","In the whole project","Only inside of functions","For the visitor's browser"],"answer":0,"explanation":"So it must stand at the top of every file."},
    {"after":8,"q":"Which of these should you repair instead of catching?","options":["PDOException because of a busy database","TypeError","A timeout of a partner","JsonException for data from outside"],"answer":1,"explanation":"Everything in the Error family is a mistake in the code."},
    {"after":9,"q":"new DateTimeImmutable('2026-01-31') and then +1 month. What comes out?","options":["2026-02-28","2026-02-31","An exception","2026-03-03"],"answer":3,"explanation":"There is no 31 February, so PHP counts on into March."},
    {"after":10,"q":"What must be true so that rollBack() can bring back the old data?","options":["The table has an index","commit() was called","beginTransaction() was called before the changes","The changes are in one PHP function"],"answer":2,"explanation":"Without a transaction every statement is saved at once."},
    {"after":11,"q":"Your class is in cart.php but called Cart. It works on Windows. And on the server?","options":["It works, too","Class not found, Linux distinguishes big and small letters","It works after composer update","Only the tests fail"],"answer":1,"explanation":"PSR-4 wants exactly the same name: Cart.php."},
    {"after":12,"q":"Which status fits: the JSON is fine, but count is -5?","options":["422","400","500","404"],"answer":0,"explanation":"400 means that you could not even read it."},
    {"after":13,"q":"Why is hash('sha256', $password) not good enough for passwords?","options":["It is too short","It can be decrypted","It is so fast that billions can be tried","It needs the internet"],"answer":2,"explanation":"password_hash is slow on purpose and adds a salt."},
    {"after":14,"q":"You have deployed new code, but the queue still runs the old one. What is missing?","options":["composer update","A new database","A reload in the browser","php artisan queue:restart"],"answer":3,"explanation":"A worker loads the classes once and keeps them in memory."},
    {"after":15,"q":"What do you do first when a task looks too big?","options":["Look for a framework","Solve one small example by hand","Write all classes","Start with the special cases"],"answer":1,"explanation":"If you can do it by hand, you can write it down as steps."},
  ],
  python: [
    {
      after: 1, q: "What does the following code print?\n\n```python\na, b = 10, 3\nresult = a // b\nprint(f\"{a} // {b} = {result}\")\n```",
      options: ["10 // 3 = 3", "10 // 3 = 3.33", "10 // 3 = 4", "10 // 3 = 0"],
      answer: 0,
      explanation: "The `//` operator performs floor division — it divides and rounds down to the nearest integer. `10 // 3` is `3` (not `3.33`, which is regular `/` division). The f-string embeds all three variables, so the output is `10 // 3 = 3`."
    },
    {
      after: 2, q: "What is the output of this code?\n\n```python\nx = 15\nif x > 20:\n    print(\"big\")\nelif x > 10:\n    print(\"medium\")\nelse:\n    print(\"small\")\n```",
      options: ["medium", "big", "small", "medium\\nbig"],
      answer: 0,
      explanation: "`x` is 15. The first condition `x > 20` is False. The second condition `x > 10` is True, so `\"medium\"` is printed and the rest of the chain is skipped. Python evaluates `if/elif/else` top to bottom and stops at the first match."
    },
    {
      after: 3, q: "Which of the following best describes the key difference between a `list` and a `set` in Python?",
      options: ["A set stores unique elements with no guaranteed order; a list allows duplicates and preserves insertion order", "A set is faster to index by position than a list", "A list can only hold strings; a set can hold any type", "There is no practical difference — both allow O(1) membership testing"],
      answer: 0,
      explanation: "A `set` is an unordered collection of unique elements — adding a duplicate is silently ignored. A `list` is ordered (preserves insertion order) and allows duplicates. Membership testing (`x in s`) is O(1) for a `set` (hash-based) but O(n) for a `list` (linear scan), which is a key performance difference."
    },
    {
      after: 4, q: "What is the key difference between `[x*2 for x in range(1000)]` and `(x*2 for x in range(1000))`?",
      options: ["The list comprehension builds all 1000 values in memory immediately; the generator expression produces them one at a time on demand", "They are identical — parentheses vs brackets is just syntax sugar", "The generator is always faster for all operations including indexing", "Only the list comprehension supports `if` filters"],
      answer: 0,
      explanation: "Square brackets `[...]` create a list comprehension that evaluates eagerly — all 1000 values are computed and stored in memory at once. Parentheses `(...)` create a generator expression that evaluates lazily — values are produced one at a time only when asked (via `next()` or a loop). Generators use O(1) memory vs O(n) for lists, making them ideal for large or infinite sequences."
    },
    {
      after: 5, q: "What is the primary purpose of using `@functools.wraps(func)` inside a decorator's wrapper function?",
      options: ["It preserves the original function's `__name__` and `__doc__` metadata on the wrapper, so introspection tools and debuggers still see the original function's identity", "It makes the decorator run faster by caching the function result", "It prevents the decorator from being applied more than once", "It is required for the decorator to work with async functions"],
      answer: 0,
      explanation: "Without `@functools.wraps(func)`, the wrapper function replaces the original, so `wrapped_fn.__name__` becomes `'wrapper'` and `wrapped_fn.__doc__` becomes the wrapper's docstring (or None). `@functools.wraps(func)` copies `__name__`, `__doc__`, `__module__`, `__qualname__`, and `__annotations__` from `func` to `wrapper`, keeping the decorated function transparent to introspection, logging, and documentation tools."
    },
    {
      after: 6, q: "What does the `__str__` method control in a Python class?",
      options: ["The human-readable string returned by `str(obj)` and `print(obj)`", "The unique identifier used by dictionaries as a hash key", "The string used to reconstruct the object with `eval()`", "The name of the class attribute that holds the object's state"],
      answer: 0,
      explanation: "`__str__` is called by `str(obj)` and implicitly by `print(obj)` — it should return a human-readable string. `__repr__` (not `__str__`) is the developer-facing representation intended to be unambiguous and, ideally, eval-able. `__hash__` controls dictionary hashing. Implementing `__str__` makes your objects print meaningfully instead of `<ClassName object at 0x...>`."
    },
    {
      after: 7, q: "Which type hint correctly annotates a function that accepts a list of strings and returns either a string or `None`?",
      options: ["`def find(items: list[str]) -> str | None:`", "`def find(items: List) -> Optional:`", "`def find(items: array[str]) -> maybe[str]:`", "`def find(items: str[]) -> str?:`"],
      answer: 0,
      explanation: "In Python 3.10+, `list[str]` is valid as a built-in generic (no import needed). `str | None` is the union syntax (also Python 3.10+); older code uses `Optional[str]` from `typing`. `List` and `Optional` (uppercase, from `typing`) are valid but deprecated in favour of the built-in lowercase forms. The other options use invalid Python syntax borrowed from other languages."
    },
    {
      after: 8, q: "What is the difference between `raise ValueError(\"bad\")` and `raise ValueError(\"bad\") from original_error`?",
      options: ["The `from` form sets the `__cause__` attribute, explicitly chaining the new exception to the original one so both appear in the traceback", "They are identical — `from` is just optional documentation syntax with no runtime effect", "`from` re-raises the original exception instead of the new one", "`from` suppresses the original traceback entirely"],
      answer: 0,
      explanation: "Exception chaining (`raise X from Y`) explicitly sets `X.__cause__ = Y`, signalling that the new exception was *caused by* the original. Python displays both in the traceback with 'The above exception was the direct cause of the following exception'. Without `from`, Python still chains implicitly via `__context__` if a new exception is raised inside an `except` block, but `from` makes the causality explicit and intentional."
    },
    {
      after: 9, q: "Which `pathlib` expression correctly builds the path `./data/output/report.csv` relative to the current working directory?",
      options: ["`Path('data') / 'output' / 'report.csv'`", "`Path('data') + 'output' + 'report.csv'`", "`Path.join('data', 'output', 'report.csv')`", "`Path('data/output').append('report.csv')`"],
      answer: 0,
      explanation: "`pathlib.Path` overloads the `/` operator for path joining — it's readable, cross-platform (uses `\\` on Windows automatically), and returns a new `Path` object. The `+` operator is not defined for Path. `os.path.join()` exists but is not a Path method. `Path.join` is not a real method. The `/` pattern is the idiomatic modern Python way to build paths."
    },
    {
      after: 10, q: "Why should you always use parameterized queries (e.g., `cursor.execute(\"SELECT * FROM users WHERE id=?\", (user_id,))`) instead of string formatting for SQL?",
      options: ["Parameterized queries send user input as data, not as SQL text, so the database never interprets it as code — this is the only reliable defense against SQL injection", "Parameterized queries are faster because the database caches the query plan", "String formatting only works for integers; parameters are needed for strings", "Parameterized queries automatically sanitize special characters by escaping them with backslashes"],
      answer: 0,
      explanation: "SQL injection works by inserting SQL syntax into user input that gets concatenated into a query string. Parameterized queries send the SQL template and user values *separately* — the database engine binds them at execution time, treating the value as a data literal never as SQL. Performance (plan caching) is a secondary benefit, but security is the primary reason. Backslash escaping is not reliable protection; parameterization is."
    },
    {
      after: 11, q: "In Pytest, what is the primary purpose of a `fixture`?",
      options: ["To provide a fixed baseline or setup state (like a database connection or sample data) that tests can request as an argument", "To automatically assert that a function's return value matches a hardcoded snapshot", "To run a test case multiple times with different inputs", "To skip a test if a certain condition is not met"],
      answer: 0,
      explanation: "A Pytest fixture provides a reliable baseline for tests. You define a fixture with `@pytest.fixture` (e.g., returning a mock user or database session), and then any test function that needs it simply declares it as an argument. Pytest automatically injects the fixture's return value. Running tests with different inputs is done by `@pytest.mark.parametrize`."
    },
    {
      after: 12, q: "In a FastAPI application, what is the primary role of a Pydantic model (e.g., `class User(BaseModel):`)?",
      options: ["To define the data shape, automatically parse JSON requests into Python objects, and validate types (returning a 422 error if the data is invalid)", "To directly interact with the database and execute SQL queries", "To define the URL path for an API endpoint", "To handle CORS configuration for cross-origin requests"],
      answer: 0,
      explanation: "Pydantic models declare the expected schema of your data. When used as type hints in FastAPI route functions, FastAPI automatically reads the incoming JSON body, parses it according to the Pydantic model, validates the types, and injects the instantiated object into your route. If the data is invalid, it automatically returns a 422 Unprocessable Entity HTTP error with detailed validation messages. ORMs like SQLAlchemy handle database interactions."
    },
    {
      after: 13, q: "What happens when you call an `async def` function in standard synchronous Python code (e.g., `result = my_async_func()`) without using `await` or `asyncio.run()`?",
      options: ["It returns an unexecuted coroutine object immediately, and the code inside the function does not run", "It blocks the main thread and runs the function synchronously", "It spawns a new background thread to execute the function", "It throws a SyntaxError"],
      answer: 0,
      explanation: "Calling an `async def` function creates and returns a coroutine object; it does not actually execute the body of the function. To execute the coroutine, it must be scheduled on the event loop, typically by using `await my_async_func()` (if you are inside another async function) or `asyncio.run(my_async_func())` (if you are in synchronous code)."
    },
    {
      after: 14, q: "Which of the following is the standard, secure way to handle API keys and database passwords in a Python application?",
      options: ["Load them from environment variables (e.g., using `os.environ` or a `.env` file) so they are injected at runtime and never committed to version control", "Store them in a `config.py` file and add it to version control so all developers have access", "Hardcode them directly into the database connection string if the repository is private", "Encrypt them using a custom cipher and store the ciphertext in the source code"],
      answer: 0,
      explanation: "Secrets like API keys, database passwords, and JWT signing keys should never be committed to source control (even private repos). The industry standard (12-Factor App methodology) is to provide secrets via Environment Variables. Tools like `python-dotenv` allow local development with a `.env` file (which is added to `.gitignore`), while production environments inject the variables securely."
    },
    {
      after: 15, q: "Why is using the standard `logging` module (e.g., `logger.error(\"msg\")`) preferred over using `print()` in a production backend application?",
      options: ["Logging allows you to attach severity levels, timestamps, context metadata, and route output to different destinations (files, log aggregators) without changing the code", "Logging is executed asynchronously and is therefore much faster than `print()`", "Logging automatically prevents sensitive data like passwords from being written to the output", "`print()` only works in Python 2; Python 3 requires the `logging` module"],
      answer: 0,
      explanation: "The Python `logging` module provides severity levels (DEBUG, INFO, WARNING, ERROR, CRITICAL) so you can filter noise in production. It supports formatters (to add timestamps, thread IDs, or format as JSON) and handlers (to send logs to files, stdout, or remote aggregators like Datadog/ELK). `print()` just dumps text to stdout with no context, making production debugging nearly impossible."
    },
    {
      after: 16, q: "When a browser makes a cross-origin request (e.g., frontend on `localhost:3000` fetching from backend on `localhost:8000`), what does it often send before the actual `POST` or `PUT` request?",
      options: ["An HTTP `OPTIONS` request (a \"preflight\" request) to check if the server's CORS headers permit the actual request", "A WebSocket upgrade request to establish a persistent connection", "An HTTP `GET` request to verify the endpoint exists", "A `ping` packet at the TCP layer"],
      answer: 0,
      explanation: "Cross-Origin Resource Sharing (CORS) is a browser security feature. When a frontend makes a complex cross-origin request (like a POST with a JSON body), the browser automatically sends a preflight `OPTIONS` request first. The backend must respond to this with headers like `Access-Control-Allow-Origin` and `Access-Control-Allow-Methods`. If the backend's CORS middleware is missing or misconfigured, the browser blocks the actual request."
    },
  ],
  html: [
    // Chapter 1 — What IS HTML?
    {
      after: 1, q: 'HTML is a ____ language.',
      options: ['Programming', 'Markup', 'Scripting', 'Database'],
      answer: 1,
      explanation: 'HTML is a Markup language — it structures content using tags, not logic. JavaScript handles logic.'
    },
    {
      after: 1, q: 'Which of these is a self-closing (void) element?',
      options: ['<p>', '<div>', '<img>', '<span>'],
      answer: 2,
      explanation: '<img> is void — it cannot have children so never needs a closing tag. <p>, <div>, <span> all need closing tags.'
    },

    // Chapter 2 — Document Structure
    {
      after: 2, q: 'What does <!DOCTYPE html> tell the browser?',
      options: ['The page is XML', 'Requires a plugin', 'Parse as HTML5', 'Page has no CSS'],
      answer: 2,
      explanation: '<!DOCTYPE html> enables HTML5 parsing mode. Without it, browsers enter quirks mode and render differently across browsers.'
    },
    {
      after: 2, q: 'Which meta tag makes websites mobile-friendly?',
      options: ['<meta name="keywords">', '<meta name="viewport" content="width=device-width, initial-scale=1.0">', '<meta http-equiv="refresh">', '<meta name="robots">'],
      answer: 1,
      explanation: 'The viewport meta tag tells mobile browsers to match device width and start at 1x zoom. Without it, sites render at desktop width and look tiny on mobile.'
    },

    // Chapter 3 — Text Elements
    {
      after: 3, q: 'How many <h1> tags should a page have for best SEO?',
      options: ['As many as needed', 'Zero', 'Exactly one', 'One per section'],
      answer: 2,
      explanation: 'One <h1> per page. Search engines use it to identify the page topic. Multiple <h1>s dilute the ranking signal.'
    },
    {
      after: 3, q: 'What is the semantic difference between <strong> and <b>?',
      options: ['None — identical', '<strong> = important content; <b> = visual bold only', '<b> is for screen readers', '<strong> only works in forms'],
      answer: 1,
      explanation: '<strong> carries semantic weight meaning "important". Screen readers may stress it. <b> is purely visual with no implied importance. Prefer <strong> for meaningful emphasis.'
    },

    // Chapter 4 — Links
    {
      after: 4, q: 'What rel attribute should accompany target="_blank" for security?',
      options: ['rel="secure"', 'rel="noopener noreferrer"', 'rel="external"', 'rel="safe"'],
      answer: 1,
      explanation: 'Without rel="noopener noreferrer", the opened page gets window.opener access and can redirect your page. Always pair target="_blank" with this rel attribute.'
    },
    {
      after: 4, q: 'Which semantic element should wrap your main navigation links?',
      options: ['<div id="nav">', '<ul>', '<nav>', '<header>'],
      answer: 2,
      explanation: '<nav> is the HTML5 semantic element for navigation. Screen readers use it as a landmark, and search engines understand its purpose.'
    },

    // Chapter 5 — Images
    {
      after: 5, q: 'What alt value should decorative images have?',
      options: ['alt="decorative"', 'alt="image"', 'alt="" (empty string)', 'No alt attribute'],
      answer: 2,
      explanation: 'alt="" tells screen readers to skip the image entirely — correct for decorative images. Omitting alt causes screen readers to announce the filename (usually gibberish).'
    },

    // Chapter 8 — Semantic HTML
    {
      after: 8, q: 'What is "div soup"?',
      options: ['A CSS layout pattern', 'Overusing <div> where <nav>, <article>, <section> belong', 'A JS rendering technique', 'Organizing CSS files'],
      answer: 1,
      explanation: 'Div soup = using <div> for everything instead of semantic HTML5 elements. Hurts SEO, accessibility, and code readability.'
    }
  ],

  css: [
    // Chapter 1 — How CSS Works
    {
      after: 1, q: 'Where should you write CSS in a real project?',
      options: ['Inline on every element', 'In a <style> tag per page', 'In a separate .css file via <link rel="stylesheet">', 'In JavaScript via element.style'],
      answer: 2,
      explanation: 'External stylesheets separate concerns (HTML = structure, CSS = style), are browser-cached, and can serve multiple pages. Inline styles mix concerns and can\'t be reused.'
    },
    {
      after: 1, q: 'When two rules conflict on the same element, what decides the winner?',
      options: ['Always the first rule', 'Always the last rule', 'Highest specificity; if equal, the later rule wins', 'Rules in HTML files always win'],
      answer: 2,
      explanation: 'The cascade resolves conflicts: (1) Specificity — #id beats .class beats tag; (2) Source order — if equal specificity, later rules override. That\'s the "cascading" in CSS.'
    },

    // Chapter 2 — Selectors
    {
      after: 2, q: 'What does "nav > li" target?',
      options: ['All li inside nav at any depth', 'Only DIRECT child li of nav', 'nav elements containing a li', 'nav elements after li elements'],
      answer: 1,
      explanation: '> is the child combinator — matches only DIRECT children. "nav > li" matches li immediately inside nav. "nav li" (no >) matches li at ANY depth.'
    },
    {
      after: 2, q: 'What does button:not(.secondary) select?',
      options: ['Buttons that ARE .secondary', 'Buttons WITHOUT .secondary class', 'Non-button elements', 'An invalid selector'],
      answer: 1,
      explanation: ':not() is the negation pseudo-class. button:not(.secondary) = all <button> elements that do NOT have class "secondary". Great for styling defaults without overriding variants.'
    },

    // Chapter 3 — Specificity & Box Model
    {
      after: 3, q: 'Which selector has the HIGHEST specificity?',
      options: ['p.card.featured', '#main', 'body p', 'p'],
      answer: 1,
      explanation: '#main = 1-0-0 (100 points). An ID always beats class or tag selectors. p.card.featured = 0-2-1 (21 pts). body p = 0-0-2 (2 pts).'
    },
    {
      after: 3, q: 'With box-sizing: border-box, a div with width:300px padding:20px border:2px renders at what width?',
      options: ['344px', '320px', '300px', '322px'],
      answer: 2,
      explanation: 'border-box makes width the TOTAL rendered width including padding and border. So it\'s always 300px. Without it (content-box default), you\'d get 300+40+4 = 344px.'
    },

    // Chapter 5 — Flexbox
    {
      after: 5, q: 'What property makes a container use Flexbox?',
      options: ['layout: flex', 'display: flex', 'flex-container: true', 'position: flex'],
      answer: 1,
      explanation: 'display: flex on the parent activates Flexbox for its children. The children become flex items that can be aligned and sized with Flexbox properties.'
    },
    {
      after: 5, q: 'What does flex: 1 on a child mean?',
      options: ['Item is 1px wide', 'Item takes 1% of container', 'Item grows equally with other flex:1 siblings', 'Item is first in order'],
      answer: 2,
      explanation: 'flex: 1 = shorthand for flex: 1 1 0. Items with flex:1 share all available space equally. If one has flex:2, it gets twice the space.'
    },

    // Chapter 6 — Grid
    {
      after: 6, q: 'What does repeat(auto-fill, minmax(240px, 1fr)) create?',
      options: ['3 fixed columns', 'A responsive grid that adds columns as space allows, min 240px each', 'Infinite columns', 'A row layout'],
      answer: 1,
      explanation: 'auto-fill fills the container with as many columns as fit. minmax(240px,1fr) means each column is at least 240px but grows equally. This is the most-used responsive grid pattern.'
    }
  ],

  jscore: [
    // Chapter 1 — Variables & Scope
    {
      after: 1, q: 'Which keyword creates a block-scoped variable that CANNOT be reassigned?',
      options: ['var', 'let', 'const', 'static'],
      answer: 2,
      explanation: 'const creates a block-scoped constant — reassignment throws TypeError. Note: objects/arrays declared with const can still have their contents mutated. let is block-scoped but reassignable. let is legacy function-scoped.'
    },
    {
      after: 1, q: 'What is "block scope"?',
      options: ['Variables only exist in the file', 'Variables only exist inside the { } block where declared', 'Variables available everywhere', 'Variables starting with capital letters'],
      answer: 1,
      explanation: 'Block scope means the variable only exists inside the nearest { } block. Outside that block, the variable is gone. This prevents accidental name collisions — a major improvement over var\'s function scope.'
    },
    {
      after: 1, q: 'What does typeof null return?',
      options: ['"null"', '"undefined"', '"object"', '"boolean"'],
      answer: 2,
      explanation: 'typeof null === "object" is a famous JavaScript bug from 1995 that was never fixed for backward compatibility. Always use === null to check for null explicitly.'
    },

    // Chapter 2 — Data Types
    {
      after: 2, q: 'What does === (triple equals) check that == (double equals) does NOT?',
      options: ['Nothing different', 'Value only', 'Value AND type — no type coercion', 'Type only'],
      answer: 2,
      explanation: '=== is strict equality — checks both value AND type with no coercion. == allows coercion causing surprises: 0 == false is true, "" == false is true. Always use === in real code.'
    },
    {
      after: 2, q: 'What is the result of 0.1 + 0.2 === 0.3 in JavaScript?',
      options: ['true', 'false — floating point precision error', 'RangeError', 'undefined'],
      answer: 1,
      explanation: 'false! 0.1 + 0.2 = 0.30000000000000004 due to IEEE 754 floating-point representation. Fix: Math.abs(a - b) < Number.EPSILON, or multiply to integers first.'
    },
    {
      after: 2, q: 'Which values are falsy in JavaScript?',
      options: ['0, "", null, undefined, NaN, false', '0, null, undefined, false only', 'All empty strings and zero', 'Only null and undefined'],
      answer: 0,
      explanation: 'The 6 falsy values: 0, "" (empty string), null, undefined, NaN, false. Everything else is truthy — including "0", [], {}, -1. This is critical for conditionals.'
    },

    // Chapter 3 — Functions
    {
      after: 3, q: 'What is a closure?',
      options: ['A way to close a function early', 'A function that retains access to its outer scope after the outer function returns', 'A private class method', 'An async function pattern'],
      answer: 1,
      explanation: 'A closure is a function bundled with its surrounding lexical environment. The inner function "closes over" variables from the outer scope, keeping them alive even after the outer function finishes executing.'
    },
    {
      after: 3, q: 'What does this output? console.log(typeof function(){})',
      options: ['"object"', '"function"', '"method"', '"undefined"'],
      answer: 1,
      explanation: 'typeof a function returns "function" — even though functions ARE objects in JS. This is one of the few typeof values that is not misleading (unlike typeof null = "object").'
    },
    {
      after: 3, q: 'Arrow functions vs regular functions — what is different about `this`?',
      options: ['Arrow functions have no this at all', 'Arrow functions inherit this from their surrounding context; regular functions define their own this', 'Regular functions always use global this', 'No difference'],
      answer: 1,
      explanation: 'Arrow functions do NOT have their own `this` — they inherit it from the enclosing scope. Regular functions define `this` based on how they are called. This is why arrow functions are preferred for callbacks and class methods.'
    },

    // Chapter 4 — Arrays
    {
      after: 4, q: 'What does Array.map() return?',
      options: ['A new array with each element transformed', 'The same array modified in place', 'A single reduced value', 'An object with key-value pairs'],
      answer: 0,
      explanation: 'map() creates a NEW array where each element is the result of calling the callback on the original element. The original array is NEVER modified. Always returns an array of the same length.'
    },
    {
      after: 4, q: 'What is the difference between .find() and .filter()?',
      options: ['No difference', 'find() returns the FIRST matching element; filter() returns ALL matching elements in a new array', 'filter() returns only the first match', 'find() returns an array'],
      answer: 1,
      explanation: 'find() returns the FIRST element that matches (or undefined). filter() returns ALL matching elements in a new array (or empty array if none match). find() is faster when you only need one result.'
    },
    {
      after: 4, q: 'What does Array.reduce() do?',
      options: ['Removes elements from an array', 'Reduces array length by half', 'Accumulates all elements into a single value using a callback', 'Returns only truthy elements'],
      answer: 2,
      explanation: 'reduce(callback, initialValue) applies callback to each element with an accumulator, building up a single final value. Used for sums, products, transforming arrays into objects, flattening, etc.'
    },

    // Chapter 5 — Objects
    {
      after: 5, q: 'What is the difference between Object.keys() and for...in?',
      options: ['No difference', 'Object.keys() returns only OWN enumerable properties; for...in includes inherited properties', 'for...in is faster', 'Object.keys() includes prototype properties'],
      answer: 1,
      explanation: 'Object.keys() returns only the object\'s OWN enumerable properties (not inherited). for...in iterates all enumerable properties including inherited ones from the prototype chain. Prefer Object.keys() to avoid surprises.'
    },
    {
      after: 5, q: 'What does the spread operator {...obj} do when copying an object?',
      options: ['Creates a deep clone', 'Creates a shallow clone — nested objects are still references', 'Copies only methods', 'Freezes the object'],
      answer: 1,
      explanation: '{...obj} is a SHALLOW copy — top-level properties are copied by value, but nested objects/arrays are still copied by reference. Changing a nested array in the copy WILL affect the original. Use structuredClone() for deep copies.'
    },

    // Chapter 6 — Promises & Async
    {
      after: 6, q: 'What is a Promise?',
      options: ['A guarantee the code will run', 'An object representing an eventually completed or failed async operation', 'A type of callback', 'A synchronous function wrapper'],
      answer: 1,
      explanation: 'A Promise is an object with 3 states: pending (running), fulfilled (succeeded), rejected (failed). It represents the eventual result of an asynchronous operation, allowing .then() and .catch() chaining.'
    },
    {
      after: 6, q: 'What does async/await actually do under the hood?',
      options: ['Creates new threads', 'Pauses ALL JavaScript execution', 'Syntactic sugar over Promises — async function returns a Promise', 'Converts sync code to async'],
      answer: 2,
      explanation: 'async/await is syntactic sugar over Promises. An async function always returns a Promise. await pauses only that function\'s execution (not the whole thread) until the Promise resolves. The event loop continues handling other work.'
    },

    // Chapter 7 — DOM
    {
      after: 7, q: 'What is the difference between innerHTML and textContent?',
      options: ['No difference', 'innerHTML parses HTML tags; textContent treats everything as plain text (safer)', 'textContent is for CSS', 'innerHTML is deprecated'],
      answer: 1,
      explanation: 'innerHTML parses HTML so tags become elements — useful but dangerous (XSS risk if user data). textContent sets text literally — tags are not parsed, making it safe for user content. Always use textContent for user-controlled strings.'
    },
    {
      after: 7, q: 'What is event delegation?',
      options: ['Passing events to CSS', 'Attaching ONE listener to a parent to handle events from all children via event bubbling', 'Blocking events from propagating', 'Delegating events to a Worker'],
      answer: 1,
      explanation: 'Event delegation = attach one listener to a container, check e.target to determine which child triggered it. More efficient than adding listeners to each child, and works for dynamically added elements.'
    }
  ],

  ts: [
    {
      after: 1, q: 'What happens when you declare a variable with type `any`?',
      options: ['It runs faster', 'It disables TypeScript type checking for that variable', 'It defaults to a string type', 'It makes the variable a constant'],
      answer: 1,
      explanation: 'Using `any` effectively turns off TypeScript\'s type checking for that variable, removing all the safety benefits. Try to use `unknown` or specific types instead.'
    },
    {
      after: 2, q: 'What is the purpose of Generics `<T>` in TypeScript?',
      options: ['To create flexible, reusable components that preserve type information', 'To generate random data', 'To make variables global', 'To cast any type to a string'],
      answer: 0,
      explanation: 'Generics act as type variables, allowing functions and interfaces to work with different types while still maintaining strict type safety.'
    },
    {
      after: 3, q: 'Which utility type makes all properties of an interface optional?',
      options: ['Omit<T>', 'Pick<T>', 'Partial<T>', 'Record<K, V>'],
      answer: 2,
      explanation: 'Partial<T> transforms a type by making all of its properties optional. This is especially useful for update operations where only a subset of fields might be modified.'
    }
  ],

  react: [
    {
      after: 1, q: 'What must a React component function return?',
      options: ['A regular string', 'JSX elements', 'A CSS stylesheet', 'A Promise'],
      answer: 1,
      explanation: 'React functional components must return JSX, which React will eventually convert into actual DOM elements. Returning null or an array of JSX elements is also valid.'
    },
    {
      after: 2, q: 'Why shouldn\'t you mutate state directly (e.g., `state.count = 1`)?',
      options: ['It causes a syntax error', 'It makes the app run too fast', 'React won\'t know the state changed, so it won\'t re-render the UI', 'It deletes the state entirely'],
      answer: 2,
      explanation: 'State must be updated using the setter function (e.g., `setCount(1)`). If you mutate it directly, React\'s engine isn\'t notified, and your UI will be out of sync with your data.'
    },
    {
      after: 3, q: 'What does a `useEffect` hook do if you pass an empty array `[]` as its dependency?',
      options: ['It runs on every single render', 'It never runs', 'It runs only once when the component mounts', 'It throws an error'],
      answer: 2,
      explanation: 'An empty dependency array tells React that this effect does not depend on any state or props, so it only needs to run once when the component first appears on the screen (mount).'
    }
  ],

  node: [
    {
      after: 1, q: 'What is the primary difference between CommonJS and ES Modules in Node?',
      options: ['CommonJS is faster', 'CommonJS uses `require()`, ES Modules use `import / export`', 'ES Modules only work in the browser', 'CommonJS is for CSS'],
      answer: 1,
      explanation: 'CommonJS (`require`/`module.exports`) is the legacy Node format. ES Modules (`import`/`export`) are the modern standard used in both Node and frontend frameworks.'
    },
    {
      after: 5, q: 'In Express.js, how do you extract a dynamic variable from the URL path (e.g., `/users/:id`)?',
      options: ['req.body.id', 'req.query.id', 'req.params.id', 'req.url.id'],
      answer: 2,
      explanation: 'Dynamic route segments (like `:id`) are placed in the `req.params` object. Query strings (`?id=123`) go in `req.query`, and POST data goes in `req.body`.'
    },
    {
      after: 2, q: 'Why is Node.js able to handle many concurrent connections despite being single-threaded?',
      options: ['It creates a new thread for every user', 'It runs in the browser', 'It uses a non-blocking, asynchronous Event Loop for I/O operations', 'It isn\'t single-threaded'],
      answer: 2,
      explanation: 'Node uses an Event Loop. When an async operation (like reading a file or hitting a database) happens, Node offloads it to the OS. The single thread is freed up immediately to handle the next request.'
    }
  ],

  vue: [
    {
      after: 1, q: 'What is the difference between `ref` and `reactive` in Vue 3?',
      options: ['They are identical', '`ref` wraps any value in a `.value` container; `reactive` wraps an object with a Proxy', '`reactive` is for primitives, `ref` is for objects', '`ref` is deprecated'],
      answer: 1,
      explanation: '`ref` creates a reactive container with a `.value` property that works for any type. `reactive` creates a Proxy around an object — it only works with objects, not primitives. `ref` is the recommended default.'
    },
    {
      after: 1, q: 'What happens when you destructure a `reactive()` object?',
      options: ['The destructured variable stays reactive', 'The destructured variable becomes a plain value disconnected from the Proxy', 'TypeError is thrown', 'A deep clone is created'],
      answer: 1,
      explanation: 'Destructuring reads the current value and copies it to a local variable. The Proxy interception only works when accessing properties on the proxy object itself. Use `toRefs()` to preserve reactive links when destructuring.'
    },
    {
      after: 2, q: 'Why should you never use `:key="index"` in a `v-for`?',
      options: ['Index-based keys are perfectly fine', 'If items are removed from the middle, index-based keys cause Vue to reuse DOM nodes incorrectly — checkbox states end up on the wrong rows', '`key` is not a valid attribute in Vue', 'Index values are not accessible in `v-for`'],
      answer: 1,
      explanation: '`:key="index"` ties each DOM node to its position. When an item is removed, every item after it shifts up an index, and Vue reuses the DOM node with its internal state (like checkbox checked) for the wrong item. Always use a stable identifier like `:key="item.id"`.'
    },
    {
      after: 3, q: 'What happens if a child component mutates a prop directly?',
      options: ['Nothing — it works fine', 'Vue warns you and the parent\'s state can drift out of sync with the child', 'The mutation is silently ignored', 'The app crashes with a compilation error'],
      answer: 1,
      explanation: 'Vue enforces one-way data flow. Props flow down, events flow up. Mutating a prop directly breaks that contract and desyncs the child from the parent\'s source of truth. The fix is to emit an event and let the parent update the state.'
    }
  ],

  angular: [
    {
      after: 1, q: 'What three things does every Angular component need?',
      options: ['A selector, a template, and a class', 'A module, a route, and a service', 'An HTML file, a CSS file, and a JS file', 'A constructor, a decorator, and an interface'],
      answer: 0,
      explanation: 'Every Angular component has a `@Component` decorator with a selector (custom HTML tag), a template (HTML + bindings), and a TypeScript class that holds the logic and data.'
    },
    {
      after: 2, q: 'What does `[(ngModel)]` do in Angular?',
      options: ['One-way property binding', 'Two-way data binding — combines `[value]` binding with `(input)` event', 'Event binding only', 'Creates a new NgModule'],
      answer: 1,
      explanation: 'The `[(ngModel)]` syntax (banana-in-a-box) is Angular\'s two-way binding. It\'s syntactic sugar for `[value]="prop"` combined with `(input)="prop = $event"` — the view and the model stay in sync automatically.'
    },
    {
      after: 3, q: 'If a lazy-loaded Angular module provides a service that is also `providedIn: \'root\'`, what happens?',
      options: ['Angular throws a compile-time error', 'The lazy-loaded module gets its own separate instance of the service', 'The root singleton overrides the module provider', 'Nothing — both instances are merged'],
      answer: 1,
      explanation: 'The lazy-loaded module gets its own injector with its own service instance. Components in that module stop sharing state with the rest of the app silently — no error, just quietly diverging state.'
    },
    {
      after: 4, q: 'Why should you unsubscribe from Observables in Angular?',
      options: ['Observables don\'t need cleanup', 'To prevent memory leaks — if the component is destroyed but the subscription lives on, the callback continues to run on a destroyed component', 'Angular enforces this with a compiler error', 'Unused subscriptions slow down the compiler'],
      answer: 1,
      explanation: 'If a component subscribes to an Observable (like `interval()`) and is destroyed without unsubscribing, the subscription keeps firing callbacks on a destroyed component — causing memory leaks and unexpected behavior. Use `takeUntil(destroy$)` or store and call `.unsubscribe()` in `ngOnDestroy`.'
    }
  ],

  polyglot: [
    {
      after: 2, q: 'What is the Python mutable default argument trap?',
      options: ['Variable names cannot start with underscores', 'Default argument values like `[]` are evaluated once at function definition and reused across calls, accumulating state unexpectedly', 'Default arguments are not allowed in Python', 'Mutable defaults are faster'],
      answer: 1,
      explanation: 'Python evaluates default arguments once when the function is defined, not on each call. `def add(x, lst=[])` shares the SAME list across all calls that don\'t pass their own list. Fix: use `lst=None` and create a fresh list inside the function.'
    },
    {
      after: 3, q: 'What is the idiomatic Java way to safely handle a chain of method calls that could each return null?',
      options: ['Wrap every call in try/catch', 'Use `Optional.map()` chaining so null at any step produces a safe default instead of an NPE', 'Add null checks with `if (x != null)` at every step', 'Mark methods as `@NonNull`'],
      answer: 1,
      explanation: 'Optional chaining with `.map()` lets you express "do this if present, skip if absent" without nested null checks. `Optional.ofNullable(user).map(User::getAddress).map(Address::getCity)` — if any step returns null, the result is an empty Optional instead of an NPE.'
    },
    {
      after: 4, q: 'What is the correct defense against SQL injection in PHP?',
      options: ['Escape all input strings with addslashes()', 'Use prepared statements with bound parameters', 'Validate inputs with regex', 'Use POST instead of GET requests'],
      answer: 1,
      explanation: 'Prepared statements send the SQL structure and the user data as separate channels to the database engine. The engine treats bound parameters as literal data, never as executable SQL. String escaping is error-prone; regex and HTTP methods don\'t prevent injection.'
    },
    {
      after: 5, q: 'What is the goroutine leak pattern in Go?',
      options: ['Goroutines that never finish because they are blocked sending on an unbuffered channel when the receiver has already moved on', 'Goroutines always clean themselves up automatically', 'Go prevents goroutine leaks at compile time', 'Only Rust has concurrency issues'],
      answer: 0,
      explanation: 'If a goroutine tries to send on an unbuffered channel after the receiver has already taken a different code path (e.g., a timeout), the send blocks forever and the goroutine leaks. Fix: use a buffered channel of size 1, or pass a `context.Context` for cancellation.'
    }
  ],

  sql: [
    {
      after: 5, q: 'Which SQL clause filters rows BEFORE grouping?',
      options: ['HAVING', 'WHERE', 'FILTER', 'BEFORE'],
      answer: 1,
      explanation: 'WHERE filters rows before GROUP BY and aggregation. HAVING filters groups AFTER aggregation. This distinction is critical: you can\'t use aggregate functions in WHERE, and you shouldn\'t filter individual rows in HAVING.'
    },
    {
      after: 2, q: 'What does `LIMIT 10 OFFSET 20` do?',
      options: ['Returns rows 20-30', 'Returns rows 21-30', 'Skips the first 20 rows, then returns the next 10', 'Returns 20 rows starting at row 10'],
      answer: 2,
      explanation: 'OFFSET skips N rows, LIMIT returns at most M rows from that point. `LIMIT 10 OFFSET 20` = skip first 20, return up to 10 rows. Used for pagination: page 1 = OFFSET 0, page 2 = OFFSET 20, etc.'
    },
    {
      after: 9, q: 'What is the main tradeoff of database indexes?',
      options: ['Indexes always slow down everything', 'Indexes speed up reads but slow down writes (index must be updated on each INSERT/UPDATE)', 'Indexes are only useful for text columns', 'Indexes are free with no downsides'],
      answer: 1,
      explanation: 'Indexes create a sorted data structure (B-Tree) for fast lookups by column. But every INSERT, UPDATE, or DELETE must also update every relevant index — so more indexes = slower writes. Only index columns you frequently search, filter, or join on.'
    },
    {
      after: 11, q: 'What is the N+1 query problem?',
      options: ['Writing N queries when 1 would suffice — fetching a list with 1 query, then looping to run N additional queries per item', 'Queries numbered N+1', 'A join between N tables and 1 additional table', 'An indexing strategy using N+1 indexes'],
      answer: 0,
      explanation: 'N+1 happens when code fetches a list of items (1 query) and then iterates each item to fetch related data (N additional queries). For 100 users with orders, that\'s 101 queries. Fix: eager loading (JOIN + include/batch).'
    }
  ],

  testing: [
    {
      after: 1, q: 'What is the correct composition of the Testing Pyramid?',
      options: ['Mostly E2E, some integration, few unit', 'Mostly unit tests, some integration, few E2E', 'Equal numbers of each type', 'Only unit tests are needed'],
      answer: 1,
      explanation: 'The Testing Pyramid: many fast unit tests at the base, fewer integration tests in the middle, and a small number of slow E2E tests at the top for critical user paths. This balances speed with confidence.'
    },
    {
      after: 2, q: 'Why is evaluating a hardcoded expected value better than re-implementing the logic in a test?',
      options: ['Hardcoded values are always wrong', 'If the implementation changes, re-implemented logic changes with it — the test still passes even if both are broken; a hardcoded value is a fixed reference point that catches regressions', 'Hardcoded values are faster to write', 'Re-implementing logic makes tests run slower'],
      answer: 1,
      explanation: 'If a test computes `expect(result).toBe(100 - (100 * (20/100)))`, it\'s just re-running the production logic — both could be equally wrong. A hardcoded `expect(result).toBe(80)` is the source of truth. If the logic breaks, the test catches it.'
    },
    {
      after: 4, q: 'What is an async "false-pass" in testing?',
      options: ['A test that fails correctly for async code', 'A test that passes even though the assertion never actually runs — because the test function finishes before the async callback fires', 'A test that is too slow', 'An async test that always passes regardless of results'],
      answer: 1,
      explanation: 'If a test calls an async function but doesn\'t `await` it or return the promise, the test framework reaches the end of the function, declares it a pass, and moves on — while the assertion in the callback fires into the void later. Always `await` async assertions.'
    }
  ],

  devops: [
    {
      after: 1, q: 'What problem does Docker solve?',
      options: ['Making code run faster', '"It works on my machine" — packaging the app and its exact environment into a container that runs identically everywhere', 'Replacing Kubernetes', 'Managing database schemas'],
      answer: 1,
      explanation: 'Docker packages your app, its OS dependencies, Node version, and all libraries into a single container. It runs the same on a developer\'s Mac, a Linux CI server, and a production cloud instance — eliminating environment drift.'
    },
    {
      after: 1, q: 'Why should you use a `.dockerignore` file?',
      options: ['It makes builds slower', 'To prevent `node_modules` (which contains OS-specific binaries) from being copied into the container, where they may not work', 'Docker requires it', 'It is only for security'],
      answer: 1,
      explanation: 'If you copy `node_modules` from a Mac/Windows into a Linux container, compiled native binaries will fail. A `.dockerignore` file excludes them so Docker runs `npm install` fresh inside the container, producing Linux-compatible binaries.'
    },
    {
      after: 2, q: 'In a CI/CD pipeline, what should happen if tests fail?',
      options: ['The pipeline continues to deploy anyway', 'The pipeline stops and notifies the team — broken code should never reach production', 'Tests are automatically fixed', 'The deploy is delayed by 5 minutes'],
      answer: 1,
      explanation: 'A CI/CD pipeline is a safety net: every stage must pass before the next begins. If tests fail, the pipeline stops immediately. No broken code reaches production. The team is notified so they can fix and re-push.'
    },
    {
      after: 3, q: 'Where should production secrets (API keys, database passwords) be stored?',
      options: ['In the source code', 'In a `.env` file committed to the repo', 'In environment variables set at runtime, never in version control or baked into Docker images', 'In the database'],
      answer: 2,
      explanation: 'Secrets should never be in source code, committed `.env` files, or baked into Docker images (anyone with the image can extract them). Use runtime environment variables, secret managers (AWS KMS, Vault), or Docker\'s `--env-file` flag.'
    }
  ],

  security: [
    {
      after: 2, q: 'What is Cross-Site Scripting (XSS)?',
      options: ['A CSS styling bug', 'Injecting malicious scripts into a web application that executes in other users\' browsers', 'A SQL query error', 'A server configuration issue'],
      answer: 1,
      explanation: 'XSS occurs when user input containing `<script>` tags is rendered as HTML in another user\'s browser. The injected script can steal cookies, redirect to phishing sites, or perform actions as the victim. Always sanitize user content before rendering.'
    },
    {
      after: 2, q: 'How does a prepared statement prevent SQL injection?',
      options: ['It encrypts the query', 'The database engine treats the SQL structure and the user data as separate channels — user input is always literal data, never executable', 'It validates input with regex', 'It escapes special characters automatically'],
      answer: 1,
      explanation: 'Prepared statements send `SELECT * FROM users WHERE email = $1` to the database first (structure), then send the user input as parameters (data). The engine keeps them separated, so input like `\' OR \'1\'=\'1` can never become part of the SQL logic.'
    },
    {
      after: 3, q: 'What is the difference between authentication and authorization in the context of IDOR?',
      options: ['They are the same thing', 'Authentication checks WHO you are; authorization checks whether you are ALLOWED to access a specific resource — IDOR exploits missing authorization checks', 'Authorization checks who you are', 'IDOR is unrelated to both'],
      answer: 1,
      explanation: 'IDOR (Insecure Direct Object Reference) happens when an app checks authentication (you are logged in) but fails to check authorization (you own this specific resource). An attacker changes `/profile/45` to `/profile/46` and views another user\'s private data.'
    },
    {
      after: 4, q: 'Where is the safest place to store JWTs on the frontend?',
      options: ['localStorage', 'sessionStorage', 'HttpOnly cookies', 'In a JavaScript variable'],
      answer: 2,
      explanation: 'HttpOnly cookies cannot be read by JavaScript at all — if an XSS attack runs on your page, it can read `localStorage.getItem("token")` but cannot access HttpOnly cookies. This prevents token theft even when other defenses fail.'
    }
  ]
};

/** Question text of a quiz: ```fences become code boxes, `ticks` become inline code. */
function quizQuestion(q) {
  return String(q).split(/```(?:\w+)?\n([\s\S]*?)\n?```/).map(function (part, i) {
    if (i % 2) return '<pre class="quiz-code"><code>' + escHtml(part) + '</code></pre>';
    if (!part.trim()) return '';
    return '<p class="quiz-question">' + escHtml(part.trim()).replace(/`([^`]+)`/g, '<code>$1</code>') + '</p>';
  }).join('');
}

// ==================== INLINE QUIZ RENDER ====================
// Renders a single MCQ quiz card. Correct = confetti + XP. Wrong = explanation.
function renderInlineQuiz(lessonId, quizItem, quizIdx) {
  let quizEl = document.createElement('div');
  quizEl.className = 'inline-quiz';
  quizEl.id = 'quiz_' + lessonId + '_' + quizIdx;
  quizEl.dataset.answered = 'false'; // prevents double-answering

  // Build option buttons (A, B, C, D) from the options array
  let optionsHtml = quizItem.options.map(function (opt, i) {
    return '<button class="quiz-opt" data-idx="' + i + '">' +
      '<span class="quiz-opt-key">' + String.fromCharCode(65 + i) + '</span>' +
      escHtml(opt) + '</button>';
  }).join('');

  quizEl.innerHTML =
    '<div class="quiz-header"><span class="quiz-badge">🧠 Knowledge Check</span></div>' +
    quizQuestion(quizItem.q) +
    '<div class="quiz-options">' + optionsHtml + '</div>' +
    '<div class="quiz-feedback" style="display:none"></div>';

  // Attach click handlers after the element is in DOM (setTimeout 0 = next tick)
  setTimeout(function () {
    quizEl.querySelectorAll('.quiz-opt').forEach(function (btn) {
      btn.onclick = function () {
        if (quizEl.dataset.answered === 'true') return; // already answered — ignore
        quizEl.dataset.answered = 'true';

        let chosen = parseInt(btn.dataset.idx);
        let correct = (chosen === quizItem.answer);

        // Lock all buttons and highlight correct / wrong
        quizEl.querySelectorAll('.quiz-opt').forEach(function (b) {
          b.disabled = true;
          let idx = parseInt(b.dataset.idx);
          if (idx === quizItem.answer) b.classList.add('quiz-correct');
          else if (idx === chosen && !correct) b.classList.add('quiz-wrong');
        });

        let fb = quizEl.querySelector('.quiz-feedback');
        fb.style.display = 'block';
        if (correct) {
          fb.className = 'quiz-feedback quiz-feedback-pass';
          fb.innerHTML = '🎉 <strong>Correct!</strong> ' + escHtml(quizItem.explanation);
          fireConfetti(quizEl); // celebrate with confetti burst
          awardXP(10, 'Quiz Answer'); // XP ONLY for correct quiz answers
        } else {
          fb.className = 'quiz-feedback quiz-feedback-fail';
          fb.innerHTML = '💡 <strong>Not quite.</strong> ' + escHtml(quizItem.explanation);
          var retryQuizBtn = document.createElement('button');
          retryQuizBtn.className = 'btn';
          retryQuizBtn.textContent = '↻ Try Again';
          retryQuizBtn.style.marginTop = '10px';
          retryQuizBtn.onclick = function () {
            quizEl.dataset.answered = 'false';
            quizEl.querySelectorAll('.quiz-opt').forEach(function (b) {
              b.disabled = false;
              b.classList.remove('quiz-correct', 'quiz-wrong');
            });
            fb.style.display = 'none';
            fb.innerHTML = '';
          };
          fb.appendChild(retryQuizBtn);
        }
      };
    });
  }, 0);

  return quizEl;
}

// ==================== COPY CODE BUTTON ====================
// Called from inline onclick="copyCode(this)" on each code block's copy button
window.copyCode = function (btn) {
  let block = btn.closest('.live-code-block');
  let code = block && block.querySelector('code');
  if (!code) return;
  try {
    navigator.clipboard.writeText(code.innerText).then(function () {
      btn.textContent = '✅';
      setTimeout(function () { btn.textContent = '📋'; }, 1500);
    });
  } catch (e) { }
};

// ==================== RESET CODE BUTTON ====================
window.resetCode = function (id, lang) {
  let codeEl = document.getElementById(id);
  if (!codeEl) return;
  let original = codeEl.dataset.original;
  if (!original) return;
  codeEl.innerHTML = original;
  window.updateTutorialPreview(id, lang);
};

// ==================== SYNTAX HIGHLIGHTER ====================
// Applies color spans to escaped HTML strings — purely cosmetic, no parsing.
// Runs once per code block on render; does NOT re-run on user keystrokes.
function syntaxHighlight(code, lang) {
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
  } else if (l === 'sql') {
    // SQL comments: -- line or /* block */
    e = e.replace(/(--.*)/g, '\x01hl-comment\x02$1\x03');
    e = e.replace(/(\/\*[\s\S]*?\*\/)/g, '\x01hl-comment\x02$1\x03');
    // Strings: 'text'
    e = e.replace(/(&#39;[^&\n]*?&#39;)/g, '\x01hl-sql-string\x02$1\x03');
    // DELETE/DROP/TRUNCATE — destructive operations in red
    e = e.replace(/\b(DELETE|DROP|TRUNCATE|ALTER|REMOVE)\b/gi,
      '\x01hl-sql-delete\x02$1\x03');
    // JOIN keywords — green
    e = e.replace(/\b(JOIN|LEFT|RIGHT|INNER|OUTER|CROSS|ON|NATURAL)\b/gi,
      '\x01hl-sql-join\x02$1\x03');
    // Functions — purple
    e = e.replace(/\b(COUNT|SUM|AVG|MAX|MIN|COALESCE|IFNULL|NOW|DATE|LENGTH|UPPER|LOWER|TRIM|ROUND|ABS|GROUP_CONCAT|CONCAT|SUBSTR|REPLACE|CAST|DATEDIFF|EXTRACT)\b/gi,
      '\x01hl-sql-func\x02$1\x03');
    // Operators — orange
    e = e.replace(/\b(AND|OR|NOT|IN|BETWEEN|LIKE|IS|NULL|EXISTS|HAVING|UNION|ALL|ANY|SOME|ASC|DESC|CASE|WHEN|THEN|ELSE|END)\b/gi,
      '\x01hl-sql-ops\x02$1\x03');
    // SELECT keywords — blue (must run after more specific groups so it doesn't override them)
    e = e.replace(/\b(SELECT|FROM|WHERE|ORDER BY|GROUP BY|LIMIT|OFFSET|AS|DISTINCT|INSERT INTO|INTO|VALUES|UPDATE|SET|CREATE TABLE|PRIMARY KEY|FOREIGN KEY|REFERENCES|INDEX|TABLE|WITH|RECURSIVE|EXPLAIN|DESCRIBE|SHOW|USE)\b/gi,
      '\x01hl-sql-select\x02$1\x03');
    // Table names: capture words that follow FROM, JOIN, UPDATE, INTO, TABLE
    e = e.replace(/\b(FROM|JOIN|UPDATE|INTO|TABLE|REFERENCES)\s+([A-Z_]\w*)/gi,
      '$1 \x01hl-sql-table\x02$2\x03');
    // Numbers
    e = e.replace(/\b(\d+(?:\.\d+)?)\b/g,
      '\x01hl-sql-number\x02$1\x03');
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

// ==================== INLINE MARKDOWN PARSER ====================
// Handles bold, italic, inline code, and links within a single text line.
// Called for every paragraph, list item, table cell, and heading text.
function parseInline(text) {
  let r = '', i = 0;
  while (i < text.length) {
    // Bold: **text** — detect → Challenge: / → Animlab: links
    if (text.substr(i, 2) === '**') {
      let e = text.indexOf('**', i + 2);
      if (e !== -1) {
        let inner = text.slice(i + 2, e);
        if (inner.indexOf('→ Challenge:') === 0) {
          let title = inner.slice('→ Challenge:'.length).trim();
          r += '<a class="challenge-link" data-title="' + escHtml(title) + '" href="#">' + escHtml('→ Challenge: ' + title) + '</a>';
        } else if (inner.indexOf('→ Animlab:') === 0) {
          let title = inner.slice('→ Animlab:'.length).trim();
          r += '<a class="challenge-link animlab-link" data-title="' + escHtml(title) + '" data-is-animlab="1" href="#">' + escHtml('→ Animlab: ' + title) + '</a>';
        } else {
          r += '<strong>' + parseInline(inner) + '</strong>';
        }
        i = e + 2; continue;
      }
    }
    // Italic: *text*
    if (text[i] === '*') {
      let e2 = text.indexOf('*', i + 1);
      if (e2 !== -1) { r += '<em>' + parseInline(text.slice(i + 1, e2)) + '</em>'; i = e2 + 1; continue; }
    }
    // Inline code: `code`
    if (text[i] === '`') {
      let e3 = text.indexOf('`', i + 1);
      if (e3 !== -1) { r += '<code class="inline-code">' + escHtml(text.slice(i + 1, e3)) + '</code>'; i = e3 + 1; continue; }
    }
    // Link: [text](url), or [text](#lab/lesson/chapter/lab) to another lesson (see bindLabLinks)
    if (text[i] === '[') {
      let cb = text.indexOf(']', i + 1);
      if (cb !== -1 && text[cb + 1] === '(') {
        let cp = text.indexOf(')', cb + 2);
        if (cp !== -1) {
          const url = text.slice(cb + 2, cp);
          r += '<a href="' + escHtml(url) + '"' + (url.startsWith('#') ? '' : ' target="_blank" rel="noopener"') + '>' +
            parseInline(text.slice(i + 1, cb)) + '</a>';
          i = cp + 1; continue;
        }
      }
    }
    r += escHtml(text[i]); // all other characters — escape and pass through
    i++;
  }
  return r;
}

/** What a lesson calls its parts: 'Chapter', or 'Day' for the 10-day project. */
function unitOf(lessonId) {
  return LESSONS.find(l => l.id === lessonId)?.unit || 'Chapter';
}

/** The number a chapter gives itself, such as 4B. Its position is only a fallback, because 4B and 4C shift the count. */
export function chapterLabel(title, position) {
  return (/^Chapter (\d+[A-Z]?)\b/.exec(title) || [])[1] || String(position);
}

/** Links such as #lab/python-core/10/10.3 open that lab. Without the last part they open the chapter. */
function bindLabLinks(root) {
  root.querySelectorAll('a[href^="#lab/"]').forEach(function (a) {
    a.onclick = function (e) {
      e.preventDefault();
      const [, lesson, chapter, lab] = a.getAttribute('href').split('/');
      Object.assign(VIEW, { lessonId: lesson, chapterIdx: null, trackId: null, challengeId: null, labLink: chapter + '/' + (lab || '') });
      renderApp();
    };
  });
}

// ==================== CHAPTER SPLITTER ====================
// Splits the full markdown text into an array of chapter objects.
// Each chapter = everything from one "## " heading to the next.
//
// BUG THAT WAS HERE: md.split(/\n(?=## )/) gives rawChapters[0] as the
// INTRO/PREAMBLE section (title, blockquote, ---) which has NO ## heading.
// That got chapterNum=1, shifting every real chapter by +1, so quizzes
// with `after:1` landed on the intro page instead of after Chapter 1.
//
// FIX: Detect chunks without a ## heading and treat them as preamble.
// Prepend the preamble to the first real chapter so context isn't lost.
export function parseChapters(md, lessonId) {
  let rawChapters = md.split(/\n(?=## )/);
  let chapters = [];
  let quizzes = QUIZ_DATA[lessonId] || [];
  let preamble = ''; // intro text before the first ## heading (e.g. title, blockquote)

  rawChapters.forEach(function (chunk) {
    let hasChapterHeading = /^## /m.test(chunk);

    if (!hasChapterHeading) {
      // This chunk is the preamble — save it to prepend to the first real chapter
      // We save rather than discard because it may contain useful intro context
      preamble = chunk;
      return; // skip — don't create a chapter for this
    }

    // For the very first real chapter, prepend any preamble content
    let fullChunk = (chapters.length === 0 && preamble) ? (preamble + '\n' + chunk) : chunk;
    let chapterNum = chapters.length + 1; // 1-based number that matches `after` in QUIZ_DATA

    let titleMatch = chunk.match(/^## (.+)/m);
    let title = titleMatch ? titleMatch[1].trim() : 'Chapter ' + chapterNum;

    // Parse this chapter's markdown into HTML
    let html = parseMarkdownBlock(fullChunk, lessonId, chapterNum);

    // Find quizzes whose `after` matches THIS chapter's number exactly
    let chQuizzes = quizzes.filter(function (q) { return q.after === chapterNum; });

    chapters.push({
      index: chapters.length,   // 0-based — used for array indexing
      num: chapterNum,        // 1-based — shown to user and matched with QUIZ_DATA.after
      title: title,
      slug: 'ch-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40),
      html: html,              // rendered HTML string
      quizzes: chQuizzes,         // quiz objects for this chapter's knowledge check
      hasAnimlab: /### (Animlab|Synthesis Project)/i.test(fullChunk)
    });
  });

  return chapters;
}

// ==================== BLOCK MARKDOWN PARSER ====================
// Parses a chunk of markdown (one chapter's worth) into an HTML string.
// Handles: headings, paragraphs, code blocks, blockquotes, lists, tables, HRs.
/** Code with `await` outside of a function is wrong in a plain script, but fine inside an async function. */
export function usesTopLevelAwait(code) {
  if (!/\bawait\b/.test(code)) return false;
  const parses = make => { try { make(code); return true; } catch { return false; } };
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  return !parses(Function) && parses(AsyncFunction);
}

/** A ```demo fence: a small page with its own buttons and script, in a frame that fits its content. */
function lessonDemo(code) {
  const page = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>html{overflow:hidden}body{margin:0}*{box-sizing:border-box}' +
    'body>div{max-width:none!important}table{display:block;overflow-x:auto}</style></head><body>' + code +
    '<script>(function(){function fit(){var h=document.body.offsetHeight;if(h&&innerWidth)parent.postMessage({gcVizHeight:h},"*")}' +
    'new ResizeObserver(fit).observe(document.body);addEventListener("load",fit);addEventListener("resize",fit)})()</script></body></html>';
  const title = /<(button|select|input)\b/.test(code) ? '👆 Try it: use the controls and watch the data change.' : '👀 See it as a picture.';
  return '<div class="lesson-demo"><p>' + title + '</p>' +
    '<iframe title="Interactive demo" sandbox="allow-scripts" srcdoc="' + escHtml(page).replace(/"/g, '&quot;') + '"></iframe></div>';
}

function parseMarkdownBlock(md, lessonId, chapterNum) {
  let lines = md.split('\n');
  let out = []; // array of HTML strings, joined at the end
  let i = 0;

  // State flags for multi-line constructs
  let inCode = false; let codeBuf = ''; let codeLang = '';
  let inList = false; let inOL = false;
  let inBQ = false;
  let inTable = false; let tableRows = [];
  let paraBuf = ''; // accumulates consecutive text lines into one <p>
  let inRawHtml = false;

  // ── Flush helpers — close the current open block before starting a new one ──
  function flush() { if (paraBuf.trim()) { out.push('<p>' + parseInline(paraBuf.trim()) + '</p>'); paraBuf = ''; } }
  function closeList() { if (inList) { out.push('</ul>'); inList = false; } if (inOL) { out.push('</ol>'); inOL = false; } }
  function closeBQ() { if (inBQ) { out.push('</blockquote>'); inBQ = false; } }
  function closeTable() {
    if (!inTable || !tableRows.length) return;
    let t = '<div class="reader-table-wrap"><table class="reader-table">';
    tableRows.forEach(function (row, ri) {
      // `\|` is a real bar inside a cell, not a cell border
      let cells = row.replace(/\\\|/g, '\u0000').split('|').map(function (c) { return c.trim().replace(/\u0000/g, '|'); }).filter(Boolean);
      if (ri === 0) {
        // First row = header row → <thead>
        t += '<thead><tr>' + cells.map(function (c) { return '<th>' + parseInline(c) + '</th>'; }).join('') + '</tr></thead><tbody>';
      } else if (ri === 1 && /^[-:\s|]+$/.test(row)) {
        // Separator row (like |---|---| ) → skip, already opened tbody above
      } else {
        t += '<tr>' + cells.map(function (c) { return '<td>' + parseInline(c) + '</td>'; }).join('') + '</tr>';
      }
    });
    t += '</tbody></table></div>';
    out.push(t); inTable = false; tableRows = [];
  }

  while (i < lines.length) {
    let raw = lines[i];

    if (raw.trim() === '<!-- RAW_HTML_START -->') { flush(); closeList(); closeBQ(); closeTable(); inRawHtml = true; i++; continue; }
    if (raw.trim() === '<!-- RAW_HTML_END -->') { inRawHtml = false; i++; continue; }
    if (inRawHtml) { out.push(raw); i++; continue; }

    // ── Code fence (``` ... ```) ─────────────────────────────
    if (/^```/.test(raw)) {
      if (inCode) {
        // Closing fence — emit the accumulated code block
        let id = 'code_' + Math.random().toString(36).substr(2, 8);
        let lc = codeLang.toLowerCase();
        // ```playground <kind>``` → an interactive CSS playground (js/render/playground.js)
        if (lc.indexOf('playground') === 0) {
          out.push('<div class="css-pg" data-kind="' + escHtml((lc.split(/\s+/)[1] || codeBuf).trim()) + '"></div>');
          codeBuf = ''; codeLang = ''; inCode = false;
          i++; continue;
        }
        // ```demo = a small ready-made page with buttons: only the page is shown, not its code
        if (lc === 'demo') {
          out.push(lessonDemo(codeBuf));
          codeBuf = ''; codeLang = ''; inCode = false;
          i++; continue;
        }
        // ```python local = code that needs a real server or a library the browser can't run
        // (FastAPI, Django, Redis…): shown highlighted and copyable, with a "run it on your PC" note.
        if (/^(?:python|java|js|ts|php|go|csharp|ruby|kotlin|swift|rust|html|vue)[ -]local$/.test(lc)) {
          const localLang = { js: 'javascript', ts: 'typescript' }[lc.slice(0, 2)] || lc.split(/[ -]/)[0];
          let lcode = codeBuf.replace(/\n$/, '');
          out.push('<div class="live-code-block is-local">' +
            '<div class="code-block-header"><span class="code-lang-pill">' + localLang + '</span>' +
            '<span class="code-local-badge" title="This needs a real server or library, so it does not run in the browser">💻 Run on your PC</span>' +
            '<button class="code-copy-btn" data-target="' + id + '" data-lang="' + localLang + '" title="Copy code">📋</button></div>' +
            '<div class="code-block-body"><pre><code id="' + id + '" class="lang-pylocal" contenteditable="false" spellcheck="false">' +
            syntaxHighlight(lcode, localLang) + '</code></pre></div>' +
            '<div class="code-local-note">' + (localLang !== 'python' ? 'Read it here. This is a piece of a bigger program or it needs extra packages, so it runs on your computer and not on this page.' : 'Read it here. This example needs a real server or package (see the imports), so copy it and run it on your computer with <code>pip install</code> + <code>python</code>.') + '</div>' +
            '</div>');
          codeBuf = ''; codeLang = ''; inCode = false;
          i++; continue;
        }
        let hasPreview = ['html', 'css', 'js', 'javascript', 'ts', 'typescript', 'jsx',
          'sql', 'vue', 'python', 'java'].indexOf(lc) !== -1 || !!RUNNERS[lc];

        // For Python and Java: "# input: value" or "// input: value" lines become pill badges in the header (they are the keyboard input).
        // Other comments stay in the code, where the learner can read them.
        let commentPills = '';
        if (lc === 'python' || lc === 'java' || RUNNERS[lc]) {
          let lines = codeBuf.split(/\r?\n/);
          let codeLines = [];
          let pills = [];
          lines.forEach(function (line) {
            let cm = line.match(/^[ \t]*(?:#|\/\/)\s*(input:.*)$/i);
            if (cm) {
              pills.push(escHtml(cm[1].trim()));
            } else {
              codeLines.push(line);
            }
          });
          if (pills.length) {
            commentPills = '<span class="code-comment-pills">' + pills.map(function (p) {
              return '<span class="code-comment-pill">' + p + '</span>';
            }).join('') + '</span>';
          }
          codeBuf = codeLines.join('\n');
        }

        let highlighted = syntaxHighlight(codeBuf.replace(/\n$/, ''), lc);
        let escapedCode = escHtml(codeBuf.replace(/\n$/, ''));
        // Build the code block widget: header bar + editor + optional live preview
        let blk = '<div class="live-code-block">' +
          '<div class="code-block-header">' +
          '<span class="code-lang-pill">' + escHtml(codeLang || 'code') + '</span>' +
          (hasPreview ? '<span class="code-live-badge">⚡ Editable</span>' : '') +
          commentPills +
          '<button class="code-copy-btn" data-target="' + id + '" data-lang="' + escHtml(lc) + '" title="Copy code">📋</button>' +
          (hasPreview ? '<button class="code-reset-btn" data-target="' + id + '" data-lang="' + escHtml(lc) + '" title="Reset code">↶ Reset</button>' : '') +
          '</div>' +
          '<div class="code-block-body">' +
          '<pre><code id="' + id + '"' +
          (codeLang ? ' class="lang-' + escHtml(codeLang) + '"' : '') +
          // contenteditable only when we have a live preview — static blocks are read-only
          ' contenteditable="' + (hasPreview ? 'true' : 'false') + '" spellcheck="false"' +
          ' data-original="' + escapedCode.replace(/"/g, '&quot;') + '"' +
          '>' + highlighted + '</code></pre>' +
          '</div>';

        if (hasPreview) {
          // Preview pane: shown below the code, white background for contrast
          blk += '<div class="code-preview-pane">' +
            '<div class="code-preview-label">' +
            '<span>Live Preview</span>' +
            // Run/Refresh button re-runs updateTutorialPreview with latest code content
            '<button class="preview-reset-btn"' +
            ' data-target="' + id + '" data-lang="' + escHtml(lc) + '"' +
            '>' + (runsOnClick(lc) ? '▶ Run' : '↺ Refresh') + '</button>' +
            '</div>' +
            // sandbox attr restricts what the preview iframe can do (no top-level nav etc.)
            // Python and Java get a light placeholder; the iframe is only made on the first ▶ Run.
            (lc === 'python' || lc === 'java'
              ? '<div id="preview_' + id + '" class="code-preview-iframe py-ph"></div>'
              : '<iframe id="preview_' + id + '" class="code-preview-iframe"' +
                ' sandbox="allow-scripts"></iframe>') +
            '</div>';
        }

        blk += '</div>'; // close .live-code-block
        out.push(blk);
        codeBuf = ''; codeLang = ''; inCode = false;
      } else {
        // Opening fence — flush pending content and start accumulating code
        flush(); closeList(); closeBQ(); closeTable();
        inCode = true;
        codeLang = raw.slice(3).trim(); // e.g. "```html" → codeLang = "html"
      }
      i++; continue;
    }

    // When inside a code block, accumulate raw lines verbatim (no parsing)
    if (inCode) { codeBuf += raw + '\n'; i++; continue; }

    // ── Table row (line starting with |) ─────────────────────
    if (/^\|/.test(raw)) {
      if (!inTable) { flush(); closeList(); closeBQ(); inTable = true; tableRows = []; }
      tableRows.push(raw); i++; continue;
    } else if (inTable) {
      closeTable(); // table ends when we hit a non-pipe line
    }

    // ── Fold-out box: <details>, <summary>Title</summary>, </details>, each on its own line ──
    let fold = raw.trim().match(/^(?:<(\/?)details>|<summary>(.*)<\/summary>)$/);
    if (fold) {
      flush(); closeList(); closeBQ();
      out.push(fold[2] !== undefined ? '<summary>' + parseInline(fold[2]) + '</summary>'
        : fold[1] ? '</details>' : '<details class="lesson-fold">');
      i++; continue;
    }

    // ── Horizontal rule (---, ***, ===) ──────────────────────
    if (/^[-*=]{3,}$/.test(raw.trim())) {
      flush(); closeList(); closeBQ();
      out.push('<hr class="reader-divider">'); i++; continue;
    }

    // ── Headings (# ## ###) ───────────────────────────────────
    let hm = raw.match(/^(#{1,4})\s+(.+)/);
    if (hm) {
      flush(); closeList(); closeBQ();
      let lvl = hm[1].length;
      let text = hm[2].trim();
      if (lvl === 1) {
        // H1 = lesson title (shown in hero, not repeated inside chapter)
        out.push('<h1 class="lesson-main-title">' + parseInline(text) + '</h1>');
      } else if (lvl === 2) {
        // H2 = chapter heading — shown as styled chapter header card
        out.push(
          '<div class="chapter-header-card">' +
          '<span class="chapter-number">' + unitOf(lessonId) + ' ' + chapterLabel(text, chapterNum) + '</span>' +
          '<h2 class="chapter-title">' + parseInline(text) + '</h2>' +
          '</div>'
        );
      } else if (lvl === 4) {
        // H4 = a sub-heading inside a lab; "Go deeper ..." starts the folded deep-dive box
        out.push('<h4 class="' + (/^\W*(Go deeper|Hint)\b/i.test(text) ? 'deep-heading' : 'sub-heading') + '">' + parseInline(text) + '</h4>');
      } else {
        // H3 = section sub-heading within chapter
        out.push('<h3 class="section-heading">' + parseInline(text) + '</h3>');
      }
      i++; continue;
    }

    // ── Blockquote (> text) ───────────────────────────────────
    let bqm = raw.match(/^>\s?(.*)/);
    if (bqm) {
      flush(); closeList();
      // Story-style callouts: a quote whose first line is [!story], [!analogy], [!ivlothaan], [!mistake], [!tip] or [!try]
      let cm = !inBQ && bqm[1].match(/^\[!(story|analogy|ivlothaan|mistake|tip|try)\]\s*(.*)$/i);
      if (cm) {
        let kind = cm[1].toLowerCase();
        let label = CALLOUT_LABELS[kind];
        out.push('<blockquote class="reader-callout callout-' + kind + '"><div class="callout-head">' + label + (cm[2] ? ': ' + parseInline(cm[2]) : '') + '</div>');
        inBQ = true; i++; continue;
      }
      if (!inBQ) { out.push('<blockquote class="reader-callout">'); inBQ = true; }
      let bli = bqm[1].match(/^[-*]\s+(.+)/);
      if (bli) { out.push('<p class="callout-li">• ' + parseInline(bli[1]) + '</p>'); i++; continue; }
      out.push('<p>' + parseInline(bqm[1]) + '</p>'); i++; continue;
    }

    // ── Unordered list (- item or * item) ────────────────────
    let ulm = raw.match(/^[-*]\s+(.+)/);
    if (ulm) {
      flush();
      if (inOL) { out.push('</ol>'); inOL = false; } // switch from OL if needed
      if (!inList) { out.push('<ul class="reader-list">'); inList = true; }
      out.push('<li>' + parseInline(ulm[1].trim()) + '</li>'); i++; continue;
    }

    // ── Ordered list (1. item) ────────────────────────────────
    let olm = raw.match(/^\d+\.\s+(.+)/);
    if (olm) {
      flush();
      if (inList) { out.push('</ul>'); inList = false; } // switch from UL if needed
      if (!inOL) { out.push('<ol class="reader-list reader-list-ol">'); inOL = true; }
      out.push('<li>' + parseInline(olm[1].trim()) + '</li>'); i++; continue;
    }

    // ── Blank line = paragraph break ─────────────────────────
    if (/^\s*$/.test(raw)) {
      flush(); closeList(); closeBQ(); i++; continue;
    }

    // ── Regular text line = accumulate into paragraph buffer ─
    closeList(); closeBQ();
    paraBuf += (paraBuf ? ' ' : '') + raw; // join with space (handles line-wrapped paragraphs)
    i++;
  }

  // ── Flush any open blocks at end of chunk ─────────────────
  flush(); closeList(); closeBQ(); closeTable();
  // Note: code blocks left open at EOF produce no output (malformed markdown)

  return out.join('\n');
}

const CALLOUT_LABELS = {
  story: '📖 Story',
  analogy: '🧠 Think of it like this',
  ivlothaan: '✅ Ivlothaan! That\'s all it is',
  mistake: '⚠️ Common mistake',
  tip: '💡 Tip',
  try: '🧪 Try it yourself'
};

// ==================== INITIALIZE LIVE PREVIEWS IN A CONTAINER ====================
// Finds all contenteditable code elements and fires their initial preview render.
// Also binds input/click handlers programmatically (avoids CSP blocking inline handlers).
// Called after chapter HTML is injected into the DOM.
function initPreviewsIn(container) {
  mountPythonSetup(container);
  // Lessons with Python start loading the engine in the background, so the first ▶ Run is quick.
  if (container.querySelector('code.lang-python')) {
    (window.requestIdleCallback || function (f) { return setTimeout(f, 1500); })(function () { warmPython(); }, { timeout: 4000 });
  }
  Object.entries(RUNNERS).forEach(function ([lang, runner]) {
    if (container.querySelector('code.lang-' + lang)) (window.requestIdleCallback || function (f) { return setTimeout(f, 1500); })(function () { runner.warm(); }, { timeout: 4000 });
  });
  if (container.querySelector('code.lang-java')) (window.requestIdleCallback || function (f) { return setTimeout(f, 1500); })(function () { warmJava(); }, { timeout: 4000 });
  setTimeout(function () {
    // Bind input handler for contenteditable code blocks
    container.querySelectorAll('code[contenteditable="true"]').forEach(function (codeEl) {
      let id = codeEl.id;
      if (!id) return;
      let langMatch = (codeEl.className || '').match(/lang-(\w+)/);
      let lang = langMatch ? langMatch[1] : '';
      assistEditor(codeEl, lang, codeEl.closest('.live-code-block')?.querySelector('.code-block-header'));
      window.updateTutorialPreview(id, lang); // render initial preview from code block content
      codeEl.addEventListener('input', function () {
        // Python and Java run only on ▶ Run; just mark the old result as out of date.
        if (runsOnClick(lang)) {
          window.updateTutorialPreview(id, lang, { edited: true });
          return;
        }
        window.debouncedPreview(id, lang);
      });
    });

    // Bind copy button clicks
    container.querySelectorAll('.code-copy-btn').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        let block = btn.closest('.live-code-block');
        let code = block && block.querySelector('code');
        if (!code) return;
        try {
          navigator.clipboard.writeText(code.innerText).then(function () {
            btn.textContent = '✅';
            setTimeout(function () { btn.textContent = '📋'; }, 1500);
          });
        } catch (e) { }
      });
    });

    // Bind reset button clicks
    container.querySelectorAll('.code-reset-btn').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        let target = btn.dataset.target;
        let lang = btn.dataset.lang;
        let codeEl = document.getElementById(target);
        if (!codeEl) return;
        let original = codeEl.dataset.original;
        if (!original) return;
        codeEl.innerHTML = syntaxHighlight(original, lang);
        codeEl.dispatchEvent(new Event('editorreset'));
        window.updateTutorialPreview(target, lang);
      });
    });

    // Bind refresh button clicks
    container.querySelectorAll('.preview-reset-btn').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        let target = btn.dataset.target;
        let lang = btn.dataset.lang;
        window.updateTutorialPreview(target, lang, { run: true });
      });
    });
  }, 200); // 200ms delay lets iframe element fully mount in DOM before we reference it
}

// ==================== ACTIVE TOC HIGHLIGHT ====================
// Updates the ToC sidebar as the user scrolls through chapters.
function initToCHighlight(chapters, tocEl) {
  if (!tocEl) return;
  // Use IntersectionObserver to detect which chapter is currently in view
  let obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      let link = tocEl.querySelector('a[data-slug="' + entry.target.dataset.slug + '"]');
      if (link && entry.isIntersecting) {
        tocEl.querySelectorAll('a').forEach(function (a) { a.classList.remove('toc-active'); });
        link.classList.add('toc-active');
      }
    });
  }, { threshold: 0.3, rootMargin: '-60px 0px -40% 0px' });

  chapters.forEach(function (ch) {
    let el = document.getElementById(ch.slug);
    if (el) obs.observe(el);
  });
}

// ==================== PARTICLES ====================
// Spawns floating particle elements inside the hero section for visual depth.
function spawnParticles(containerId) {
  let container = document.getElementById(containerId);
  if (!container) return;
  for (var i = 0; i < 18; i++) {
    let p = document.createElement('div');
    p.className = 'hero-particle';
    p.style.cssText = [
      'left:' + Math.round(Math.random() * 100) + '%',
      'top:' + Math.round(Math.random() * 100) + '%',
      'width:' + (4 + Math.floor(Math.random() * 8)) + 'px',
      'height:' + (4 + Math.floor(Math.random() * 8)) + 'px',
      'opacity:' + (0.15 + Math.random() * 0.4).toFixed(2),
      'animation-delay:' + (Math.random() * 3).toFixed(1) + 's',
      'animation-duration:' + (3 + Math.random() * 4).toFixed(1) + 's'
    ].join(';');
    container.appendChild(p);
  }
}

// ==================== CHAPTER PAGE RENDERER ====================
// Renders ONE chapter's content + quiz + navigation into `contentArea`.
// Called by goToChapter() — completely replaces previous chapter's DOM.
// `labs`: the chapter's lab records; `progress`: see buildLabStepper in labsteps.js.
function renderChapterPage(chapter, chapters, lesson, nextLesson, goToChapter, labs, progress) {
  let wrap = document.createElement('div');
  if (!chapter) {
    wrap.className = 'chapter-page';
    wrap.innerHTML = '<div class="empty-state">Error: This lesson contains no parseable chapters. Check the markdown formatting.</div>';
    return wrap;
  }
  wrap.className = 'chapter-page' + (chapter.hasAnimlab ? ' has-animlab' : '');
  wrap.id = chapter.slug; // used by ToC scroll tracking

  // ── Chapter info + progress bar ─────────────────────────
  // Always-visible row: "Chapter X of Y", labs done, Demo button, Contents toggle.
  // Below it, the progress bar. Both are filled in by drawLessonProgress.
  let infoBar = document.createElement('div');
  infoBar.className = 'cpb-info';
  infoBar.innerHTML =
    '<span class="cpb-label">' + unitOf(lesson.id) + ' ' + chapter.num + ' of ' + chapters.length + '</span>' +
    '<span class="cpb-pct"></span>';
  // Python and Java lessons: the demo is a real program from the chapter, played step by step.
  // Chapters without one get no button (the old decorative animations taught nothing).
  let isPyLesson = !!(lesson && lesson.id && (lesson.id.startsWith('python') || lesson.id === 'java'));
  let pyDemo = isPyLesson ? pyDemoFor(lesson.id, chapter.title) : null;
  // HTML lessons: a small page that builds itself line by line next to its live preview.
  let isHtmlLesson = !!(lesson && (lesson.id === 'html' || lesson.id === 'css' || lesson.id === 'jscore'));
  let htmlDemo = isHtmlLesson ? htmlDemoFor(lesson.id, chapter.title) : null;
  let newDemo = isPyLesson || isHtmlLesson;
  let openDemo = function () {
    if (isPyLesson) showPythonDemo(pyDemo);
    else if (isHtmlLesson) showHtmlDemo(htmlDemo);
    else showWatchModal(lesson, chapter);
  };
  let demoTitle = pyDemo ? pyDemo.title : htmlDemo ? htmlDemo.title : '';
  let demoBtn = document.createElement('button');
  demoBtn.className = 'cpb-demo-btn';
  demoBtn.textContent = (isPyLesson || (htmlDemo && htmlDemo.js)) ? '🎬 Watch it run' : isHtmlLesson ? '🎬 Watch it build' : '🎬 Demo';
  demoBtn.title = newDemo ? 'Watch a small example from this chapter, step by step' : 'Re-open animated demo';
  demoBtn.onclick = openDemo;
  if (!newDemo || pyDemo || htmlDemo) infoBar.appendChild(demoBtn);
  let tocBtn = document.createElement('button');
  tocBtn.className = 'cpb-toc-btn';
  tocBtn.dataset.toc = '';
  tocBtn.textContent = '📖 Contents';
  tocBtn.addEventListener('click', function () {
    const open = document.querySelector('.lesson-body').classList.toggle('toc-open');
    if (open) document.getElementById('lessonTocWrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  infoBar.appendChild(tocBtn);
  let animLabBtn = document.createElement('button');
  animLabBtn.className = 'cpb-toc-btn';
  animLabBtn.textContent = '🧠 AnimLab';
  animLabBtn.title = 'Step-through visual concept metaphors';
  animLabBtn.onclick = function () { openMetaphorList(); };
  // AnimLab holds JavaScript metaphors and CSS Lab holds CSS animations: show each only where it fits.
  if (!newDemo) infoBar.appendChild(animLabBtn);
  let cssLabBtn = document.createElement('button');
  cssLabBtn.className = 'cpb-toc-btn';
  cssLabBtn.textContent = '🎨 CSS Lab';
  cssLabBtn.title = 'CSS animation sandbox';
  cssLabBtn.onclick = function () { showAnimationLab(lesson, chapter); };
  if (!newDemo) infoBar.appendChild(cssLabBtn);
  wrap.appendChild(infoBar);

  let progBar = document.createElement('div');
  progBar.className = 'chapter-progress-bar';
  let fill = document.createElement('div');
  fill.className = 'cpb-fill';
  progBar.appendChild(fill);
  wrap.appendChild(progBar);

  const note = readyNote(lesson.id);
  if (note) wrap.appendChild(note);

  // ── Chapter content (HTML parsed from markdown) ──────────
  let contentDiv = document.createElement('div');
  contentDiv.className = 'chapter-content-inner';
  if (lesson.id === 'python-summarizer') {
    // The lesson summary page is built from js/data/lessonSummary.js, not from the markdown.
    contentDiv.appendChild(renderLessonSummary());
  } else {
    contentDiv.innerHTML = chapter.html;
  }
  // Highlight animlab / synthesis project sections
  if (chapter.hasAnimlab) {
    contentDiv.querySelectorAll('.section-heading').forEach(function (h3) {
      var txt = h3.textContent || '';
      if (txt.indexOf('Animlab') !== -1 || txt.indexOf('Synthesis Project') !== -1) {
        h3.classList.add('animlab-heading');
      }
    });
  }
  // Challenge links become exercise cards: the question in one line, click to open it.
  if (lesson) {
    contentDiv.querySelectorAll('.challenge-link:not(.animlab-link)').forEach(function (a) {
      var c = findLessonChallenge(getAllChallenges(), a.getAttribute('data-title') || '', lesson.id);
      if (!c) return;
      a.classList.add('ex-card', 'ex-inline');
      if (isChallengePassed(STATE, c.id)) a.classList.add('ex-card-done');
      a.innerHTML = exerciseCardHtml(c, 'Exercise', isChallengePassed(STATE, c.id));
      var versions = versionsOf(trackChallenges(lesson.id), c);
      // A link without a language stands for every version of the task.
      if (versions.length > 1 && a.getAttribute('data-title') !== c.title) a.after(languageRow(versions, null, function (id) { VIEW.trackId = lesson.id; VIEW.challengeId = id; VIEW.lessonId = null; }));
    });
  }
  // Bind challenge link clicks — navigate to matching challenge
  contentDiv.querySelectorAll('.challenge-link').forEach(function (a) {
    a.onclick = function (e) {
      e.preventDefault();
      var title = a.getAttribute('data-title') || '';
      var isAnimlab = a.getAttribute('data-is-animlab') === '1';
      // Find the matching challenge by title
      var challengeId = null;
      var lessonTrack = lesson ? lesson.id : null;
      // Search getAllChallenges from loader for a match
      if (lessonTrack) {
        var all = (typeof getAllChallenges !== 'undefined' ? getAllChallenges : function () { return []; })();
        var match = findLessonChallenge(all, title, lessonTrack);
        if (match) challengeId = match.id;
      }
      if (challengeId) {
        VIEW.trackId = lessonTrack;
        VIEW.challengeId = challengeId;
        VIEW.lessonId = null;
        renderApp();
      } else {
        showToast('🔍 Challenge "' + escHtml(title) + '" not found — check challenges tab');
      }
    };
  });
  // Every lesson: one lab at a time instead of one long page.
  mountPlaygrounds(contentDiv);
  bindLabLinks(contentDiv);
  foldDeeper(contentDiv);
  buildLabStepper(contentDiv, chapter, labs, progress);
  mountRecall(contentDiv, lesson.id);
  wrap.appendChild(contentDiv);

  // ── Key Takeaways section from markdown convention ────────
  var takeawayMatch = chapter.html.match(/<blockquote>\s*<p>\s*\*\*Key [Pp]oints?\*\*[\s\S]*?<\/blockquote>/);
  if (!takeawayMatch) {
    var lines = chapter.html.split('\n');
    var takeawayLines = [];
    var inTakeaway = false;
    for (var ti = 0; ti < lines.length; ti++) {
      var tl = lines[ti].trim();
      if (tl.indexOf('**Key') !== -1 && tl.indexOf('**') !== tl.lastIndexOf('**')) {
        inTakeaway = true;
      }
      if (inTakeaway) {
        takeawayLines.push(lines[ti]);
        if (tl === '' && takeawayLines.length > 2) break;
      }
    }
    if (takeawayLines.length > 1) {
      var takeawayHtml = takeawayLines.join('\n');
      takeawayMatch = { 0: takeawayHtml };
    }
  }
  if (takeawayMatch) {
    var takeawaysDiv = document.createElement('div');
    takeawaysDiv.className = 'chapter-takeaways';
    takeawaysDiv.innerHTML = '<div class="takeaways-title">📌 Key Takeaways</div>' +
      takeawayMatch[0].replace(/^<blockquote>/i, '').replace(/<\/blockquote>$/i, '');
    contentDiv.appendChild(takeawaysDiv);
  }

  // ── Watch button (animated sandbox for each chapter) ──────
  let watchWrap = document.createElement('div');
  watchWrap.style.cssText = 'margin:20px 0;text-align:center';
  let watchBtn = document.createElement('button');
  watchBtn.className = 'btn outline btn-icon';
  watchBtn.innerHTML = demoTitle ? ((isPyLesson || (htmlDemo && htmlDemo.js)) ? '🎬 Watch it run: ' : '🎬 Watch it build: ') + escHtml(demoTitle) : '🎬 Watch Chapter ' + chapterLabel(chapter.title, chapter.num) + ' — Animated Demo';
  watchBtn.style.cssText = 'padding:10px 24px;font-size:14px';
  watchBtn.onclick = openDemo;
  watchWrap.appendChild(watchBtn);
  if (!newDemo || pyDemo || htmlDemo) wrap.appendChild(watchWrap);

  // ── Chapter-specific AnimLab metaphors ────────────────────
  let metaIds = getChapterMetaphors(lesson.id, chapter.num);
  if (metaIds.length > 0) {
    let metaWrap = document.createElement('div');
    metaWrap.style.cssText = 'margin:12px 0;text-align:center;display:flex;gap:8px;justify-content:center;flex-wrap:wrap';
    metaIds.forEach(function (mid) {
      let btn = document.createElement('button');
      btn.className = 'btn outline btn-icon';
      let m = METAPHORS.find(function (x) { return x.id === mid; });
      let metaLabel = (m ? m.icon + ' ' + m.name : '🧠 ' + mid);
      btn.innerHTML = metaLabel;
      btn.style.cssText = 'padding:8px 18px;font-size:13px';
      btn.onclick = function () { openMetaphor(mid); };
      metaWrap.appendChild(btn);
    });
    wrap.appendChild(metaWrap);
  }

  // ── Chapter quizzes ──────────────────────────────────────
  // Inject MCQ quizzes that belong to this chapter
  if (chapter.quizzes && chapter.quizzes.length > 0) {
    let quizSection = document.createElement('div');
    quizSection.className = 'chapter-quiz-section';
    quizSection.innerHTML = '<div class="quiz-section-label">📝 Chapter ' + chapterLabel(chapter.title, chapter.num) + ' Quiz</div>';
    chapter.quizzes.forEach(function (q, qi) {
      // Unique index = chapter index * 10 + local quiz index (avoids id collisions)
      let globalIdx = chapter.index * 10 + qi;
      quizSection.appendChild(renderInlineQuiz(lesson.id, q, globalIdx));
    });
    wrap.appendChild(quizSection);
  }

  // ── Chapter navigation buttons ───────────────────────────
  let navRow = document.createElement('div');
  navRow.className = 'chapter-nav-row';

  // "Previous Chapter" button (hidden on first chapter)
  if (chapter.index > 0) {
    let prevBtn = document.createElement('button');
    prevBtn.className = 'btn outline chapter-nav-btn';
    prevBtn.innerHTML = '← ' + unitOf(lesson.id) + ' ' + (chapter.num - 1);
    prevBtn.onclick = function () { goToChapter(chapter.index - 1); }; // go back one
    navRow.appendChild(prevBtn);
  }

  let isLastChapter = (chapter.index === chapters.length - 1);

  if (!isLastChapter) {
    // "Next Chapter →" button navigates forward in the chapter list
    let nextChBtn = document.createElement('button');
    nextChBtn.className = 'btn primary chapter-nav-btn';
    nextChBtn.innerHTML = 'Next ' + unitOf(lesson.id) + ' → ';
    nextChBtn.onclick = function () { goToChapter(chapter.index + 1); }; // advance one chapter
    navRow.appendChild(nextChBtn);
  } else {
    // Last chapter — show lesson completion options
    let doneLabel = document.createElement('div');
    doneLabel.className = 'chapter-done-label';
    doneLabel.textContent = 'End of ' + lesson.name;
    navRow.appendChild(doneLabel);

    function addDestination(label, lessonId, trackId, primary = false) {
      const button = document.createElement('button');
      button.className = 'btn chapter-nav-btn ' + (primary ? 'primary' : 'outline');
      button.textContent = label;
      button.onclick = function () {
        VIEW.lessonId = lessonId;
        VIEW.trackId = trackId;
        VIEW.chapterIdx = null;
        VIEW.challengeId = null;
        renderApp();
      };
      navRow.appendChild(button);
    }
    if (!isPyLesson || trackChallenges(lesson.id).length) {
      addDestination('🏋️ Start Challenges', null, lesson.id, true);
    }
    if (isPyLesson && lesson.id !== 'java') {
      for (const track of nextPythonTracks(STATE, lesson.id)) {
        addDestination('Next: ' + track.name.replace(/^Python: /, '') + ' →', track.id, null);
      }
      addDestination('Python map', null, null);
    } else if (nextLesson) {
      addDestination('Next: ' + nextLesson.name + ' →', nextLesson.id, null);
    }
  }

  wrap.appendChild(navRow);
  return wrap;
}

/** The challenge a lesson's "→ Challenge: Title" line points to (lesson ids map to legacy track ids). */
function findLessonChallenge(all, title, lessonTrack) {
  if (lessonTrack.startsWith('python-')) {
    return trackChallenges(lessonTrack).find(c => c.title === title) || null;
  }
  var legacy = resolveTrackId(lessonTrack);
  // Language exercises come from the JSON loader; web-track exercises live in CHALLENGES.
  const mine = all.concat(CHALLENGES).filter(function (c) { return c.track === lessonTrack || c.track === legacy || c.id.startsWith(lessonTrack + '-'); });
  const versions = mine.filter(function (c) { return c.alt && c.title.replace(/ \([^()]+\)$/, '') === title; });
  return mine.find(function (c) { return c.title === title; }) || (versions.length ? bestVersion(STATE, versions, goalLanguage(currentGoal()?.id)) : null);
}

// ==================== RENDER LESSON (MAIN ENTRY POINT) ====================
// Creates the full lesson shell: sticky HUD, animated hero, body with ToC + content.
// Uses a CLOSURE over `goToChapter` so chapter navigation swaps only the content area
// without rebuilding the hero or HUD — smooth and fast.
export function renderLesson(lessonId) {
  // reader.css now loads with the main stylesheet (css/style.css), before the theme.
  // lesson XP is persisted in state now

  // A newly opened lesson continues at the learner's last lab (worked out once the chapters load).
  let resume = null;
  if (READER_STATE.lessonId !== lessonId) {
    READER_STATE.lessonId = lessonId;
    READER_STATE.chapterIdx = null;
  }
  // If VIEW.chapterIdx is set (e.g. from sidebar chapter click), jump there
  if (VIEW.chapterIdx !== null && VIEW.chapterIdx !== undefined) {
    READER_STATE.chapterIdx = VIEW.chapterIdx;
    VIEW.chapterIdx = null; // consume it
  }

  let lesson = LESSONS.find(function (l) { return l.id === lessonId; });
  let currentIdx = LESSONS.findIndex(function (l) { return l.id === lessonId; });
  let nextLesson = (currentIdx !== -1 && currentIdx < LESSONS.length - 1)
    ? LESSONS[currentIdx + 1] : null;

  // ── Outer container — fills the panel ───────────────────
  let wrap = document.createElement('div');
  wrap.className = 'lesson-wrap';

  // ── Sticky HUD (progress ring + XP counter) ─────────────
  // Stays at top of panel while user scrolls through chapter content
  let hud = document.createElement('div');
  hud.className = 'lesson-hud';
  hud.id = 'lessonXpHud';
  hud.innerHTML =
    '<div class="hud-left">' +
    '<button class="hud-back-btn" id="lessonBack">← Back</button>' +
    '<button class="hud-back-btn hud-toc-btn" id="lessonTocBtn" aria-controls="lessonTocWrap">📖 Contents</button>' +
    '<span class="hud-lesson-name">' + escHtml(lesson ? lesson.name : '') + '</span>' +
    '</div>' +
    '<div class="hud-right">' +
    '<span class="hud-labs" id="lessonLabCount"></span>' +
    '<div id="lessonProgressRing">' + makeProgressRing(0) + '</div>' +
    '<div class="xp-display">' +
    '<span class="xp-icon">⚡</span>' +
    '<span class="xp-counter">0 XP</span>' +
    '</div>' +
    '</div>';
  wrap.appendChild(hud);

  // ── Animated hero banner ─────────────────────────────────
  // Each lesson has its own gradient color and emoji icon
  let heroGradients = {
    html: 'linear-gradient(135deg,#E44D26,#F16529 50%,#FF8C42)',
    css: 'linear-gradient(135deg,#264de4,#2965f1 50%,#5FA8FF)',
    jscore: 'linear-gradient(135deg,#c79e2c,#F5A623 50%,#FFCE45)',
    ts: 'linear-gradient(135deg,#007ACC,#2965f1)',
    react: 'linear-gradient(135deg,#0d6e8a,#20BDFF)',
    node: 'linear-gradient(135deg,#2d6a2d,#3E863D)',
    vue: 'linear-gradient(135deg,#35495e,#41B883)',
    angular: 'linear-gradient(135deg,#b52e31,#DD0031)',
    polyglot: 'linear-gradient(135deg,#7c3aed,#a855f7)',
    sql: 'linear-gradient(135deg,#003b70,#0072c6)',
    testing: 'linear-gradient(135deg,#c0392b,#e74c3c)',
    devops: 'linear-gradient(135deg,#1a1a2e,#16213e)',
    security: 'linear-gradient(135deg,#2c3e50,#e74c3c)'
  };
  let heroIcons = {
    html: '🌐', css: '🎨', jscore: '⚡', ts: '📘', react: '⚛️', node: '🚀',
    vue: '💚', angular: '🔴', polyglot: '🔀', sql: '🗄️', testing: '🧪', devops: '🐳', security: '🛡️'
  };
  let quizzes = QUIZ_DATA[lessonId] || [];

  let hero = document.createElement('div');
  hero.className = 'lesson-hero';
  hero.style.background = heroGradients[lessonId] || 'linear-gradient(135deg,var(--accent),var(--pass))';
  hero.innerHTML =
    '<div class="hero-glow"></div>' +
    '<div class="hero-content">' +
    '<div class="hero-icon">' + (heroIcons[lessonId] || '📚') + '</div>' +
    '<h1 class="hero-title">' + escHtml(lesson ? lesson.name : '') + '</h1>' +
    '<p class="hero-desc">' + escHtml(lesson ? lesson.desc : '') + '</p>' +
    '<div class="hero-stats">' +
    '<span>📚 ' + quizzes.length + ' Knowledge Checks</span>' +
    '<span>⚡ Up to ' + (quizzes.length * 10) + ' XP</span>' +
    '<span>🔴 Live Editable Code</span>' +
    '</div>' +
    '</div>' +
    '<div class="hero-particles" id="heroParticles"></div>';
  wrap.appendChild(hero);
  // Spawn decorative particles after hero mounts in DOM
  setTimeout(function () { spawnParticles('heroParticles'); }, 80);

  // ── Connectivity Banner (Why am I learning this NOW?) ──────────────────────
  // Find the matching TRACK for this lesson and render its context banner.
  // Shown just below the hero, before any chapter content.
  let matchingTrack = TRACKS.find(function (t) { return t.id === lessonId; });
  if (matchingTrack && matchingTrack.context) {
    let ctx = matchingTrack.context;
    let ctxBanner = document.createElement('div');
    ctxBanner.className = 'lesson-context-banner';
    ctxBanner.innerHTML =
      '<div class="lcb-analogy">' + escHtml(ctx.analogy) + '</div>' +
      '<div class="lcb-row-grid">' +
      '<div class="lcb-cell">' +
      '<div class="lcb-label"><span>🤔</span> Why now?</div>' +
      '<div class="lcb-text">' + escHtml(ctx.why) + '</div>' +
      '</div>' +
      '<div class="lcb-cell">' +
      '<div class="lcb-label"><span>🔗</span> How it connects</div>' +
      '<div class="lcb-text">' + escHtml(ctx.connects) + '</div>' +
      '</div>' +
      '<div class="lcb-cell">' +
      '<div class="lcb-label"><span>➡️</span> What comes next</div>' +
      '<div class="lcb-text">' + escHtml(ctx.leadsTo) + '</div>' +
      '</div>' +
      '<div class="lcb-cell lcb-realworld">' +
      '<div class="lcb-label"><span>🌍</span> Real-world use</div>' +
      '<div class="lcb-text">' + escHtml(ctx.realWorld) + '</div>' +
      '</div>' +
      '</div>';
    wrap.appendChild(ctxBanner);
  }

  // ── Body layout (ToC sidebar + chapter content area) ────
  let body = document.createElement('div');
  body.className = 'lesson-body';
  // Desktop: the Contents list slides away and the lesson takes its space. The choice is remembered.
  const hudToc = hud.querySelector('#lessonTocBtn');
  function setToc(open) {
    body.classList.toggle('toc-closed', !open);
    hudToc.setAttribute('aria-expanded', String(open));
    hudToc.title = open ? 'Hide the chapter list' : 'Show the chapter list';
  }
  let tocOpen = true;
  try { tocOpen = localStorage.getItem(TOC_KEY) !== 'closed'; } catch (e) { /* storage off: start open */ }
  setToc(tocOpen);
  hudToc.onclick = function () {
    tocOpen = !tocOpen;
    setToc(tocOpen);
    try { localStorage.setItem(TOC_KEY, tocOpen ? 'open' : 'closed'); } catch (e) { /* storage off */ }
  };

  let tocWrap = document.createElement('div');
  tocWrap.className = 'lesson-toc-wrap';
  tocWrap.id = 'lessonTocWrap';

  // contentArea is the SWAPPABLE zone — only this div changes when chapters navigate
  let contentArea = document.createElement('div');
  contentArea.className = 'lesson-content-wrap';
  contentArea.id = 'lessonContentArea';

  // Loading state shown while markdown fetches
  contentArea.innerHTML =
    '<div class="lesson-skeleton">' +
    '<div class="skeleton-hero skeleton-shimmer"></div>' +
    '<div class="skeleton-body">' +
    '<div class="skeleton-sidebar">' +
    '<div class="skeleton-sidebar-item skeleton-shimmer"></div>' +
    '<div class="skeleton-sidebar-item skeleton-shimmer"></div>' +
    '<div class="skeleton-sidebar-item skeleton-shimmer"></div>' +
    '<div class="skeleton-sidebar-item skeleton-shimmer"></div>' +
    '</div>' +
    '<div class="skeleton-content">' +
    '<div class="skeleton-line skeleton-shimmer"></div>' +
    '<div class="skeleton-line skeleton-shimmer"></div>' +
    '<div class="skeleton-line skeleton-shimmer"></div>' +
    '<div class="skeleton-line skeleton-shimmer"></div>' +
    '<div class="skeleton-line skeleton-shimmer"></div>' +
    '</div>' +
    '</div>' +
    '</div>';

  body.appendChild(tocWrap);
  body.appendChild(contentArea);
  wrap.appendChild(body);

  // ── Fetch lesson markdown and build chapter navigation ───
  function getChaptersForLesson(lessonId) {
    if (CHAPTER_CACHE[lessonId]) return Promise.resolve(CHAPTER_CACHE[lessonId]);
    return fetchLesson(lessonId).then(function (md) {
      CHAPTER_CACHE[lessonId] = parseChapters(md, lessonId);
      return CHAPTER_CACHE[lessonId];
    });
  }

  getChaptersForLesson(lessonId).then(function (chapters) {

    // Which labs does this lesson have? Read once per visit from the rendered chapters.
    if (!LAB_CACHE[lessonId]) {
      const all = getAllChallenges();
      LAB_CACHE[lessonId] = chapters.map(function (ch) {
        if (lessonId === 'python-summarizer') return []; // a reference page, not a lesson
        const box = document.createElement('template');
        box.innerHTML = ch.html;
        return chapterLabs(box.content, ch, function (title) {
          const c = findLessonChallenge(all, title, lessonId);
          return !c ? [] : c.title === title ? [c] : versionsOf(trackChallenges(lessonId), c);
        });
      });
      saveLabIndex(lessonId, LAB_CACHE[lessonId].flat());
    }
    const labs = LAB_CACHE[lessonId];
    if (READER_STATE.chapterIdx === null) {
      resume = nextLab(STATE, lessonId);
      READER_STATE.chapterIdx = resume ? resume.idx : 0;
    }
    // Coming back from an exercise: open the lab it belongs to.
    if (VIEW.labOf) {
      const lab = labs.flat().find(function (l) { return l.links.includes(VIEW.labOf); });
      if (lab) { resume = lab; READER_STATE.chapterIdx = lab.idx; }
      VIEW.labOf = null;
    }
    // A link from another lesson: open that lab, or the start of that chapter.
    if (VIEW.labLink) {
      const link = VIEW.labLink;
      const lab = labs.flat().find(l => link.endsWith('/') ? l.id.startsWith(link) : l.id === link);
      if (lab) { resume = link.endsWith('/') ? null : lab; READER_STATE.chapterIdx = lab.idx; }
      VIEW.labLink = null;
    }

    // Build the ToC sidebar from the chapter list
    let toc = document.createElement('nav');
    toc.className = 'lesson-toc';
    toc.innerHTML = '<div class="toc-title">📖 Contents</div>';
    let tocList = document.createElement('ul');
    tocList.className = 'toc-list';
    chapters.forEach(function (ch) {
      let li = document.createElement('li');
      li.className = 'toc-item' + (ch.hasAnimlab ? ' toc-animlab' : '');
      let a = document.createElement('a');
      a.href = '#';
      a.dataset.slug = ch.slug;
      a.innerHTML = '<span>' + (ch.hasAnimlab ? '⚗️ ' : '') + escHtml(ch.title) + '</span><span class="toc-mark"></span>';
      // Clicking ToC item navigates to that chapter
      a.onclick = function (e) { e.preventDefault(); body.classList.remove('toc-open'); goToChapter(ch.index); };
      li.appendChild(a);
      tocList.appendChild(li);
    });
    toc.appendChild(tocList);
    tocWrap.appendChild(toc);

    // ── Lab progress: HUD ring, Contents list, ☰ menu and chapter bar ──
    function chapterCounts(ch) { return labCounts(STATE, lessonId, [chapterKey(ch)]); }

    function drawLessonProgress() {
      const all = labCounts(STATE, lessonId);
      const ring = document.getElementById('lessonProgressRing');
      if (ring) ring.innerHTML = makeProgressRing(all ? all.pct : 0);
      const count = document.getElementById('lessonLabCount');
      if (count) count.textContent = all ? all.done + ' of ' + all.total + (unitOf(lessonId) === 'Day' ? ' days' : ' labs') : '';
      tocList.querySelectorAll('.toc-mark').forEach(function (m, i) { m.innerHTML = chapterMark(chapterCounts(chapters[i])); });
      updateSidebarChapters(chapters, lessonId, chapterCounts);
      const here = chapterCounts(chapters[READER_STATE.chapterIdx]);
      const label = contentArea.querySelector('.cpb-pct');
      if (label) label.textContent = here ? lesson.unit ? (here.done ? 'Done' : 'Not done yet') : here.done + ' of ' + here.total + (here.total === 1 ? ' lab' : ' labs') + ' done' : '';
      const fill = contentArea.querySelector('.cpb-fill');
      if (fill) fill.style.width = (here ? here.pct : 0) + '%';
    }

    const progress = {
      unit: lesson && lesson.unit,
      status: function (lab) { return labStatus(STATE, lessonId, lab); },
      mark: function (lab, done) { markLab(STATE, lessonId, lab.id, done); saveProgress(STATE); drawLessonProgress(); },
      open: function (labId) {
        STATE.lastLab = STATE.lastLab || {};
        if (STATE.lastLab[lessonId] === labId) return;
        STATE.lastLab[lessonId] = labId;
        saveProgress(STATE);
      }
    };

    // ── goToChapter: the navigation engine ──────────────────
    // Replaces contentArea's content with the requested chapter page.
    // Does NOT rebuild hero/HUD — only the content zone changes.
    function goToChapter(idx) {
      // Clamp to valid range
      idx = Math.max(0, Math.min(idx, chapters.length - 1));
      READER_STATE.chapterIdx = idx;

      // Highlight active ToC link
      tocList.querySelectorAll('a').forEach(function (a) { a.classList.remove('toc-active'); });
      let activeLink = tocList.querySelector('a[data-slug="' + chapters[idx].slug + '"]');
      if (activeLink) activeLink.classList.add('toc-active');

      // Clear the content area and inject the new chapter page
      contentArea.innerHTML = '';
      let chapterPageEl = renderChapterPage(chapters[idx], chapters, lesson, nextLesson, goToChapter, labs[idx], { ...progress, start: resume && resume.id });
      resume = null;
      contentArea.appendChild(chapterPageEl);
      drawLessonProgress();

      // Initialize live previews (delayed 200ms to allow iframe to mount)
      initPreviewsIn(contentArea);

      // Scroll so the chapter's info row sits just below the sticky HUD.
      let activePanel = document.getElementById('mainPanel') || contentArea.closest('.panel');
      if (activePanel) {
        let hud = document.getElementById('lessonXpHud');
        let hudH = hud ? hud.offsetHeight : 50;
        activePanel.scrollTop += contentArea.getBoundingClientRect().top - activePanel.getBoundingClientRect().top - hudH - 16;
      }
    }

    // Navigate to the current chapter (remembered across re-renders of the same lesson)
    goToChapter(READER_STATE.chapterIdx);

  }).catch(function (err) {
    contentArea.innerHTML =
      '<div class="reader-error">' +
      '<div style="font-size:32px;margin-bottom:8px;">⚠️</div>' +
      '<div style="font-weight:600;margin-bottom:4px;">Failed to load lesson</div>' +
      '<code style="display:block;margin-bottom:16px;font-size:12px;color:var(--text-muted);">' + escHtml(String(err)) + '</code>' +
      '<button class="btn" id="retryLessonBtn">Retry</button>' +
      '</div>';
    var retryBtn = contentArea.querySelector('#retryLessonBtn');
    if (retryBtn) retryBtn.onclick = function () { renderApp(); };
  });

  // ── Back button → exit lesson reader ───────────────────
  setTimeout(function () {
    let back = document.getElementById('lessonBack');
    if (back) back.onclick = function () { VIEW.lessonId = null; renderApp(); };
  }, 0);

  return wrap;
}


function escapeScriptTag(s) {
  return s.replace(/<\/script>/gi, '<\\/script>');
}

export function transpilePythonToJS(code) {
  let js = code.replace(/^[ \t]*#.*$/gm, '');

  let lines = js.split('\n');
  let processedLines = [];

  for (let line of lines) {
    let match = line.match(/^([ \t]*)(.*)$/);
    let indent = match[1] || '';
    let content = match[2] || '';

    let strParts = [];
    let strReplacements = [];
    content = content.replace(/(["'`])(?:(?!\1|\\).|\\.)*\1/g, function (m) {
      let idx = strParts.length;
      strParts.push(m);
      return '\x00STR' + idx + '\x00';
    });

    content = content.replace(/\b and \b/g, ' && ');
    content = content.replace(/\b or \b/g, ' || ');
    content = content.replace(/\bnot(?=\s)/g, '!');

    content = content.replace(/\x00STR(\d+)\x00/g, function (m, idx) {
      return strParts[parseInt(idx)];
    });

    processedLines.push(indent + content);
  }

  js = processedLines.join('\n');

  js = js.replace(/#.*/g, '');
  js = js.replace(/f"([^"]*)"/g, function (m, p1) { return '`' + p1.replace(/\{([^}]+)\}/g, '${$1}') + '`'; });
  js = js.replace(/f'([^']*)'/g, function (m, p1) { return '`' + p1.replace(/\{([^}]+)\}/g, '${$1}') + '`'; });
  js = js.replace(/((?:[\w.]|\([^()]*\))+)\s*\*\*\s*((?:[\w.]|\([^()]*\))+)/g, 'Math.pow($1, $2)');
  js = js.replace(/((?:[\w.]|\([^()]*\))+)\s*\/\/\s*((?:[\w.]|\([^()]*\))+)/g, 'Math.floor($1 / $2)');

  js = js.replace(/^([ \t]*)([a-zA-Z0-9_]+)\s*,\s*([a-zA-Z0-9_]+)\s*,\s*([a-zA-Z0-9_]+)\s*=\s*(.+?)\s*,\s*(.+?)\s*,\s*(.+)$/gm, '$1;[$2, $3, $4] = [$5, $6, $7]');
  js = js.replace(/^([ \t]*)([a-zA-Z0-9_]+)\s*,\s*([a-zA-Z0-9_]+)\s*=\s*(.+?)\s*,\s*(.+)$/gm, '$1;[$2, $3] = [$4, $5]');

  let seenVars = new Set(['print', 'range', 'len', 'int', 'str', 'float', 'bool', 'list', 'dict', 'set', 'tuple', 'type', 'sorted', 'reversed', 'enumerate', 'zip', 'map', 'filter', 'any', 'all', 'sum', 'min', 'max', 'abs', 'round', 'super', 'isinstance', 'hasattr', 'getattr', 'setattr', 'True', 'False', 'None', 'Math']);

  let lines2 = js.split('\n');
  let result = [];
  let indentStack = [0];
  let indentWidth = 4;
  for (let line of lines2) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    let m = line.match(/^([ \t]+)/);
    if (m) { indentWidth = m[1][0] === '\t' ? 1 : m[1].length; break; }
  }

  for (let line of lines2) {
    if (line.trim().length === 0) {
      result.push(line);
      continue;
    }
    let indentMatch = line.match(/^[ \t]*/);
    let indent = indentMatch ? indentMatch[0].length : 0;

    while (indent < indentStack[indentStack.length - 1]) {
      indentStack.pop();
      result.push('}'.padStart(indentStack[indentStack.length - 1] + 1));
    }

    let trimmed = line.trim();

    if (trimmed.startsWith('def ')) {
      line = line.replace(/def\s+([a-zA-Z0-9_]+)\s*\(([^)]*)\)\s*(?:->[^:]+)?\s*:/, function (m, name, args) {
        let cleanArgs = args.replace(/\s*:\s*[a-zA-Z_][a-zA-Z0-9_\[\],\s<>]*?/g, '');
        return 'function ' + name + '(' + cleanArgs + ') {';
      });
      indentStack.push(indent + indentWidth);
    } else if (trimmed.startsWith('elif ')) {
      line = line.replace(/elif\s+(.+)\s*:/, '} else if ($1) {');
      indentStack.push(indent + indentWidth);
    } else if (trimmed.startsWith('else:')) {
      line = line.replace(/else\s*:/, '} else {');
      indentStack.push(indent + indentWidth);
    } else if (trimmed.startsWith('if ')) {
      line = line.replace(/if\s+(.+)\s*:/, 'if ($1) {');
      indentStack.push(indent + indentWidth);
    } else if (trimmed.startsWith('for ')) {
      line = line.replace(/for\s+([a-zA-Z0-9_]+)\s+in\s+(.+)\s*:/, 'for (let $1 of $2) {');
      indentStack.push(indent + indentWidth);
    } else if (trimmed.startsWith('while ')) {
      line = line.replace(/while\s+(.+)\s*:/, 'while ($1) {');
      indentStack.push(indent + indentWidth);
    } else if (/^[a-zA-Z_$][a-zA-Z0-9_$]*\s*=(?![=+\-*/%<>&^|?])/.test(trimmed) && !trimmed.startsWith('function ')) {
      let varName = trimmed.match(/^([a-zA-Z_$][a-zA-Z0-9_$]*)/)[1];
      if (!seenVars.has(varName)) {
        seenVars.add(varName);
        line = line.replace(/^([ \t]*)([a-zA-Z_$][a-zA-Z0-9_$]*)(\s*=)/, '$1let $2$3');
      }
    } else if (trimmed.startsWith('import ') || trimmed.startsWith('from ')) {
      // Comment out python imports so they don't break the JS parser
      line = '// ' + line;
    }

    result.push(line);
  }

  while (indentStack.length > 1) {
    indentStack.pop();
    result.push('}');
  }

  return result.join('\n');
}

export function buildPythonPreview(code) {
  let jsCode = escapeScriptTag(guardLoops(transpilePythonToJS(code)));
  let pyDoc = [
    '<!DOCTYPE html><html><head><style>',
    '.section-label{display:flex;align-items:center;gap:6px;padding:5px 12px;background:#181825;border-bottom:1px solid #313244;font-size:10px;text-transform:uppercase;letter-spacing:0.05em;color:#6c7086;font-family:monospace}',
    '.section-label .dot{width:6px;height:6px;border-radius:50%;display:inline-block}',
    'body{margin:0;padding:0;font-family:monospace;background:#1e1e2e;color:#cdd6f4;font-size:14px;white-space:pre-wrap}',
    '.out{color:#a6e3a1}',
    '.err{color:#f38ba8; background:rgba(243,139,168,0.1); padding:10px; border-radius:8px; display:inline-block; margin-top:8px; border-left:4px solid #f38ba8}',
    '.err-line{background:rgba(243,139,168,0.05); border-radius:6px; padding:8px 10px; margin:8px 0; font-size:12px; border:1px solid rgba(243,139,168,0.2); font-family:monospace; white-space:pre; overflow-x:auto; line-height:1.8}',
    '.err-line-num{color:#6c7086; user-select:none; display:inline-block; width:28px; text-align:right; margin-right:10px}',
    '.mem-title{color:#cdd6f4; font-size:11px; font-weight:600; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:8px; opacity:0.6}',
    '.mem-grid{display:flex; flex-direction:column; gap:6px}',
    '.mem-row{display:flex; align-items:center; gap:10px; padding:6px 10px; background:rgba(24,24,37,0.4); border-radius:10px; border:1px solid #313244}',
    '.mem-pill{display:inline-flex; align-items:center; gap:8px}',
    '.mem-name{color:#f9e2af; font-weight:600; font-size:13px}',
    '.mem-eq{color:#6c7086; font-size:12px}',
    '.mem-type{font-size:9px; opacity:0.5; margin-left:2px}',
    '.mem-val{font-family:monospace; font-size:14px; font-weight:600; padding:3px 14px; border-radius:999px; line-height:1.6}',
    '.mem-val-str{color:#1e1e2e; background:#a6e3a1}',
    '.mem-val-num{color:#1e1e2e; background:#89b4fa}',
    '.mem-val-bool{color:#1e1e2e; background:#fab387}',
    '.mem-val-none{color:#1e1e2e; background:#6c7086}',
    '.mem-val-list{color:#cdd6f4; background:rgba(203,166,247,0.3); border:1px solid #cba6f7; border-radius:8px; padding:3px 10px; display:inline-flex; gap:4px; flex-wrap:wrap}',
    '.mem-val-list-item{background:rgba(203,166,247,0.3); padding:0 8px; border-radius:4px; font-size:12px; line-height:1.8}',
    '.mem-val-set{color:#cdd6f4; background:rgba(203,166,247,0.15); border:1px dashed #cba6f7; border-radius:8px; padding:3px 10px; display:inline-flex; gap:4px; flex-wrap:wrap}',
    '.mem-val-set-item{background:rgba(203,166,247,0.2); padding:0 8px; border-radius:999px; font-size:12px; line-height:1.8}',
    '.mem-val-dict{color:#cdd6f4; background:rgba(249,226,175,0.15); border:1px solid #f9e2af; border-radius:8px; padding:3px 10px; font-size:12px; line-height:1.8}',
    '</style>',
    '<script>',
    '  try { var _ = window.localStorage; } catch(e) {',
    '    Object.defineProperty(window, "localStorage", {',
    '      get: function() { return { getItem: function(){return null}, setItem: function(){}, removeItem: function(){}, clear: function(){} }; }',
    '    });',
    '  }',
    '</script>',
    '</head><body>',
    '<div class="section-label"><span class="dot" style="background:#a6e3a1"></span> Console Output</div>',
    '<div id="output" style="padding:16px;line-height:1.6"></div>',
    '<div class="section-label" style="margin-top:4px"><span class="dot" style="background:#ffd166"></span> Live Memory Visualizer</div>',
    '<div id="memory" style="padding:16px;"><div style="color:#6c7086;font-style:italic">Loading...</div></div>',
    '<script>',
    'window.out=document.getElementById("output");',
    'window.mem=document.getElementById("memory");',
    'function escapeHtml(u){return(u||"").toString().replace(/[&<>"\']/g,function(c){return({\'&\':\'&amp;\',\'<\':\'&lt;\',\'>\':\'&gt;\',\'"\':\'&quot;\',"\'":\'&#39;\'})[c];});}',
    'function fmt(v){if(v===null||v===void 0)return\'<span class=\\"mem-val mem-val-none\\">None</span>\';if(typeof v==="boolean")return\'<span class=\\"mem-val mem-val-bool\\">\'+(v?"True":"False")+\'</span>\';if(typeof v==="string")return\'<span class=\\"mem-val mem-val-str\\">\\"\'+escapeHtml(v)+\'\\"</span>\';if(typeof v==="number")return\'<span class=\\"mem-val mem-val-num\\">\'+v+\'</span>\';if(Array.isArray(v)){var items=v.map(function(i){return\'<span class=\\"mem-val-list-item\\">\'+fmt(i)+\'</span>\'}).join(" ");return\'<span class=\\"mem-val mem-val-list\\">\'+(items||\'<span style=\\"opacity:0.4\\">empty</span>\')+\'</span>\';}if(typeof v==="object"){try{return\'<span class=\\"mem-val mem-val-dict\\">\'+escapeHtml(JSON.stringify(v))+\'</span>\';}catch(e){return\'<span class=\\"mem-val mem-val-dict\\">[Circular]</span>\';}}return\'<span class=\\"mem-val mem-val-num\\">\'+escapeHtml(String(v))+\'</span>\';}',
    'var __startKeys=Object.keys(window);',
    'try{',
    '  var print=function(){var a=Array.from(arguments).map(function(x){return typeof x==="object"?JSON.stringify(x):x});window.out.innerHTML+="<span class=\\"out\\">"+escapeHtml(a.join(" "))+"</span>\\n";};',
    '  Object.defineProperty(Array.prototype,"append",{value:Array.prototype.push});',
    '  Object.defineProperty(Array.prototype,"remove",{value:function(v){var i=this.indexOf(v);if(i>-1)this.splice(i,1);}});',
    '  Object.defineProperty(Set.prototype,"remove",{value:Set.prototype["delete"]});',
    '  var dict=function(x){if(!x)return {};return Array.from(x).reduce(function(o,p){o[p[0]]=p[1];return o;},{});};',
    '  var set=function(x){return new Set(x||[]);};',
    '  var list=function(x){return Array.from(x||[]);};',
    '  var sorted=function(a){return Array.from(a).sort(function(x,y){return x-y;});};',
    '  var sum=function(a){return Array.from(a).reduce(function(s,v){return s+v;},0);};',
    '  Object.defineProperty(Object.prototype,"keys",{value:function(){return Object.keys(this);}});',
    '  Object.defineProperty(Object.prototype,"values",{value:function(){return Object.values(this);}});',
    '  Object.defineProperty(Object.prototype,"items",{value:function(){return Object.entries(this);}});',
    '  Object.defineProperty(Object.prototype,"get",{value:function(k,d){return this.hasOwnProperty(k)?this[k]:d;}});',
    '  ' + jsCode,
    '  var found=false;var memHtml="";',
    '  var __endKeys=Object.keys(window);',
    '  for(var i=0;i<__endKeys.length;i++){',
    '    var k=__endKeys[i];',
    '    if(__startKeys.indexOf(k)!==-1||k.startsWith("__")||k==="print")continue;',
    '    if(typeof window[k]==="function")continue;',
    '    var val=window[k];found=true;',
    '    var valHtml="";var t="object";',
    '    if(val===null||val===undefined){valHtml="<span class=\\"mem-val mem-val-none\\">None</span>";t="NoneType";}',
    '    else if(typeof val==="boolean"){valHtml="<span class=\\"mem-val mem-val-bool\\">"+(val?"True":"False")+"</span>";t="bool";}',
    '    else if(typeof val==="string"){valHtml="<span class=\\"mem-val mem-val-str\\">\\""+escapeHtml(val)+"\\"</span>";t="str";}',
    '    else if(Array.isArray(val)){',
    '      var items=val.map(function(item){return"<span class=\\"mem-val-list-item\\">"+fmt(item)+"</span>"}).join(" ");',
    '      valHtml="<span class=\\"mem-val mem-val-list\\">"+(items||"<span style=\\"opacity:0.4\\">empty</span>")+"</span>";t="list";',
    '    }else if(val instanceof Set){',
    '      var items=Array.from(val).map(function(item){return"<span class=\\"mem-val-set-item\\">"+fmt(item)+"</span>"}).join(" ");',
    '      valHtml="<span class=\\"mem-val mem-val-set\\">"+(items||"<span style=\\"opacity:0.4\\">empty</span>")+"</span>";t="set";',
    '    }else if(typeof val==="object"){',
    '      try{valHtml="<span class=\\"mem-val mem-val-dict\\">"+escapeHtml(JSON.stringify(val))+"</span>";}',
    '      catch(e){valHtml="<span class=\\"mem-val mem-val-dict\\">[Circular]</span>";}',
    '      t="dict";',
    '    }else{',
    '      valHtml="<span class=\\"mem-val mem-val-num\\">"+escapeHtml(String(val))+"</span>";',
    '      t=(typeof val==="number"&&val%1===0)?"int":"float";',
    '    }',
    '    memHtml+="<div class=\\"mem-row\\"><span class=\\"mem-pill\\"><span class=\\"mem-name\\">"+escapeHtml(k)+"</span><span class=\\"mem-type\\">"+escapeHtml(t)+"</span><span class=\\"mem-eq\\">=</span></span>"+valHtml+"</div>";',
    '  }',
    '  window.mem.innerHTML=found?"<div class=\\"mem-title\\">Variables</div><div class=\\"mem-grid\\">"+memHtml+"</div>":"<div style=\\"color:#6c7086;font-style:italic\\">Define a variable to see it here...</div>";',
    '}catch(e){window.out.innerHTML+="<span class=\\"err\\">✖ Error: "+escapeHtml(e.message)+"</span>\\n";}',
    '</script>',
    '<script type=\"module\">',
    'import { loadPyodide } from \"https://cdn.jsdelivr.net/pyodide/v0.26.1/full/pyodide.mjs\";',
    'var __pyCode = ' + JSON.stringify(code) + ';',
    'var __pyLines = __pyCode.split(\"\\n\");',
    'function logOut(text){ window.out.innerHTML += \"<span class=\\\"out\\\">\" + escapeHtml(text) + \"</span>\\n\"; }',
    'function logErr(text){ window.out.innerHTML += \"<span class=\\\"err\\\">\" + escapeHtml(text) + \"</span>\\n\"; }',
    'async function runPython() {',
    '  try {',
    '    let pyodide = await loadPyodide({ stdout: logOut, stderr: logErr });',
    '    window.out.innerHTML = \"\";',
    '    window.mem.innerHTML = \"<div style=\\\"color:#6c7086;font-style:italic\\\">Running code...</div>\";',
    '    await pyodide.runPythonAsync(__pyCode);',
    '    window.out.innerHTML += \"<div style=\\\"color:#a6e3a1; margin-top:8px\\\">✅ Code executed successfully</div>\";',
    '    ',
    '    // Extract variables',
    '    let extractScript = `',
    'import json',
    'def __get_vars():',
    '    res = {}',
    '    for k, v in globals().items():',
    '        if k.startswith(\"__\") or k in [\"json\", \"__get_vars\"]:',
    '            continue',
    '        t = type(v).__name__',
    '        if t in [\"int\", \"float\", \"bool\", \"str\", \"NoneType\"]:',
    '            res[k] = {\"type\": t, \"val\": v}',
    '        elif t == \"list\":',
    '            res[k] = {\"type\": \"list\", \"val\": [str(i) for i in v]}',
    '        elif t == \"set\":',
    '            res[k] = {\"type\": \"set\", \"val\": [str(i) for i in v]}',
    '        elif t == \"dict\":',
    '            res[k] = {\"type\": \"dict\", \"val\": {str(ik): str(iv) for ik, iv in v.items()}}',
    '        else:',
    '            res[k] = {\"type\": t, \"val\": str(v)}',
    '    return json.dumps(res)',
    '__get_vars()',
    '    `;',
    '    let varsJson = await pyodide.runPythonAsync(extractScript);',
    '    let vars = JSON.parse(varsJson);',
    '    let memHtml = \"\";',
    '    let found = false;',
    '    for(let k in vars) {',
    '       found = true;',
    '       let v = vars[k];',
    '       let valHtml = \"\";',
    '       if (v.type === \"NoneType\") { valHtml = \"<span class=\\\"mem-val mem-val-none\\\">None</span>\"; }',
    '       else if (v.type === \"bool\") { valHtml = \"<span class=\\\"mem-val mem-val-bool\\\">\" + (v.val ? \"True\" : \"False\") + \"</span>\"; }',
    '       else if (v.type === \"int\" || v.type === \"float\") { valHtml = \"<span class=\\\"mem-val mem-val-num\\\">\" + escapeHtml(v.val) + \"</span>\"; }',
    '       else if (v.type === \"str\") { valHtml = \"<span class=\\\"mem-val mem-val-str\\\">\\\"\" + escapeHtml(v.val) + \"\\\"</span>\"; }',
    '       else if (v.type === \"list\") {',
    '          let items = v.val.map(function(item){return \"<span class=\\\"mem-val-list-item\\\">\"+escapeHtml(item)+\"</span>\"}).join(\" \");',
    '          valHtml = \"<span class=\\\"mem-val mem-val-list\\\">\" + (items || \"<span style=\\\"opacity:0.4\\\">empty</span>\") + \"</span>\";',
    '       } else if (v.type === \"set\") {',
    '          let items = v.val.map(function(item){return \"<span class=\\\"mem-val-set-item\\\">\"+escapeHtml(item)+\"</span>\"}).join(\" \");',
    '          valHtml = \"<span class=\\\"mem-val mem-val-set\\\">\" + (items || \"<span style=\\\"opacity:0.4\\\">empty</span>\") + \"</span>\";',
    '       } else if (v.type === \"dict\") {',
    '          valHtml = \"<span class=\\\"mem-val mem-val-dict\\\">\" + escapeHtml(JSON.stringify(v.val)) + \"</span>\";',
    '       } else {',
    '          valHtml = \"<span class=\\\"mem-val mem-val-num\\\">\" + escapeHtml(v.val) + \"</span>\";',
    '       }',
    '       memHtml += \"<div class=\\\"mem-row\\\"><span class=\\\"mem-pill\\\"><span class=\\\"mem-name\\\">\" + escapeHtml(k) + \"</span><span class=\\\"mem-type\\\">\" + escapeHtml(v.type) + \"</span><span class=\\\"mem-eq\\\">=</span></span>\" + valHtml + \"</div>\";',
    '    }',
    '    if(found) mem.innerHTML = \"<div class=\\\"mem-title\\\">Variables</div><div class=\\\"mem-grid\\\">\" + memHtml + \"</div>\";',
    '    else mem.innerHTML = \"<div style=\\\"color:#6c7086;font-style:italic\\\">Define a variable to see it visualized here...</div>\";',
    '  } catch (e) {',
    '    let msg = escapeHtml(e.message);',
    '    let html = \"<div class=\\\"err\\\">\";',
    '    let match = e.message.match(/File \\\"<exec>\\\", line (\\d+)/);',
    '    let lineNum = match ? parseInt(match[1], 10) : 0;',
    '    if (lineNum > 0) html += \"⚠ Error at line \" + lineNum + \":<br>\\n\";',
    '    else html += \"⚠ Error:<br>\\n\";',
    '    html += msg + \"</div>\";',
    '    if (lineNum > 0 && __pyLines[lineNum-1]) {',
    '      let start = Math.max(0, lineNum-3);',
    '      let end = Math.min(__pyLines.length, lineNum+2);',
    '      html += \"<div class=\\\"err-line\\\">\";',
    '      for (let i = start; i < end; i++) {',
    '        let num = i + 1;',
    '        let cls = (num === lineNum) ? \" err-mark\" : \"\";',
    '        html += \"<span class=\\\"err-line-num\\\">\" + num + \"</span><span\" + cls + \">\" + escapeHtml(__pyLines[i]) + \"</span>\\n\";',
    '      }',
    '      html += \"</div>\";',
    '    }',
    '    out.innerHTML += html;',
    '    mem.innerHTML = \"<div style=\\\"color:#6c7086;font-style:italic\\\">Fix the error to see memory visualization...</div>\";',
    '  }',
    '}',
    'runPython();',
    '</script></body></html>'
  ].join('\n');
  return pyDoc;
}
