#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://cupid.archerlab.dev';
const CANONICAL_ALIASES = require('../config/seo-canonicals.json');
const GUIDES = require('../seo/_guides.json');
const LASTMOD = '2026-10-01';
const TRAFFIC_PAGE_LASTMOD = new Map([
  ['visual-novel-beginner-guide', '2026-08-30'],
  ['multiple-ending-romance-game', '2026-08-30'],
  ['cupid-gameplay-save-guide', '2026-08-30'],
  ['cupid-ending-guide', '2026-10-01'],
  ['cupid-endings-guide-en', '2026-10-01'],
  ['cupid-ai-free-talk-guide', '2026-10-12'],
  ['cupid-ai-chat-guide-en', '2026-10-12'],
  ['cupid-characters', '2026-10-01'],
  ['cupid-jieju-gonglue', '2026-10-01'],
  ['cupid-ziyou-duihua-zhinan', '2026-10-12'],
  ['cupid-renwu-jieshao', '2026-10-01'],
  ['cupid-jieju-gonglue-tw', '2026-10-01'],
  ['cupid-ziyou-duihua-zhinan-tw', '2026-10-12'],
  ['cupid-renwu-jieshao-tw', '2026-10-01']
]);
// Traffic guides published as a KO/EN/zh-CN trio: 3 language entries + x-default.
const TRAFFIC_TRIO_SLUGS = new Set([
  'cupid-ending-guide',
  'cupid-endings-guide-en',
  'cupid-jieju-gonglue',
  'cupid-ai-free-talk-guide',
  'cupid-ai-chat-guide-en',
  'cupid-ziyou-duihua-zhinan',
  'cupid-jieju-gonglue-tw',
  'cupid-ziyou-duihua-zhinan-tw'
]);
// Characters guide: KO + zh-CN pair + x-default.
const TRAFFIC_CHARACTER_SLUGS = new Set(['cupid-characters', 'cupid-renwu-jieshao', 'cupid-renwu-jieshao-tw']);
const trafficAlternates = slug => TRAFFIC_TRIO_SLUGS.has(slug) ? 5 : TRAFFIC_CHARACTER_SLUGS.has(slug) ? 4 : 0;
// Service-guide pages: KO/EN pair + x-default, own app node, dated at publication.
const ABOUT_SLUGS = new Set(['cupid-about', 'cupid-about-en']);
const ABOUT_LASTMOD = '2026-10-02';
// Keyword service-guide pages (about-page layout, one language each, no hreflang cluster).
const KEYWORD_SLUGS = new Set(['cupid-game-free-dating-sim', 'muryo-miyeonsi-yeonae-simulation-game', 'gakuen-renai-game-muryo-guide']);
const errors = [];

const HOME = [
  ['index.html', `${SITE}/`, 'ko'],
  ['index-en.html', `${SITE}/index-en`, 'en'],
  ['index-ja.html', `${SITE}/index-ja`, 'ja'],
  ['index-es.html', `${SITE}/index-es`, 'es'],
  ['index-fr.html', `${SITE}/index-fr`, 'fr'],
  ['index-de.html', `${SITE}/index-de`, 'de'],
  ['index-pt.html', `${SITE}/index-pt`, 'pt'],
  ['index-zh.html', `${SITE}/index-zh`, 'zh-CN'],
  ['index-zh-tw.html', `${SITE}/index-zh-tw`, 'zh-TW']
];

const PRIMARY_SEO_SLUGS = new Set([
  'mianfei-lianai-youxi-wuxu-xiazai',
  'muryo-misinsi-game',
  'free-dating-sim-no-download',
  'gakuen-renai-game-muryo-browser',
  'simulador-citas-gratis',
  'simulation-amour-gratuit',
  'dating-sim-kostenlos',
  'otome-navegador-gratis',
  'muryo-yeonae-sim',
  'cupid-game-online',
  'muryo-renai-sim',
  'juego-citas-online',
  'jeu-drague-en-ligne',
  'dating-spiel-online',
  'jogo-namoro-online-gratis',
  'zaixian-lianai-moni-youxi',
  'browser-misinsi',
  'browser-otome-game',
  'browser-otome-game-ja',
  'otome-navegador',
  'otome-navigateur',
  'browser-otome',
  'visual-novel-romance-gratis',
  'wangyeban-yinv-youxi',
  'ai-yeonae-misinsi-muryo',
  'anime-dating-sim-browser-no-download',
  'bishoujo-galgame-browser-muryo',
  'novela-visual-anime-romance-gratis',
  'visual-novel-romance-anime-gratuit',
  'anime-romance-visual-novel-kostenlos',
  'jogo-de-namoro-anime-navegador-gratis',
  'galgame-wangyeban-mianfei-wan',
  'mianfei-lianai-youxi-wuxu-xiazai-tw',
  'zaixian-lianai-moni-youxi-tw',
  'wangyeban-yinv-youxi-tw',
  'galgame-wangyeban-mianfei-wan-tw'
]);

