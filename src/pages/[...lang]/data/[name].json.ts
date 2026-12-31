import type { APIRoute } from 'astro';
import { graph } from '../../../lib/graph';
import { i18n, langPaths } from '../../../lib/i18n';

const NAMES = ['papers', 'methods', 'tools', 'datasets', 'figures', 'usages', 'workflows'] as const;

export const getStaticPaths = () => langPaths([...NAMES, 'index'].map((name) => ({ name })));

export const GET: APIRoute = async ({ params, url }) => {
  const { lang, L } = i18n(url);
  const json = (v: unknown) => new Response(JSON.stringify(v), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
  const g = await graph(lang);
  if (params.name === 'index')
    return json({ schemaVersion: 1, collections: Object.fromEntries(NAMES.map((n) => [n, { count: g[n].length, url: L(`/data/${n}.json`) }])), guides: L('/data/guides.json'), csv: [L('/data/usages.csv')] });
  const name = params.name as (typeof NAMES)[number];
  return json(g[name].map((e) => ({ id: e.id, ...e.data })));
};
