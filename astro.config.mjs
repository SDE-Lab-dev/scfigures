import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { execFileSync } from 'node:child_process';
import { existsSync, renameSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { selectListed } from './src/lib/listed.mjs';

/** Everything in public/ is copied, so remove images of figures that are not listed */
const pruneImages = {
  name: 'prune-unlisted-images',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const read = (c) => readdirSync(`content/${c}`).map((f) => ({ ...parse(readFileSync(`content/${c}/${f}`, 'utf8')), id: f.replace(/\.yaml$/, '') }));
      const all = Object.fromEntries(['papers', 'methods', 'tools', 'datasets', 'figures', 'usages', 'workflows', 'guides'].map((c) => [c, read(c)]));
      const listed = selectListed(all);
      const keep = new Set([
        ...[...listed.figures].map((f) => `figures/panel/${f}.webp`),
        ...all.guides.map((g) => g.image.src.slice(1)),
      ]);
      const out = fileURLToPath(dir);
      for (const d of ['figures/panel', 'made'])
        if (existsSync(out + d)) for (const f of readdirSync(out + d)) if (!keep.has(`${d}/${f}`)) rmSync(`${out}${d}/${f}`);
    },
  },
};

/** Packs the MCP server (mcp/) into one file served by the site, so that npx can install it from the URL */
const packMcp = {
  name: 'pack-mcp',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const out = fileURLToPath(dir);
      const [{ filename }] = JSON.parse(execFileSync('npm', ['pack', './mcp', '--json', '--pack-destination', out], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
      renameSync(out + filename, `${out}scfigures-mcp.tgz`);
    },
  },
};

// The deploy workflow sets SITE_URL and PUBLIC_RELEASE=true.
export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  // The dev server would require a trailing slash even for .json and .R files, so relax it in development
  trailingSlash: process.argv.includes('dev') ? 'ignore' : 'always',
  redirects: { '/figures': '/', '/papers': '/', '/search': '/', '/ja/search': '/ja/', '/methods': '/', '/ja/methods': '/ja/' }, // The top page is the only list
  integrations: [sitemap(), pruneImages, packMcp],
  devToolbar: { enabled: false },
});
