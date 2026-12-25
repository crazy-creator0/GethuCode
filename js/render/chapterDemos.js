/** The demos, comparisons and animations of single lesson chapters. The numbers are the chapters of the lesson, see tests/chapter-demos.test.js. */

import { escHtml } from '../utils/dom.js';

// ==================== CHAPTER DEMOS ====================
// Per-chapter interactive demo configurations.
// Each entry defines: title, language, starter code, controls, and a preview builder.
// If no entry exists for a chapter, the lesson-wide fallback is used.

export const CHAPTER_DEMOS = {
  html: {
    1: {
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
    2: {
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
    3: {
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
    5: {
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
    2: {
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
    6: {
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
    7: {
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
  jscore: {
    2: {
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
    5: {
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
    11: {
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
    8: {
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
  'polyglot-survey': {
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

export function getChapterDemo(lessonId, chapterNum) {
  let lessonDemos = CHAPTER_DEMOS[lessonId];
  if (lessonDemos && lessonDemos[chapterNum]) return lessonDemos[chapterNum];
  let fallback = CHAPTER_FALLBACKS[lessonId] || CHAPTER_FALLBACKS.default;
  return { title: 'Chapter ' + chapterNum + ' Demo', lang: fallback.lang, starterCode: fallback.starterCode, controls: fallback.controls, buildPreview: fallback.buildPreview };
}

// Per-chapter AnimLab metaphor mapping (lessonId → chapterNum → metaphorId[])
export const CHAPTER_METAPHORS = {
  jscore: {
    2: ['variables', 'const-vs-let', 'datatypes'],
    5: ['functions', 'closure'],
    11: ['promises', 'event-loop']
  },
  css: {
    2: ['css-cascade'],
    7: ['css-grid']
  },
  node: {
    4: ['http']
  }
};

export function getChapterMetaphors(lessonId, chapterNum) {
  let lessonMeta = CHAPTER_METAPHORS[lessonId];
  if (lessonMeta && lessonMeta[chapterNum]) return lessonMeta[chapterNum];
  return [];
}

// Per-chapter AnimLab animation mapping (lessonId → chapterNum → animationId[])
// CSS animation IDs reference the ANIMATION_EXPLORER array below.
export const CHAPTER_ANIMATIONS = {
  css: {
    12: ['bounce', 'spin', 'pulse', 'fade', 'flip', 'typing']
  },
  'css-anim': {
    1: ['fade', 'slide'],
    2: ['spin', 'flip'],
    3: ['bounce', 'pulse', 'bounce2d'],
    4: ['bounce', 'spin', 'pulse', 'shake', 'fade', 'wiggle', 'flip', 'slide', 'typing', 'bounce2d'],
    5: ['fade', 'pulse'],
    6: ['typing', 'wiggle', 'shake', 'slide']
  }
};

export function getChapterAnimations(lessonId, chapterNum) {
  let lessonAnims = CHAPTER_ANIMATIONS[lessonId];
  if (lessonAnims && lessonAnims[chapterNum]) return lessonAnims[chapterNum];
  return null; // null = show all
}

// Animation explorer data — each entry is a live demo loaded into the Animation Lab tab
export const ANIMATION_EXPLORER = [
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