const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
const capture = (source, pattern) => (source.match(pattern) || [])[1] || '';
const fail = message => errors.push(message);
const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function canonicalize(value) {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === 'object') {
    return Object.keys(value).sort().reduce((result, key) => {
      result[key] = canonicalize(value[key]);
      return result;
    }, {});
  }
  return value;
}

function types(node) {
  return Array.isArray(node?.['@type']) ? node['@type'] : [node?.['@type']].filter(Boolean);
}

const seoFiles = fs.readdirSync(path.join(ROOT, 'seo'))
  .filter(file => file.endsWith('.html'))
  .sort()
  .map(file => [`seo/${file}`, `${SITE}/seo/${file.replace(/\.html$/, '')}`]);

const indexable = [
  ...HOME.map(([file, url, lang]) => ({ file, url, lang, home: true })),
  ...seoFiles.map(([file, url]) => ({ file, url, lang: '', home: false }))
];

if (indexable.length !== 80) fail(`Expected 80 indexable pages, found ${indexable.length}`);

const canonicals = new Set();
let stableGame = '';

for (const page of indexable) {
  const html = read(page.file);
  const charsetIndex = html.search(/<meta\s+charset=/i);
  const charsetOffset = charsetIndex < 0 ? -1 : Buffer.byteLength(html.slice(0, charsetIndex), 'utf8');
  const lang = capture(html, /<html\s+lang="([^"]+)"/i);
  const title = capture(html, /<title>([\s\S]*?)<\/title>/i).trim();
  const description = capture(html, /<meta\s+name="description"\s+content="([^"]+)"/i);
  const aliasTarget = CANONICAL_ALIASES[path.basename(page.file, '.html')];
  const expectedCanonical = aliasTarget ? `${SITE}/seo/${aliasTarget}` : page.url;
  const canonical = capture(html, /<link\s+rel="canonical"\s+href="([^"]+)"/i);
  const robots = capture(html, /<meta\s+name="robots"\s+content="([^"]+)"/i);
  const ogUrl = capture(html, /<meta\s+property="og:url"\s+content="([^"]+)"/i);
  const ogSiteName = capture(html, /<meta\s+property="og:site_name"\s+content="([^"]+)"/i);
  const ogImages = [...html.matchAll(/<meta\s+property="og:image"\s+content="([^"]+)"/gi)];
  const hreflangs = [...html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"/gi)];

  if (charsetOffset < 0 || charsetOffset > 1024) fail(`${page.file}: charset is outside the first 1024 bytes`);
  if (!title) fail(`${page.file}: missing title`);
  if (!description) fail(`${page.file}: missing description`);
  if (canonical !== expectedCanonical) fail(`${page.file}: canonical ${canonical || '(missing)'} does not match ${expectedCanonical}`);
  if (!aliasTarget) {
    if (canonicals.has(canonical)) fail(`${page.file}: duplicate canonical ${canonical}`);
    canonicals.add(canonical);
  } else {
    const target = read(`seo/${aliasTarget}.html`);
    const targetLang = capture(target, /<html\s+lang="([^"]+)"/i);
    if (targetLang !== lang) fail(`${page.file}: canonical target language differs`);
    if (CANONICAL_ALIASES[aliasTarget]) fail(`${page.file}: canonical chain is not allowed`);
    if (!target.includes(`rel="canonical" href="${expectedCanonical}"`)) {
      fail(`${page.file}: canonical target must reference itself`);
    }
  }
  if (!lang) fail(`${page.file}: missing html lang`);
  if (page.lang && lang !== page.lang) fail(`${page.file}: expected lang ${page.lang}, found ${lang}`);
  if (!/index/i.test(robots) || /noindex/i.test(robots)) fail(`${page.file}: page is not indexable`);
  if (ogUrl !== expectedCanonical) fail(`${page.file}: og:url does not match canonical`);
  if (ogSiteName !== 'Cupid') fail(`${page.file}: og:site_name must be Cupid`);
  if (ogImages.length !== 1) fail(`${page.file}: expected one og:image, found ${ogImages.length}`);
  const aboutPage = ABOUT_SLUGS.has(path.basename(page.file, '.html')) || KEYWORD_SLUGS.has(path.basename(page.file, '.html'));
  for (const property of aboutPage ? [] : ['og:image:type', 'og:image:width', 'og:image:height', 'og:image:alt']) {
    if (!html.includes(`property="${property}"`)) fail(`${page.file}: missing ${property}`);
  }
  if (!aboutPage && !html.includes('name="twitter:image:alt"')) fail(`${page.file}: missing twitter:image:alt`);
  if (html.includes('seo-screenshots')) fail(`${page.file}: hidden SEO screenshot section is still present`);
  const trafficPage = TRAFFIC_PAGE_LASTMOD.has(path.basename(page.file, '.html'));
  if (!page.home && !trafficPage && !aboutPage) {
    const ctaPlacements = [...html.matchAll(/data-seo-cta="([^"]+)"/g)].map(match => match[1]);
    const ctaEvents = [...html.matchAll(/seo_cta_click/g)].length;
    if (ctaPlacements.join(',') !== 'top,bottom') fail(`${page.file}: expected tracked top and bottom SEO CTAs`);
    if (ctaEvents !== 2) fail(`${page.file}: expected two seo_cta_click handlers, found ${ctaEvents}`);
  }

  const slug = page.file.startsWith('seo/') ? path.basename(page.file, '.html') : '';
  const expectedAlternates = page.home ? 10 : PRIMARY_SEO_SLUGS.has(slug) ? 10 : KEYWORD_SLUGS.has(slug) ? 0 : ABOUT_SLUGS.has(slug) ? 3 : trafficAlternates(slug);
  if (hreflangs.length !== expectedAlternates) {
    fail(`${page.file}: expected ${expectedAlternates} hreflang entries, found ${hreflangs.length}`);
  }
  if (hreflangs.length && !hreflangs.some(match => match[1] === lang && match[2] === page.url)) {
    fail(`${page.file}: hreflang cluster is missing its self reference`);
  }

  const jsonScripts = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  if (jsonScripts.length !== 1) fail(`${page.file}: expected one JSON-LD block, found ${jsonScripts.length}`);
  for (const match of jsonScripts) {
    let data;
    try {
      data = JSON.parse(match[1]);
    } catch (error) {
      fail(`${page.file}: invalid JSON-LD (${error.message})`);
      continue;
    }
    const graph = data['@graph'] || [data];
    const webPage = graph.find(node => types(node).includes('WebPage'));
    const guide = GUIDES[slug];
    if (guide) {
      if (canonical !== page.url || webPage?.name !== guide.title || webPage?.description !== guide.meta) {
        fail(`${page.file}: independent guide metadata does not match its source`);
      }
      const faq = graph.find(node => types(node).includes('FAQPage'));
      const questions = (faq?.mainEntity || []).map(q => [q.name, q.acceptedAnswer?.text]);
      if (JSON.stringify(questions) !== JSON.stringify(guide.faqs)) fail(`${page.file}: stale FAQ schema`);
      for (const text of [guide.h1, guide.intro, ...guide.sections.flat(), ...guide.faqs.flat()]) {
        const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        if (!html.includes('>' + escaped + '<')) fail(`${page.file}: missing guide content: ${text}`);
      }
    }
    const game = graph.find(node => types(node).includes('VideoGame'));
    if (!webPage || webPage.url !== page.url || webPage['@id'] !== `${page.url}#webpage`) {
      fail(`${page.file}: WebPage schema does not match its canonical URL`);
    }
    if (!game || !types(game).includes('WebApplication')) {
      if (!trafficPage) fail(`${page.file}: game schema must co-type VideoGame and WebApplication`);
      continue;
    }
    if (aboutPage) continue;
    if (game['@id'] !== `${SITE}/#videogame` || game.name !== 'Cupid' || game.url !== `${SITE}/`) {
      fail(`${page.file}: game identity is not stable`);
    }
    if (game.applicationCategory !== 'GameApplication' || game.offers?.price !== 0) {
      fail(`${page.file}: SoftwareApplication fields are invalid`);
    }
    if (game.aggregateRating || game.review) fail(`${page.file}: unverified rating/review must not be emitted`);
    const stableFields = { ...game };
    delete stableFields.description;
    const normalized = JSON.stringify(canonicalize(stableFields));
    if (!stableGame) stableGame = normalized;
    else if (normalized !== stableGame) fail(`${page.file}: game entity conflicts with other pages`);
    if (page.home && !graph.some(node => types(node).includes('WebSite') && node.name === 'Cupid')) {
      fail(`${page.file}: missing Cupid WebSite schema`);
    }
  }
}

