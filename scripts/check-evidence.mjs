// Checks that every quote in content/usages/ appears in the full text of the paper (Europe PMC, then NCBI).
// Usage: npm run evidence:check              all
//         npm run evidence:check -- <paper id>  one paper
import { readdir, readFile } from 'node:fs/promises';
import { parse } from 'yaml';

const dir = new URL('../content/', import.meta.url);
const only = process.argv[2];
const read = async (p) => parse(await readFile(new URL(p, dir), 'utf8'));
const flat = (s) =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/&#(x?)([0-9a-f]+);/gi, (_, x, d) => String.fromCodePoint(parseInt(d, x ? 16 : 10)))
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/\s+/g, '')
    .toLowerCase();

async function fullText(pmcid) {
  const urls = [
    `https://www.ebi.ac.uk/europepmc/webservices/rest/${pmcid}/fullTextXML`,
    `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=${pmcid.slice(3)}`,
  ];
  for (const url of urls) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
      const xml = await res.text();
      if (res.ok && xml.includes('<body')) return flat(xml);
    } catch {
      // Try the next source
    }
  }
  return null;
}

const byPaper = new Map();
for (const f of await readdir(new URL('usages/', dir))) {
  const u = await read(`usages/${f}`);
  if (only && u.paper !== only) continue;
  byPaper.set(u.paper, [...(byPaper.get(u.paper) ?? []), { f, u }]);
}
let ok = 0;
const bad = [];
const skipped = [];
const queue = [...byPaper];
// At most 3 connections at a time, to be gentle on the servers
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const [paper, list] = job;
      const { pmcid } = await read(`papers/${paper}.yaml`);
      const text = pmcid && (await fullText(pmcid));
      if (!text) skipped.push(paper);
      else for (const { f, u } of list) for (const e of u.evidence) text.includes(flat(e.quote)) ? ok++ : bad.push(`${f}: ${e.quote}`);
    }
  }),
);
console.log(`Found ${ok}, not found ${bad.length}, papers without full text ${skipped.length}`);
bad.forEach((b) => console.log(`Not found: ${b}`));
skipped.forEach((s) => console.log(`Full text not available: ${s}`));
if (bad.length || skipped.length) process.exitCode = 1;
