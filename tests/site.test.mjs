// Checks on the build output (dist/). Run `npm run build` first.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { parse } from 'yaml';
import { notice } from '../scripts/notice.mjs';
import { selectListed } from '../src/lib/listed.mjs';

const root = path.resolve(import.meta.dirname ?? path.dirname(new URL(import.meta.url).pathname), '..');
const dist = path.join(root, 'dist');
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(dist);
const pages = files.filter((f) => f.endsWith('.html')).map((f) => ({ f: path.relative(dist, f), html: readFileSync(f, 'utf8') }))
  .filter((p) => !p.html.includes('http-equiv="refresh"')); // skip redirects
const every = (c) => readdirSync(path.join(root, 'content', c)).map((f) => ({ id: f.replace(/\.yaml$/, ''), ...parse(readFileSync(path.join(root, 'content', c, f), 'utf8')) }));
const KINDS = ['papers', 'methods', 'tools', 'datasets', 'figures', 'usages', 'workflows', 'guides'];
const listed = selectListed(Object.fromEntries(KINDS.map((c) => [c, every(c)])));
/** Only what appears on the site */
const yaml = (c) => every(c).filter((e) => listed[c].has(e.id));
const html = (p) => readFileSync(path.join(dist, p, 'index.html'), 'utf8');
const LANGS = ['', 'ja/']; // English at the root, Japanese at /ja/
const english = new Map(readdirSync(path.join(root, 'content/en')).flatMap((f) => Object.entries(parse(readFileSync(path.join(root, 'content/en', f), 'utf8')))));
const JA = /[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]/;