// Keep homepage search links aligned with their exact localized landing pages.
const homepageSeoLinks = [
  ['index.html', '웹 미연시', '/seo/web-misinsi'],
  ['index.html', '미연시 무료', '/seo/misinsi-muryo'],
  ['index-ja.html', 'ブラウザ恋愛ゲーム', '/seo/browser-otome-game-ja'],
  ['index-es.html', 'Simulador de citas gratis', '/seo/simulador-citas-gratis'],
  ['index-es.html', 'Otome en navegador', '/seo/otome-navegador'],
  ['index-es.html', 'Juego de citas online', '/seo/juego-citas-online'],
  ['index-fr.html', 'Simulation amoureuse gratuite', '/seo/simulation-amour-gratuit'],
  ['index-fr.html', 'Otome game en français', '/seo/otome-navigateur'],
  ['index-fr.html', 'Jeu de drague en ligne', '/seo/jeu-drague-en-ligne'],
  ['index-de.html', 'Dating Sim kostenlos', '/seo/dating-sim-kostenlos'],
  ['index-de.html', 'Browser Otome Game', '/seo/browser-otome'],
  ['index-de.html', 'Dating Spiel online', '/seo/dating-spiel-online'],
  ['index-pt.html', 'Otome game grátis no navegador', '/seo/otome-navegador-gratis'],
  ['index-pt.html', 'Jogo de namoro online grátis', '/seo/jogo-namoro-online-gratis'],
  ['index-pt.html', 'Visual novel de romance grátis', '/seo/visual-novel-romance-gratis'],
  ['index-zh.html', '免费恋爱游戏 无需下载', '/seo/mianfei-lianai-youxi-wuxu-xiazai'],
  ['index-zh.html', '网页版乙女游戏', '/seo/wangyeban-yinv-youxi'],
  ['index-zh.html', '在线恋爱模拟游戏', '/seo/zaixian-lianai-moni-youxi'],
  ['index-zh-tw.html', '免費戀愛遊戲 無需下載', '/seo/mianfei-lianai-youxi-wuxu-xiazai-tw'],
  ['index-zh-tw.html', '網頁版乙女遊戲', '/seo/wangyeban-yinv-youxi-tw'],
  ['index-zh-tw.html', '線上戀愛模擬遊戲', '/seo/zaixian-lianai-moni-youxi-tw']
];
for (const [file, anchor, expectedHref] of homepageSeoLinks) {
  const html = read(file);
  const match = html.match(new RegExp(`<a\\b[^>]*\\bhref="([^"]+)"[^>]*>\\s*${escapeRegExp(anchor)}\\s*</a>`, 'i'));
  if (!match) fail(`${file}: missing homepage SEO link ${anchor}`);
  else if (match[1] !== expectedHref) fail(`${file}: ${anchor} points to ${match[1]}, expected ${expectedHref}`);
}

