// Builds the site from content.json: index.html, about.html, one page per section and one page per project in projects/.
// Run `node src/build.mjs` after editing content.json or this file. No dependencies.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pics, mark } from './draw.mjs';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const { items, experience, kit } = JSON.parse(read('src/content.json'));
const SITE = 'https://jace.qevora.dev/';
const DESC = 'Jace E. Roman is a Temple University student, computational researcher, and founder of qevora and atomoly.';
const v = p => createHash('sha1').update(read(p)).digest('hex').slice(0, 8);
const esc = s => s.replace(/&(?!\w+;)/g, '&amp;').replace(/"/g, '&quot;');
const strip = s => s.replace(/<[^>]+>/g, '');

const I = (d, extra = '') => `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" ${extra || 'fill="currentColor"'}>${d}</svg>`;
const LINE = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  star: I('<path d="M12 4v16M5 8l14 8M19 8 5 16"/>', LINE),
  linkedin: I('<path fill-rule="evenodd" d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm1.600 7.600V18.500h3V9.600Zm1.500-4.300a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400ZM10.600 9.600V18.500h3v-4.700c0-1.300.5-2.100 1.600-2.100s1.500.8 1.500 2.100v4.700h3v-5.200c0-2.700-1.300-4-3.300-4-1.500 0-2.400.8-2.800 1.500V9.600Z"/>'),
  github: I('<path d="M12 2a10 10 0 0 0-3.160 19.490c.5.090.68-.220.68-.480v-1.700c-2.780.6-3.370-1.340-3.370-1.340-.450-1.160-1.110-1.470-1.110-1.470-.910-.620.070-.610.070-.610 1 .070 1.530 1.030 1.530 1.030.890 1.530 2.340 1.090 2.910.830.090-.650.350-1.090.630-1.340-2.220-.250-4.560-1.110-4.560-4.940 0-1.090.390-1.980 1.030-2.680-.1-.250-.450-1.270.1-2.650 0 0 .840-.270 2.750 1.020a9.560 9.560 0 0 1 5 0c1.910-1.290 2.750-1.020 2.750-1.020.550 1.380.200 2.400.100 2.650.640.700 1.030 1.590 1.030 2.680 0 3.840-2.340 4.690-4.570 4.930.360.310.680.920.680 1.850V21c0 .270.180.580.690.480A10 10 0 0 0 12 2Z"/>'),
  x: I('<path d="M17.700 3h3.300l-7.200 8.200L22.300 21h-6.600l-5.200-6.200L4.600 21H1.300l7.700-8.800L1 3h6.800l4.700 5.700L17.700 3Zm-1.200 16.100h1.800L6.900 4.800H4.900l11.600 14.300Z"/>'),
  scholar: I('<path d="M12 3 1 10l11 7 9-5.730V18h2v-8L12 3ZM5 14.500V18c0 1.700 3.100 3.500 7 3.500s7-1.800 7-3.500v-3.500l-7 4.500-7-4.500Z"/>'),
  paper: I('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>', LINE),
  mail: I('<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="m4 7 8 6 8-6"/>', LINE),
  arrow: I('<path d="M7 17 17 7M9 7h8v8"/>', LINE),
  right: I('<path d="M5 12h14M13 6l6 6-6 6"/>', LINE),
  left: I('<path d="M19 12H5M11 6l-6 6 6 6"/>', LINE),
  copy: I('<rect x="8" y="8" width="12" height="12" rx="2.500"/><path d="M16 8V6.500A2.500 2.500 0 0 0 13.500 4h-7A2.500 2.500 0 0 0 4 6.500v7A2.500 2.500 0 0 0 6.500 16H8"/>', LINE),
  mute: I('<path d="M11 5 6 9H3v6h3l5 4V5ZM16 9.500l5 5M21 9.500l-5 5"/>', LINE),
  sound: I('<path d="M11 5 6 9H3v6h3l5 4V5ZM15.500 9a4.200 4.200 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>', LINE),
  pin: I('<path d="M14.600 2.600 21.400 9.400l-1.700 1.200-1.400-.3-3.500 3.500.2 3.600-1.500 1.500-4-4L4.800 19.600l-.9-.9 4.700-4.700-4-4 1.500-1.500 3.600.2 3.500-3.500-.3-1.400 1.700-1.200Z"/>'),
};
const SOCIAL = [
  ['qevora.news', 'https://jace-e-roman.github.io/', 'paper'],
  ['LinkedIn', 'https://www.linkedin.com/in/jace-e-roman-707403344/', 'linkedin'],
  ['GitHub', 'https://github.com/jace-e-roman', 'github'],
  ['X', 'https://x.com/rom3ndev', 'x'],
  ['Google Scholar', 'https://scholar.google.com/citations?user=FJ5T8KwAAAAJ', 'scholar'],
  ['Zenodo', 'https://zenodo.org/search?q=metadata.creators.person_or_org.name%3A%22Roman%2C%20Jace%20E.%22&amp;l=list&amp;p=1&amp;s=10&amp;sort=bestmatch', 'paper'],
];
const ext = u => /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';
const social = ([label, url, icon]) => `<a class="ilink" href="${url}"${ext(url)}><span class="swap">${ICON[icon]}${ICON.arrow}</span><span class="label">${label}</span></a>`;
const email = a => `<button class="ilink" type="button" data-copy="${a}"><span class="swap">${ICON.mail}${ICON.copy}</span><span class="copy-label">${a}</span></button>`;

