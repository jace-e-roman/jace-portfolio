// Draws the 1200 x 630 link preview pictures in assets/og, one per project plus home.jpg.
// Run: PLAYWRIGHT=/path/to/playwright-core CHROME=/path/to/chrome node src/og.cjs [slug ...]
const fs = require('node:fs'), path = require('node:path'), { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core');
const root = path.join(__dirname, '..'), out = path.join(root, 'assets/og');
const { items } = JSON.parse(fs.readFileSync(path.join(__dirname, 'content.json'), 'utf8'));
const url = p => pathToFileURL(path.join(root, p.split('?')[0])).href;
const esc = s => s.replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;');
const css = `@font-face{font-family:H;src:url(${url('assets/fonts/host-grotesk.woff2')});font-weight:300 800}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:#f3f6fe;color:#182133;font:300 30px/1.3 H;letter-spacing:-.016em;position:relative}
.t{position:absolute;left:64px;top:64px;bottom:60px;width:480px;display:flex;flex-direction:column;justify-content:space-between}h1{font-weight:600;font-size:58px;line-height:1.05;letter-spacing:-.03em}h1.s{font-size:46px}
.g{color:#5d6479}.by{display:flex;align-items:center;gap:14px;font-weight:600;font-size:26px}.by i{width:16px;height:16px;border-radius:50%;background:#ff6a00}
.a{position:absolute;right:56px;top:56px;width:540px;height:518px;border-radius:32px;background:#d9dce4;overflow:hidden;display:grid;place-items:center}
.a img{max-width:480px;max-height:458px;border-radius:12px;box-shadow:0 12px 34px rgba(24,33,51,.22);display:block}.a.p{place-items:start center;padding-top:44px}.a.p img{width:420px;max-width:none;max-height:none;border:5px solid #aab1cc;border-radius:14px}
.a.k{font-weight:600;font-size:46px;line-height:1.35;padding:0 48px;text-align:center}
.h .t{width:900px}.h h1{font-size:104px}.h .r{position:absolute;inset:-40% -20% auto;height:520px;background:conic-gradient(from 90deg at 50% 0,#f3f6fe 8%,#8fd8ff,#a6ecc0,#ffd08a,#ff9ac8,#c9a4ff,#8fd8ff,#f3f6fe 42%);filter:blur(34px);opacity:.75;-webkit-mask:radial-gradient(60% 100% at 50% 0,#000,transparent)}`;
const card = i => {
  const name = i.short || i.title, img = i.art.img || (i.art.imgs || []).at(-1);
  const art = img ? `<div class="a${i.art.type === 'sheets' ? ' p' : ''}"><img src="${url(img)}"></div>` : `<div class="a k">${esc((i.art.keys || []).join(' '))}</div>`;
  return `<body><div class="t"><div><p class="g">${esc(i.tag)}</p><h1 class="${name.length > 24 ? 's' : ''}" style="margin-top:18px">${esc(name)}</h1></div><p class="by"><i></i>Jace E. Roman</p></div>${art}</body>`;
};
const home = '<body class="h"><div class="r"></div><div class="t" style="justify-content:flex-end"><h1>Jace E. Roman</h1><p class="g" style="margin-top:22px;font-size:34px">Software engineer and researcher.<br>Founder of qevora and atomoly.</p></div></body>';
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const only = process.argv.slice(2);
  const jobs = [['home', home], ...items.map(i => [i.slug, card(i)])].filter(([s]) => !only.length || only.includes(s));
  const browser = await chromium.launch({ executablePath: process.env.CHROME });
  const tmp = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'og-'));
  await Promise.all([0, 1, 2, 3].map(async k => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    for (const [slug, html] of jobs.filter((_, n) => n % 4 === k)) {
      const file = path.join(tmp, slug + '.html');
      fs.writeFileSync(file, `<!doctype html><meta charset="utf-8"><style>${css}</style>${html}`);
      await page.goto(pathToFileURL(file).href);
      const bad = await page.evaluate(async () => { await document.fonts.ready; return [...document.images].filter(i => !i.naturalWidth).length; });
      if (bad) throw Error('picture missing for ' + slug);
      await page.screenshot({ path: path.join(out, slug + '.jpg'), type: 'jpeg', quality: 86 });
    }
  }));
  await browser.close();
  console.log(`drew ${jobs.length} previews`);
})();