const gaSource = read('assets/js/ga.js');
for (const signal of ['sendGAEvent', 'sendGAGameStart', 'sendGAGameMilestone', 'day_2_reached', 'ending_reached']) {
  if (!gaSource.includes(signal)) fail(`assets/js/ga.js: missing ${signal}`);
}
if (!read('assets/js/modules/index.js').includes("sendGAGameStart('new')")) {
  fail('assets/js/modules/index.js: new-game conversion tracking is missing');
}
if (!read('assets/js/modules/GameEngine.js').includes('sendGAGameMilestone(sceneId)')) {
  fail('assets/js/modules/GameEngine.js: progression milestone tracking is missing');
}

const noindexFiles = [
  'game.html', 'game-en.html', 'game-ja.html', 'game-es.html', 'game-fr.html', 'game-de.html', 'game-pt.html', 'game-zh.html', 'game-zh-tw.html',
  'gallery.html', 'gallery-en.html', 'gallery-ja.html', 'gallery-es.html', 'gallery-fr.html', 'gallery-de.html', 'gallery-pt.html', 'gallery-zh.html', 'gallery-zh-tw.html'
];
for (const file of noindexFiles) {
  const html = read(file);
  const robots = capture(html, /<meta\s+name="robots"\s+content="([^"]+)"/i);
  if (!/noindex/i.test(robots) || !/follow/i.test(robots) || /nofollow/i.test(robots)) {
    fail(`${file}: expected noindex, follow`);
  }
}