// Search tags for a page about one paper: Google Scholar's citation tags, plus the same facts as JSON-LD.
const PERSON = 'https://qevora.dev/about/#jace-e-roman';
const paperHead = (p, i) => [['title', p.title], ['author', 'Roman, Jace E.'], ['author_institution', 'Temple University'], ['author_orcid', '0009-0005-9268-2049'], ['publication_date', p.date.replaceAll('-', '/')], ...(p.doi ? [['doi', p.doi]] : []), ['pdf_url', SITE + p.pdf], ['language', 'en']]
  .map(([k, t]) => `<meta name="citation_${k}" content="${esc(t)}">\n`).join('')
  + `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'ScholarlyArticle', '@id': p.doi ? `https://doi.org/${p.doi}` : `https://qevora.dev/assets/papers/${p.pdf.split('/').pop()}#article`, headline: p.title, name: p.title, abstract: strip(i.paras.join(' ')), author: { '@type': 'Person', '@id': PERSON, name: 'Jace E. Roman', url: 'https://qevora.dev/about/' }, datePublished: p.date, inLanguage: 'en', url: `${SITE}projects/${i.slug}.html`, encoding: { '@type': 'MediaObject', contentUrl: SITE + p.pdf, encodingFormat: 'application/pdf' }, ...(p.doi ? { sameAs: `https://doi.org/${p.doi}` } : {}) }).replace(/</g, '\\u003c')}</script>\n`;

