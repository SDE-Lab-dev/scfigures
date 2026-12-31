// Downloads an original figure and saves the panel in public/figures/panel/. The whole figure is not saved, because it may include material from other owners.
// Usage: npm run figure:fetch -- <figure id>   one figure
//         npm run figure:fetch                  all figures without an image
// Uses image.source and image.panel in content/figures/<id>.yaml. Only CC BY and CC0 are allowed.
import { access, mkdir, readdir, readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { parse } from 'yaml';

const content = new URL('../content/figures/', import.meta.url);
const out = new URL('../public/figures/', import.meta.url);
const only = process.argv[2];
await mkdir(new URL('panel/', out), { recursive: true });
const exists = (u) => access(u).then(() => true, () => false);

const bySource = new Map();
for (const file of await readdir(content)) {
  const id = file.replace(/\.yaml$/, '');
  if (only && id !== only) continue;
  const f = parse(await readFile(new URL(file, content), 'utf8'));
  if (!f.image) continue;
  if (!only && (await exists(new URL(`panel/${id}.webp`, out)))) continue;
  if (!/^CC (BY|0)( \d\.\d)?$/.test(f.license)) throw new Error(`${id}: not downloaded, because the license is ${f.license}`);
  bySource.set(f.image.source, [...(bySource.get(f.image.source) ?? []), { id, panel: f.image.panel }]);
}
const queue = [...bySource];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const [source, figs] = job;
      const res = await fetch(source, { signal: AbortSignal.timeout(40_000) });
      if (!res.ok) throw new Error(`Download failed (HTTP ${res.status}): ${source}`);
      const raw = sharp(Buffer.from(await res.arrayBuffer())).flatten({ background: '#fff' });
      // PMC does not send an image Content-Type, so check whether the data can be read as an image
      const { width, height } = await raw.metadata().catch((e) => { throw new Error(`Not an image: ${source}`, { cause: e }); });
      for (const { id, panel: [l, t, r, b] } of figs) {
        const box = { left: Math.round((width * l) / 100), top: Math.round((height * t) / 100) };
        await raw
          .clone()
          .extract({ ...box, width: Math.round((width * r) / 100) - box.left, height: Math.round((height * b) / 100) - box.top })
          .resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 86 })
          .toFile(new URL(`panel/${id}.webp`, out).pathname);
        console.log(`Created: ${id}`);
      }
    }
  }),
);