const robotsTxt = read('robots.txt');
const disallowedPaths = [...robotsTxt.matchAll(/^Disallow:\s*([^\r\n]*)/gm)].map(match => match[1].trim());
// Operational and private API routes are separate from the crawlable HTML shells.
const privateRoutes = new Set(['/cdn-cgi/', '/api/']);
if (disallowedPaths.some(value => value && !privateRoutes.has(value))) fail('robots.txt: noindex pages must remain crawlable');
if (!robotsTxt.includes(`Sitemap: ${SITE}/sitemap.xml`)) fail('robots.txt: missing canonical sitemap URL');

const sitemap = read('sitemap.xml');
const sitemapBlocks = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(match => match[1]);
const sitemapUrls = new Set();
for (const block of sitemapBlocks) {
  const loc = capture(block, /<loc>([^<]+)<\/loc>/);
  const lastmod = capture(block, /<lastmod>([^<]+)<\/lastmod>/);
  const alternates = [...block.matchAll(/<xhtml:link\s+rel="alternate"/g)].length;
  const slug = loc.includes('/seo/') ? loc.split('/').pop() : '';
  const expectedAlternates = HOME.some(([, url]) => url === loc) ? 10 : PRIMARY_SEO_SLUGS.has(slug) ? 10 : KEYWORD_SLUGS.has(slug) ? 0 : ABOUT_SLUGS.has(slug) ? 3 : trafficAlternates(slug);
  if (!loc || sitemapUrls.has(loc)) fail(`sitemap.xml: missing or duplicate loc ${loc}`);
  sitemapUrls.add(loc);
  const expectedLastmod = ABOUT_SLUGS.has(slug) || KEYWORD_SLUGS.has(slug) ? ABOUT_LASTMOD : GUIDES[slug]?.lastmod || TRAFFIC_PAGE_LASTMOD.get(slug) || LASTMOD;
  if (lastmod !== expectedLastmod) fail(`sitemap.xml: ${loc} has stale lastmod ${lastmod}`);
  if (alternates !== expectedAlternates) fail(`sitemap.xml: ${loc} has ${alternates} alternate links`);
}
const expectedUrls = new Set(indexable.map(page => page.url));
for (const slug of Object.keys(GUIDES)) {
  if (!expectedUrls.has(`${SITE}/seo/${slug}`)) fail(`Missing independent SEO guide: ${slug}`);
}
for (const url of expectedUrls) if (!sitemapUrls.has(url)) fail(`sitemap.xml: missing ${url}`);
for (const url of sitemapUrls) if (!expectedUrls.has(url)) fail(`sitemap.xml: unexpected ${url}`);

const notFound = read('404.html');
if (!/noindex/i.test(notFound) || !notFound.includes(`${SITE}/`)) fail('404.html: missing noindex or canonical redirect target');
const headers = read('_headers');
for (const signal of ['https://:project.pages.dev/*', 'https://:version.:project.pages.dev/*', 'X-Robots-Tag: noindex']) {
  if (!headers.includes(signal)) fail(`_headers: missing ${signal}`);
}
if (!/\/\*\.txt\s*\r?\n\s*X-Robots-Tag:\s*noindex\b/i.test(headers)) {
  fail('_headers: deployed text artifacts must be noindex');
}

if (errors.length) {
  console.error(`SEO validation failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`SEO validation passed: ${indexable.length} indexable pages, ${noindexFiles.length} noindex pages, ${sitemapUrls.size} sitemap URLs.`);