// Link preview pictures come from src/og.cjs. Run it after adding or renaming a project.
function page({ path, title, desc, body, cls = '', schema = '', og = 'home' }) {
  const up = path.includes('/') ? '../' : '';
  const canonical = SITE + (path === 'index.html' ? '' : path);
  // Links and images in content are written from the site root.
  body = body.replace(/(href|src|poster)="(?!https?:|mailto:|#|data:)([^"]+)"/g, (m, a, u) => `${a}="${up}${u}"`);
  writeFileSync(new URL(path, root), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="${path === 'index.html' ? 'profile' : 'article'}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}assets/og/${og}.jpg?v=${createHash('sha1').update(readFileSync(new URL(`assets/og/${og}.jpg`, root))).digest('hex').slice(0, 8)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#fdfdfd">
<link rel="preload" href="${up}assets/fonts/hedvig-serif.woff2" as="font" type="font/woff2" crossorigin>
${schema}<script>(()=>{document.documentElement.classList.add('js')${path === 'index.html' ? ";const to={'#work':'about.html#experience','#contact':'about.html#contact','#about':'about.html','#featured':'featured.html','#creative':'creative.html','#projects':'projects.html','#research':'research.html','#items':'items.html'}[location.hash];if(to)location.replace(to)" : ''}})()</script>
<link rel="icon" href="${up}favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="96x96" href="${up}favicon-96.png">
<link rel="icon" type="image/png" sizes="192x192" href="${up}favicon-192.png">
<link rel="icon" type="image/png" sizes="512x512" href="${up}favicon.png">
<link rel="apple-touch-icon" sizes="180x180" href="${up}apple-touch-icon.png?v=${v('apple-touch-icon.png')}">
<link rel="stylesheet" href="${up}style.css?v=${v('style.css')}">
<link rel="stylesheet" href="${up}theme.css?v=${v('theme.css')}">
</head>
<body class="${cls}">
${body}
<script src="${up}main.js?v=${v('main.js')}" defer></script>
</body>
</html>
`);
}

const footer = `<footer class="wrap foot"><span>Jace E. Roman, Philadelphia</span><nav aria-label="Elsewhere"><a href="https://orcid.org/0009-0005-9268-2049" target="_blank" rel="me noopener">ORCID</a><a href="https://www.instagram.com/jacromanoo/" target="_blank" rel="noopener">Instagram</a><a href="https://qevora.dev" target="_blank" rel="noopener">qevora</a></nav></footer>`;

// ── Cards ──────────────────────────────────────────────────────────────────
// The small copy of a picture made by thumbs.py, or the picture itself when there is none.
const small = (src, w) => {
  const file = src.split('?')[0], from = new URL(file, root); if (file.endsWith('.svg') || !existsSync(from)) return src;
  const t = `assets/t/${file.split('/').pop().replace(/\.\w+$/, '')}-${w}.${createHash('sha1').update(readFileSync(from)).digest('hex').slice(0, 8)}.webp`;
  return existsSync(new URL(t, root)) ? t : src;
};
const pic = (src, lazy) => `<img src="${small(src, 800)}" alt="" decoding="async"${lazy ? ' loading="lazy"' : ''}>`;
const ART = {
  phone: (a, l) => `<span class="phone">${pic(a.img, l)}</span>`,
  duo: (a, l) => `<span class="phone duo">${pic(a.img, l)}</span>`, // a folded iPhone Duo
  fan: (a, l) => a.imgs.map(s => `<span class="win">${pic(s, l)}</span>`).join(''),
  window: (a, l) => `<span class="win">${pic(a.img, l)}</span>`,
  sheets: (a, l) => a.imgs.map(s => `<span class="sheet">${pic(s, l)}</span>`).join(''),
  screens: (a, l) => a.imgs.map(s => `<span class="sheet">${pic(s, l)}</span>`).join(''),
  poster: (a, l) => `<span class="sheet">${pic(a.img, l)}</span>`,
  figure: (a, l) => `<span class="sheet">${pic(a.img, l)}</span>`,
  cover: (a, l) => pic(a.img, l),
  clip: (a, l) => `${pic(a.img, l)}<video src="${a.video}" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>`, // plays while on screen, see main.js
  keys: a => a.keys.map(k => `<span class="cap">${k}</span>`).join(''),
};
const name = i => i.short || i.title;
const card = (i, n) => `<article class="card" data-kind="${i.kind}"${i.featured ? ' data-featured' : ''} style="--i:${n}"><a href="projects/${i.slug}.html" aria-label="${esc(name(i))}"><span class="art art-${i.art.type}" style="aspect-ratio:${i.aspect}">${ART[i.art.type](i.art, n > 5)}</span>${i.pin ? `<span class="pin" title="Pinned">${ICON.pin}</span>` : ''}<span class="go" aria-hidden="true"><span>${esc(name(i))}</span>${ICON.right}</span></a><p class="cap-row"><i>${i.logo ? `<img class="wm" src="${i.logo}" alt="${esc(i.logoFor)}">` : ''}${esc(i.logo ? name(i).replace(i.logoFor, '').trim() : name(i))}</i></p></article>`;

// The flat lay of everyday things: cut-outs placed by hand, numbered, with the names in the caption below.
const flat = [['wide', ''], ['phone', 'p']];
const tall = k => Math.max(...kit.items.flatMap(i => i.pieces.map(p => p[k][1] + p[k][2] * p.h / p.w))).toFixed(0);
// Items are listed in reading order for the wide layout. The phone layout is arranged differently, so it has its own numbers (onPhone).
const num = (w, p = w) => `<b class="num">${w === p ? `<span>${w}</span>` : `<span class="on-w">${w}</span><span class="on-p">${p}</span>`}</b>`;
const piece = (p, i, n, first) => `<${p.link ? `a href="${p.link}"` : 'span'} class="it${p.paper ? ' paper' : ''}" style="--n:${n};${flat.map(([k, s]) => ['x', 'y', 'w'].map((a, j) => `--${s}${a}:${p[k][j]}`).join(';')).join(';')}"><img src="${small(p.img, p.w > 2000 ? 2000 : p.paper ? 800 : 1200)}" alt="${first ? esc(i.name) : ''}" width="${p.w}" height="${p.h}" decoding="async" loading="lazy">${first ? num(n + 1, i.onPhone).replace('<b', `<b aria-hidden="true"${p.num ? ` style="${p.num}"` : ''}`) : ''}</${p.link ? 'a' : 'span'}>`;
const names = (list, on) => `<p class="${on}">${kit.intro} ${list.map(([n, name]) => `<span class="nm">${esc(`${name}.`).replace(/^(\S+)(.*)$/, `<span class="nb">${num(n)} <i>$1</i></span><i>$2</i>`)}</span>`).join(' ')}</p>`;
const flatlay = `<figure class="kit"><div class="flat" style="--h:${tall('wide')};--ph:${tall('phone')}">${kit.items.map((i, n) => i.pieces.map((p, k) => piece(p, i, n, !k)).join('')).join('')}</div><figcaption>${names(kit.items.map((i, n) => [n + 1, i.name]), 'on-w')}${names(kit.items.map(i => [i.onPhone, i.name]).sort((a, b) => a[0] - b[0]), 'on-p')}<p class="note">${kit.note.map(t => `<i>${t}</i>`).join(' ')}</p></figcaption></figure>`;

// Every section has its own page, linked from the bar at the top. The home page is only the intro.
const SECTIONS = [
  ['featured', 'Featured', 'The work to start with.', i => i.featured],
  ['creative', 'Creative direction', 'Films, posters and marks, mostly for qevora and atomoly.', i => i.kind === 'creative'],
  ['projects', 'Projects', 'Things I have built, in software and in hardware.', i => i.kind === 'project'],
  ['research', 'Research', 'Papers and posters, each with its pages.', i => i.kind === 'research'],
  ['items', 'My life outside work', 'My life outside work.'],
];

// The page's voice: words that arrive one by one, phrases that end in a picture, and the bar at the bottom.
const BALL = mark(read('assets/qevora-ball.svg'));
const words = s => s.split(' ').map((w, n) => `<span class="w" style="--i:${n}">${w}</span>`).join(' ');
const say = ([label, url, pic], n = 0) => { const w = label.split(' '), last = w.pop(); return `<a class="say${label.startsWith('&amp;') ? ' and' : ''}" href="${url}"${ext(url)} style="--i:${n}">${w.length ? `<b>${w.join(' ')} </b>` : ''}<span class="nb"><b>${last}</b>${pics[pic]}</span></a>`; };
const stay = (lead, label, url, pic) => `<div class="stay"><p><span>${lead}</span> <a class="btn" href="${url}">${label}${pics[pic]}</a></p></div>`;
const top = s => `<a class="home-link" href="index.html" aria-label="Home">${BALL}</a>\n<h1>${words(s)}</h1>`;
const HI = 'Hi, I’m Jace, a software engineer &amp; researcher. Student @ Temple University';
const link = k => SOCIAL.find(s => s[2] === k || s[0] === k)[1];
const PHRASES = [
  ['Founder of qevora', 'https://qevora.dev/about/', 'qevora'], ['&amp;&nbsp;atomoly', 'https://atomoly.qevora.dev', 'atomoly'],
  ['previous intern @ UPenn Engineering', 'https://www.seas.upenn.edu', 'upenn'], ['&amp;&nbsp;Temple Hospital', 'https://www.templehealth.org', 'temple'],
  ['the featured work', 'featured.html', 'featured'], ['the creative direction', 'creative.html', 'creative'], ['the projects', 'projects.html', 'projects'], ['the research', 'research.html', 'research'], ['my life outside work', 'items.html', 'items'],
  ['about me (work experience)', 'about.html', 'about'], ['the LinkedIn', link('linkedin'), 'linkedin'], ['the code on GitHub', link('github'), 'github'], ['the citations', link('scholar'), 'googlescholar'],
  ['the qevora.news', link('qevora.news'), 'news'], ['the posts on X', link('x'), 'x'], ['the preprints', link('Zenodo'), 'zenodo'], ['the ORCID', 'https://orcid.org/0009-0005-9268-2049', 'orcid'], ['the Instagram', 'https://www.instagram.com/jacromanoo/', 'instagram'],
];
const works = list => `<div id="feed" class="rise">${list.map(card).join('\n')}</div>`;
// The picture for a project's link comes from where it leads.
const linkPic = u => /\.pdf/.test(u) ? 'research' : /github\.com/.test(u) ? 'github' : /zenodo/.test(u) ? 'zenodo' : /atomoly/.test(u) ? 'atomoly' : /qevora\.dev/.test(u) ? 'qevora' : 'open';

page({
  path: 'index.html', title: 'Jace E. Roman', desc: DESC, cls: 'front',
  schema: `<script type="application/ld+json">\n${read('src/schema.json')}</script>\n`,
  body: `<main>
<section class="talk">
${top(HI)}
<nav class="list" aria-label="Jace’s work and links">
${PHRASES.map((p, n) => say(p, n + HI.split(' ').length + 1)).join('\n')}
</nav>
</section>
<section class="things later" aria-label="My life outside work">
<div class="talk"><h2>${words(SECTIONS.at(-1)[2].replace(/\.$/, ''))}</h2></div>
<div class="wrap index"><div id="feed">${flatlay}</div></div>
</section>
${stay('Open to internships', 'Email me', 'mailto:jace.roman@temple.edu', 'email')}
</main>
${footer}`,
});

// ── Section pages ──────────────────────────────────────────────────────────
SECTIONS.forEach(([key, label, line, has]) => page({
  path: `${key}.html`, title: `${label} · Jace E. Roman`, desc: has ? line : kit.intro, cls: 'works',
  body: `<main>
<section class="talk">
${top(line.replace(/\.$/, ''))}
</section>
<section class="wrap index" aria-label="${label}">
${has ? works(items.filter(has)) : `<div id="feed" class="rise">${flatlay}</div>`}
</section>
<nav class="list more" aria-label="More">${PHRASES.filter(p => /^\w+\.html$/.test(p[1]) && p[1] !== `${key}.html`).map(p => say(p)).join(' ')}</nav>
${stay('Back to', 'Home', 'index.html', 'home')}
</main>
${footer}`,
}));

// ── Project pages ──────────────────────────────────────────────────────────
items.forEach((i, n) => {
  const next = items[(n + 1) % items.length];
  const paper = i.kind === 'research', creative = i.kind === 'creative';
  const [home, section] = SECTIONS.slice(1).find(s => s[3]?.(i));
  const tall = i.images.length && i.images[0].h > i.images[0].w;
  const shots = i.images.map((m, k) => m.video ? `<div class="shot player"><video src="${m.video}" poster="${m.src}" width="${m.w}" height="${m.h}" controls autoplay muted loop playsinline aria-label="${esc(m.alt)}"></video>${m.sound ? `<button class="sound" type="button" aria-pressed="false" hidden>${ICON.mute}${ICON.sound}<span>Sound off</span></button>` : ''}</div>` : `<a class="shot${tall && m.w > m.h ? ' open' : ''}" href="${m.src}" data-zoom><img src="${small(m.src, 1800)}" alt="${esc(m.alt)}" width="${m.w}" height="${m.h}" decoding="async"${k > 1 ? ' loading="lazy"' : ''}></a>`).join('');
  const what = i.slug === 'hemodyn-ai-v2' ? 'Poster' : 'Pages';
  page({
    path: `projects/${i.slug}.html`, title: `${name(i)} · Jace E. Roman`, desc: strip(i.paras[0]).slice(0, 180).replace(/\s\S*$/, '…'), cls: 'detail', og: i.slug, schema: i.paper ? paperHead(i.paper, i) : '',
    body: `<main>
<section class="talk">
${top(esc(i.title))}
<p class="role rise">${i.tag}</p>
${i.paras.map(p => `<p class="rise">${p}</p>`).join('\n')}
${i.links.length || i.pdf ? `<div class="list small rise">${[...(i.pdf ? [[what === 'Poster' ? 'Open the poster PDF' : 'Open the full PDF', i.pdf]] : []), ...i.links].map(([label, u]) => say([label, u, linkPic(u)])).join(' ')}</div>` : ''}
${i.stack.length ? `<ul class="stack rise" aria-label="Skills and tools">${i.stack.map(s => `<li>${s}</li>`).join('')}</ul>` : ''}
</section>
${shots ? `<section class="wrap shots rise ${paper && tall ? 'pages' : tall && !creative ? 'phones' : i.images.length === 1 ? 'single' : i.trio ? 'trio' : 'wide'}${creative && i.images[0].w / i.images[0].h < 1.3 ? ' square' : ''}" aria-label="${paper ? what : creative ? (i.images[0].video ? 'Film' : 'Artwork') : 'Screenshots'}">${shots}</section>` : ''}
${i.credits ? `<section class="wrap credits rise" aria-label="Credits">${i.credits.map(c => `<p>${c}</p>`).join('')}</section>` : ''}
<nav class="list more" aria-label="Next project">${say([`Next, ${esc(name(next))}`, `projects/${next.slug}.html`, 'next'])}</nav>
${stay('Back to', section, `${home}.html`, home)}
</main>
${footer}`,
  });
});

// ── About ──────────────────────────────────────────────────────────────────
page({
  path: 'about.html', title: 'About · Jace E. Roman', desc: DESC, cls: 'detail',
  body: `<main>
<section class="talk">
${top('A little bit about me')}
<p class="role rise">Software engineer, computational researcher and rowing athlete</p>
<p class="rise">Health Professions Major, Applied Ai Minor @TempleUni. Research, code, row. Repeat.</p>
<p class="rise">I’m the founder of <a class="brand" href="https://qevora.dev/about/"><img src="assets/qevora-ball.svg" alt="">qevora</a>, where I’m building qevora Studio, a native macOS research app that brings sources, Ai agents, code and writing into one workspace.</p>
<p class="rise">I’m a software engineer and medicine undergrad at <a href="https://temple.edu" target="_blank" rel="noopener">Temple University</a>. I built <a href="projects/hemodyn-ai-v2.html">HemoDyn</a>, a physics-guided machine learning framework for early prediction of hemodynamic changes across progressive arterial stenosis.</p>
<p class="rise">I’ve shadowed radiation oncology at <a href="https://www.templehealth.org" target="_blank" rel="noopener">Temple Hospital</a> and spent my most recent summer at <a href="https://www.seas.upenn.edu/" target="_blank" rel="noopener">UPenn Engineering &amp; Applied Sciences</a>.</p>
<p class="rise">I learned Ai by trial and error, building real software with it until I knew what it does well and where it fails. Most people use it to get answers. I use it to design, build, test and ship working products.</p>
<p class="rise">I’m looking for software engineering internships and entry-level roles, plus health care shadowing in any specialty, including administration.</p>
<h2 class="rise">Outside of work</h2>
<dl class="facts rise"><div><dt>Community service</dt><dd>206.93 hours</dd></div><div><dt>Research</dt><dd>~446 hours</dd></div><div><dt>Drawing</dt><dd>2M+ views on TikTok</dd></div><div><dt>Overwatch, competitively</dt><dd>600+ hours</dd></div></dl>
<h2 id="experience" class="rise">Experience</h2>
<ol class="exp rise">${experience.map(e => `<li><img src="${e.icon}" alt="" width="20" height="20" loading="lazy"><div><h3>${esc(e.org)} <span class="when">${e.dates.endsWith('-') ? `<span aria-hidden="true">${e.dates}</span><span class="sr">${e.dates.slice(0, -1)} to present</span>` : e.dates}</span></h3><p class="what">${esc(e.role)}</p><p>${esc(e.text)}</p></div></li>`).join('')}</ol>
<h2 id="contact" class="rise">Contact</h2>
<p class="rise">Feel free to reach out about anything :)</p>
<div class="ilinks rise">${email('jace.roman@temple.edu')}
${email('jace@qevora.dev')}</div>
<nav class="list small rise" aria-label="Elsewhere">${PHRASES.slice(4).filter(p => /^https/.test(p[1])).map(p => say(p)).join(' ')}</nav>
</section>
${stay('Back to', 'Home', 'index.html', 'home')}
</main>
${footer}`,
});

const urls = ['', 'about.html', ...SECTIONS.map(([k]) => `${k}.html`), ...items.map(i => `projects/${i.slug}.html`)];
writeFileSync(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`built ${urls.length} pages`);