test('internal links and anchors work', () => {
  const ids = new Map(pages.map((p) => [p.f, new Set([...p.html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
  const broken = [];
  for (const { f, html: h } of pages)
    for (const [, raw] of h.matchAll(/\shref="([^"]+)"/g)) {
      if (/^(https?:|data:|mailto:)/.test(raw)) continue;
      const u = new URL(raw.replaceAll('&amp;', '&'), `http://x/${f.replace(/index\.html$/, '')}`);
      let target = path.join(dist, decodeURIComponent(u.pathname));
      if (existsSync(target) && statSync(target).isDirectory()) target = path.join(target, 'index.html');
      if (!existsSync(target)) broken.push(`${f} -> ${raw}`);
      else if (u.hash && !ids.get(path.relative(dist, target))?.has(decodeURIComponent(u.hash.slice(1)))) broken.push(`${f} -> ${raw} (no such anchor)`);
    }
  assert.deepEqual(broken, []);
});

test('only figures with a guide are published', () => {
  assert.ok(listed.figures.size > 0);
  for (const f of every('figures')) {
    assert.equal(listed.figures.has(f.id), every('guides').some((g) => g.figure === f.id), f.id);
    if (!listed.figures.has(f.id)) assert.deepEqual(files.filter((x) => x.includes(f.id)).map((x) => path.relative(dist, x)), []);
  }
  for (const c of KINDS) for (const e of every(c)) if (!listed[c].has(e.id)) assert.ok(!existsSync(path.join(dist, c, e.id)), `${c}/${e.id}`);
  assert.equal(files.filter((f) => f.includes('/made/')).length, yaml('guides').length);
});

test('usages appear on both method and paper pages', () => {
  for (const l of LANGS) {
    for (const u of yaml('usages')) {
      assert.ok(html(`${l}methods/${u.method}`).includes(`id="${u.paper}"`), u.id);
      assert.ok(html(`${l}papers/${u.paper}`).includes(`id="${u.method}"`), u.id);
    }
    for (const c of ['papers', 'methods', 'figures', 'datasets', 'tools'])
      for (const e of yaml(c)) assert.ok(existsSync(path.join(dist, l, c, e.id, 'index.html')), `${l}${c}/${e.id}`);
  }
});

test('pages describe how to make a similar figure and do not grade the paper', () => {
  const ng = /再現|再解析|検証|相違|未比較|[Rr]eproduc(?!tive)|[Rr]eanaly[sz]|[Vv]erif(y|ied|ication)/;
  // Quotes, code and descriptions of what the paper itself did are not checked
  const strip = (s) => s.replace(/<blockquote[\s\S]*?<\/blockquote>/g, '').replace(/<pre[\s\S]*?<\/pre>/g, '');
  const all = ['papers', 'usages'].flatMap((c) => [...JSON.stringify(yaml(c)).matchAll(/"((?:[^"\\\\]|\\\\.)*)"/g)].map((m) => m[1]));
  const own = all.flatMap((x) => [x, english.get(x) ?? x]).filter((x) => ng.test(x));
  for (const { f, html: h } of pages) {
    let s = strip(h);
    for (const x of own) s = s.replaceAll(x, '');
    assert.ok(!ng.test(s), `${f}: ${s.match(new RegExp(`.{0,60}(${ng.source}).{0,40}`))?.[0]}`);
  }
  // These pages say that the content is written by AI and mostly not reviewed
  for (const p of ['about', 'terms']) {
    assert.match(html(p), /written by AI/);
    assert.match(html(`ja/${p}`), /AI が作成し/);
  }
});

test('every page has its own title, a description and one h1', () => {
  const titles = new Set();
  for (const { f, html: h } of pages) {
    const t = h.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(t && !titles.has(t), `${f}: missing or duplicate title`);
    titles.add(t);
    assert.equal((h.match(/<h1[\s>]/g) ?? []).length, 1, `${f}: h1`);
    assert.ok(/<meta name="description" content="[^"]+"/.test(h), f);
    for (const [, json] of h.matchAll(/<script type="application\/ld\+json">(.+?)<\/script>/gs)) JSON.parse(json);
  }
});

test('local and preview builds are not indexed', { skip: process.env.PUBLIC_RELEASE === 'true' }, () => {
  for (const { f, html: h } of pages) assert.ok(h.includes('<meta name="robots" content="noindex"'), f);
  assert.match(readFileSync(path.join(dist, 'robots.txt'), 'utf8'), /Disallow: \//);
});

test('original figures are CC BY or CC0 and carry source and license', () => {
  const figs = yaml('figures').filter((f) => f.image);
  const papers = new Map(yaml('papers').map((p) => [p.id, p]));
  for (const f of figs) {
    assert.match(f.license, /^CC (BY|0)/, f.id);
    assert.equal(f.license, papers.get(f.paper).license, `${f.id}: license differs from the paper`);
    const h = html(`figures/${f.id}`);
    assert.ok(h.includes(`src="/figures/panel/${f.id}.webp"`) && h.includes(`https://doi.org/${papers.get(f.paper).doi}`) && h.includes('creativecommons.org/'), f.id);
  }
  const known = new Set([...figs.map((f) => `/figures/panel/${f.id}.webp`), ...yaml('guides').map((g) => g.image.src), '/developer.webp']);
  for (const { f, html: h } of pages)
    for (const [tag] of h.matchAll(/<img\s[^>]*>/g)) {
      if (tag.includes('id="lb-img"')) continue;
      assert.ok(known.has(tag.match(/src="([^"]+)"/)?.[1]), `${f}: unregistered image ${tag}`);
      assert.match(tag, /alt="[^"]+"/, f);
    }
  assert.deepEqual(files.filter((f) => f.includes('/figures/panel/')).length, figs.length);
  assert.equal(readFileSync(path.join(root, 'NOTICE.md'), 'utf8'), notice(), 'NOTICE.md is out of date. Run: npm run notice');
});

test('figure pages show the guide first', () => {
  const guides = new Map(yaml('guides').map((g) => [g.figure, g]));
  for (const l of LANGS) for (const f of yaml('figures')) {
    assert.match(html(l), new RegExp(`<a class="figimg figimg-card" href="/${l}figures/${f.id}/"`), f.id);
    const h = html(`${l}figures/${f.id}`);
    const at = h.indexOf('id="similar-figure"');
    assert.ok(at > 0 && at < h.indexOf('data-zoom'), f.id);
    const block = h.slice(at, h.indexOf('</section>', at));
    const say = (s) => (l ? s : english.get(s) ?? s);
    for (const s of [guides.get(f.id).intro, ...guides.get(f.id).differences]) assert.ok(block.replaceAll('&#39;', "'").includes(say(s)), `${f.id}: ${s}`);
    assert.ok(block.includes('href="#how-to-make"'), f.id);
  }
});


test('every page exists in English and Japanese and links to the other', () => {
  const all = new Set(pages.map((p) => p.f));
  for (const { f, html: h } of pages) {
    if (f === '404.html') continue;
    const bare = f.replace(/^ja\//, '');
    assert.ok(all.has(bare) && all.has(`ja/${bare}`), f);
    const url = bare.replace(/index\.html$/, '');
    const box = h.match(/<p class="lang"[\s\S]*?<\/p>/)?.[0] ?? '';
    assert.ok(box.includes(`href="/${url}"`) && box.includes(`href="/ja/${url}"`), f);
    assert.ok(h.includes(`<html lang="${f === bare ? 'en' : 'ja'}"`), f);
  }
});

test('English pages have no Japanese, and Japanese pages link to Japanese pages', () => {
  for (const { f, html: h } of pages) {
    const s = h.replace(/<p class="lang"[\s\S]*?<\/p>/, '').replace(/<span class="muted" lang="ja"[^>]*>是枝 達也<\/span>/, ''); // the developer's name in Japanese
    if (!f.startsWith('ja/')) assert.ok(!JA.test(s), `${f}: ${s.match(/.{0,40}[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef].{0,40}/)?.[0]}`);
    else for (const [, u] of s.matchAll(/<a [^>]*?href="(\/[^"]*)"/g)) assert.ok(/^\/(ja|figures\/panel)\//.test(u), `${f} -> ${u}`);
  }
  for (const f of files.filter((x) => /\.(json|csv|txt|R|py|qmd)$/.test(x) && !path.relative(dist, x).startsWith('ja/'))) assert.ok(!JA.test(readFileSync(f, 'utf8')), path.relative(dist, f));
});

test('the developer is named in the footer, on About and on figure pages, with one link target', () => {
  const places = (h, PROFILE) => [...h.matchAll(/<a [^>]*data-profile="([^"]+)"[^>]*>/g)].map(([tag, place]) => { assert.ok(tag.includes(`href="${PROFILE}"`), tag); return place; }).sort();
  for (const { f, html: h } of pages) {
    const want = /^(ja\/)?about\//.test(f) ? ['about', 'footer'] : /^(ja\/)?figures\//.test(f) ? ['figure', 'footer'] : ['footer'];
    const PROFILE = `https://sde-lab.com/${f.startsWith('ja/') ? '' : 'en/'}profile/`;
    assert.deepEqual(places(h, PROFILE), want, f);
    // Every link to the SDE Lab website goes to the language of the page
    for (const [, u] of h.matchAll(/<a [^>]*?href="https:\/\/sde-lab\.com\/([^"]*)"/g)) assert.equal(u.startsWith('en/'), !f.startsWith('ja/'), `${f} -> ${u}`);
    assert.equal(h.split(PROFILE).length - 1, want.length, `${f}: a profile link without data-profile`);
  }
});

test('no unused translations', () => {
  const used = new Set();
  const walkValue = (v) => (typeof v === 'string' ? used.add(v) : v && typeof v === 'object' && Object.values(v).forEach(walkValue));
  for (const c of ['papers', 'methods', 'tools', 'datasets', 'figures', 'usages', 'workflows', 'guides']) every(c).forEach(walkValue);
  assert.deepEqual([...english.keys()].filter((k) => !used.has(k)), []);
});

test('figure pages list the data, steps and code', () => {
  const flows = new Map(yaml('workflows').map((w) => [w.id, w]));
  for (const v of yaml('guides')) {
    const w = flows.get(v.workflow);
    for (const l of LANGS) for (const p of [`${l}figures/${v.figure}`]) {
      const h = html(p);
      const at = h.indexOf('id="how-to-make"');
      assert.ok(at > 0, p);
      const block = h.slice(at, h.indexOf('</section>', at)).replaceAll('&#39;', "'").replaceAll('&quot;', '"');
      for (const i of w.inputs) assert.ok(block.includes(`href="${i.url}"`) && block.includes(i.file), `${p}: ${i.file}`);
      for (const s of w.steps) assert.ok(block.includes(l ? s.title : english.get(s.title)), `${p}: ${s.title}`);
      assert.ok(block.includes(v.run.aiModel === 'none' ? (l ? 'なし' : 'None') : v.run.aiModel), `${p}: AI model`);
      // The code really uses every listed file
      for (const i of w.inputs) assert.ok(w.steps.some((s) => s.code.includes(i.file.replace(/^(GSE\d+|\d+_\d+_\d+)_/, ''))), `${w.id}: the code does not use ${i.file}`);
    }
  }
});

test('each method is represented by a figure that used it', () => {
  for (const l of LANGS) for (const m of yaml('methods')) {
    const h = html(l);
    assert.ok(yaml('usages').some((u) => u.method === m.id && u.figures.includes(listed.cover.get(m.id))), `${m.id}: cover figure is not in a usage`);
    assert.ok(h.includes(`href="/${l}methods/${m.id}/"`), `${m.id}: the top page does not link to the method`);
  }
});

test('every page has a preview image for sharing', () => {
  for (const { f, html: h } of pages) {
    const src = h.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    assert.ok(src && existsSync(path.join(dist, new URL(src).pathname)), f);
    assert.ok(h.includes('name="twitter:card" content="summary_large_image"'), f);
  }
  for (const l of LANGS) for (const e of yaml('figures')) assert.ok(html(`${l}figures/${e.id}`).includes(`/og/${e.id}.jpg"`), e.id);
});
