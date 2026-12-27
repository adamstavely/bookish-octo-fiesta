// Builds a single self-contained HTML prototype from the IMIN app (index.html + the JSX it loads).
// Usage: node build.mjs <imin-src-dir> <out.html>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const babel = require('@babel/core');

const [, , SRC, OUT] = process.argv;
const rd = (p) => fs.readFileSync(path.join(SRC, p), 'utf8');
const nm = (p) => path.join(path.dirname(new URL(import.meta.url).pathname), 'node_modules', p);
const esc = (s) => s.replace(/<\/script/gi, '<\\/script');

const index = rd('index.html');

// 1. Script order exactly as index.html loads it
const jsx = [...index.matchAll(/<script type="text\/babel" src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const plainJs = [...new Set([...index.matchAll(/<script src="([^"/:]+\.js)"><\/script>/g)].map((m) => m[1]))];

// 2. Compile each JSX file separately (keeps classic-script global semantics, like Babel standalone)
const compile = (src, f) => babel.transformSync(src, {
  filename: f, babelrc: false, configFile: false,
  presets: [[require.resolve('@babel/preset-react'), { runtime: 'classic' }]],
  // Babel standalone (used by index.html) downlevels const/let to var; duplicate top-level names across files rely on that.
  plugins: [require.resolve('@babel/plugin-transform-block-scoping')],
  sourceType: 'script', compact: false, comments: false,
}).code;
const compiled = jsx.map((f) => {
  let code = compile(rd(f), f);
  // The Design system & style guide window iframes style-guide.html; point it at the embedded copy instead
  if (f === 'docs_reader.jsx') {
    const before = code;
    code = code.replace(/src: "style-guide\.html"/, 'srcDoc: window.__sgDoc()');
    if (code === before) throw new Error('style-guide.html iframe not found in docs_reader.jsx');
  }
  return `<script data-src="${f}">\n${esc(code)}\n</script>`;
});

// 2b. Files the app reads at runtime: the docs window fetch()es the two markdown files,
//     and iframes style-guide.html. All are embedded and served from memory.
const sgHtml = rd('style-guide.html');
const sgDeps = [...sgHtml.matchAll(/<script type="text\/babel" src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const missing = sgDeps.filter((d) => !jsx.includes(d));
if (missing.length) throw new Error('style guide needs modules the app does not load: ' + missing);
const sgInline = sgHtml.match(/<script type="text\/babel">([\s\S]*?)<\/script>/)[1];
const sgStyle = sgHtml.match(/<style>[\s\S]*?<\/style>/)[0];
// DESIGN_SYSTEM.md is an index (D-165): the reader fetches every .md file it links, so embed those too (same pattern as useDocBundle)
const dsIndex = rd('DESIGN_SYSTEM.md');
const dsLinked = [...dsIndex.matchAll(/\]\(((?:design-system\/)?[\w./-]+\.md)\)/g)].map((m) => m[1]);
const embedded = {
  files: Object.fromEntries(['DESIGN_SYSTEM.md', 'ds-audit/DECISIONS.md', ...dsLinked].map((f) => [f, rd(f)])),
  sg: { deps: sgDeps, style: sgStyle, script: compile(sgInline, 'style-guide.html') },
};
// JSON inside a <script> block: escape "<" so nothing can close the tag early
const embeddedJson = JSON.stringify(embedded).replace(/</g, '\\u003c');
const runtimeShim = `
(function(){
  var E = JSON.parse(document.getElementById('__embedded').textContent);
  // fetch('DESIGN_SYSTEM.md') etc. → embedded text (works from file://, where fetch can't read local files)
  var realFetch = window.fetch;
  window.fetch = function(input, init){
    var u = typeof input === 'string' ? input : (input && input.url) || '';
    var key = u.replace(/^\\.\\//, '').split(/[?#]/)[0];
    if (Object.prototype.hasOwnProperty.call(E.files, key))
      return Promise.resolve(new Response(E.files[key], {status:200, headers:{'Content-Type':'text/markdown; charset=utf-8'}}));
    return realFetch.apply(this, arguments);
  };
  // style-guide.html, rebuilt from the same inlined styles, React and component code this page already has
  var sgDoc = null;
  window.__sgDoc = function(){
    if (sgDoc) return sgDoc;
    var S = '<scr' + 'ipt>', C = '</scr' + 'ipt>';
    var code = function(name){ var s = document.querySelector('script[data-src="' + name + '"]'); return S + s.textContent + C; };
    var styles = [].map.call(document.querySelectorAll('style[data-share]'), function(s){ return s.outerHTML; }).join('');
    // In a srcdoc frame "#section" links would resolve against the app's URL and load the app inside the frame; scroll instead
    var anchors = S + 'document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href^=\\'#\\']");if(!a)return;var el=document.getElementById(a.getAttribute("href").slice(1));e.preventDefault();if(el)el.scrollIntoView({block:"start"});});window.__resources=parent.__resources;' + C;
    sgDoc = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><title>IMIN · Style guide</title>'
      + styles + E.sg.style + '</head><body><div id="root"></div>' + anchors + code('react') + code('react-dom')
      + E.sg.deps.map(code).join('') + S + E.sg.script + C + '</body></html>';
    return sgDoc;
  };
})();`;

// 3. Assets as data URIs
const b64 = (buf, mime) => `data:${mime};base64,${Buffer.from(buf).toString('base64')}`;
const logo256 = b64(fs.readFileSync(path.join(SRC, 'assets/logo-256.png')), 'image/png');
const logo96 = b64(fs.readFileSync(path.join(SRC, 'assets/logo-96.png')), 'image/png');

// 4. MDI icon font, inlined (woff2 only)
const mdiWoff2 = b64(fs.readFileSync(nm('@mdi/font/fonts/materialdesignicons-webfont.woff2')), 'font/woff2');
let mdiCss = fs.readFileSync(nm('@mdi/font/css/materialdesignicons.min.css'), 'utf8')
  .replace(/@font-face\{[^}]*\}/, `@font-face{font-family:"Material Design Icons";src:url(${mdiWoff2}) format("woff2");font-weight:normal;font-style:normal}`);

// 5. Google Fonts, inlined (latin subset only)
async function googleFonts() {
  const href = index.match(/href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)"/)[1].replace(/&amp;/g, '&');
  const ua = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';
  const css = await (await fetch(href, { headers: { 'User-Agent': ua } })).text();
  const blocks = css.split(/(?=\/\* )/).filter((b) => b.startsWith('/* latin */'));
  const out = [];
  for (const b of blocks) {
    const url = b.match(/url\((https:[^)]+)\)/)[1];
    const buf = await (await fetch(url)).arrayBuffer();
    out.push(b.replace(url, b64(buf, 'font/woff2')));
  }
  return out.join('\n');
}
const fontsCss = await googleFonts();

// Resolve local @imports (tokens.css) inline; drop remote font @imports (already inlined above)
const styles = rd('styles.css')
  .replace(/@import\s+url\(['"]?https:[^)]*\)\s*;/g, '')
  .replace(/@import\s+["']([^"']+\.css)["']\s*;/g, (_, f) => rd(f));
if (/^\s*@import/m.test(styles)) throw new Error('unresolved @import in styles.css');
const react = fs.readFileSync(nm('react/umd/react.production.min.js'), 'utf8');
const reactDom = fs.readFileSync(nm('react-dom/umd/react-dom.production.min.js'), 'utf8');
const thumb = (index.match(/<template id="__bundler_thumbnail"[\s\S]*?<\/template>/) || [''])[0];

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>IMIN — Clickable Prototype</title>
<!-- Standalone build of the IMIN app (index.html + ${jsx.length} JSX modules). Generated ${new Date().toISOString().slice(0, 10)}. No network needed. -->
<link rel="icon" href="${logo96}"/>
<style data-share>${fontsCss}</style>
<style data-share>${mdiCss}</style>
<style data-share>${styles}</style>
<script>window.__resources={logo:${JSON.stringify(logo256)}};</script>
<script data-src="react">${esc(react)}</script>
<script data-src="react-dom">${esc(reactDom)}</script>
<script type="application/json" id="__embedded">${embeddedJson}</script>
<script>${runtimeShim}</script>
</head>
${thumb}
<body>
<div id="root"></div>
${compiled.join('\n')}
${plainJs.map((f) => `<script data-src="${f}">\n${esc(rd(f))}\n</script>`).join('\n')}
<mcaap-onboarding></mcaap-onboarding>
</body>
</html>
`;
fs.writeFileSync(OUT, html);
console.log(`Wrote ${OUT} (${(html.length / 1024 / 1024).toFixed(2)} MB): ${jsx.length} JSX, ${plainJs.length} JS, fonts ${fontsCss ? 'inlined' : 'MISSING'}`);
