// Gets bibliographic data from Europe PMC by DOI and writes a draft of content/papers/<id>.yaml.
// Usage: npm run paper:fetch -- <DOI> <id>
// Summary fields are left empty. Empty fields stop the build, so an unfinished paper is never published.
import { writeFile, access } from 'node:fs/promises';
import { stringify } from 'yaml';

const [doi, id] = process.argv.slice(2);
if (!doi || !/^[a-z0-9-]+$/.test(id ?? '')) {
  console.error('Usage: npm run paper:fetch -- <DOI> <id: lowercase letters, digits, hyphens>');
  process.exit(1);
}
const out = new URL(`../content/papers/${id}.yaml`, import.meta.url);
if (await access(out).then(() => true, () => false)) {
  console.error(`Already exists: content/papers/${id}.yaml`);
  process.exit(1);
}
const url = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&resultType=core&query=${encodeURIComponent(`DOI:"${doi}"`)}`;
const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
if (!res.ok) throw new Error(`Europe PMC: HTTP ${res.status}`);
const hit = (await res.json()).resultList.result.find((r) => r.doi?.toLowerCase() === doi.toLowerCase());
if (!hit) throw new Error(`Not found in Europe PMC: ${doi}`);

const plain = (s) => s.replace(/<[^>]+>/g, '').replace(/\.$/, '');
const paper = {
  title: plain(hit.title),
  doi: hit.doi,
  pmcid: hit.pmcid,
  pmid: hit.pmid,
  authors: hit.authorString.replace(/\.$/, '').split(', '),
  journal: hit.journalInfo.journal.title,
  publishedAt: hit.firstPublicationDate,
  license: hit.license ? hit.license.toUpperCase() : 'Not confirmed',
  metadataSource: 'Europe PMC',
  retrievedAt: new Date().toLocaleDateString('sv'),
  heading: '',
  summary: '',
  topics: [],
  organisms: [],
  tissue: '',
  datasets: [],
  code: { state: 'not_stated' },
  data: { state: 'not_stated' },
  review: { state: 'pending' },
};
await writeFile(out, stringify(paper, { lineWidth: 0 }));
console.log(`Created: content/papers/${id}.yaml (fill in heading and below)`);
