import type { APIRoute } from 'astro';
import { graph } from '../../../lib/graph';
import { i18n, langPaths } from '../../../lib/i18n';

export const getStaticPaths = () => langPaths([{ name: 'usages' }]);

const csv = (rows: Record<string, unknown>[]) => {
  const cols = Object.keys(rows[0] ?? {});
  const cell = (v: unknown) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\n') + '\n';
};

export const GET: APIRoute = async ({ url }) => {
  const g = await graph(i18n(url).lang);
  const rows = g.usages.map((u) => {
    const p = g.paper(u.data.paper.id);
    return {
      paper_id: p.id, doi: p.data.doi, published_at: p.data.publishedAt, method_id: u.data.method.id,
      tools: u.data.tools.map((t) => t.id).join(';'), parameters: u.data.parameters.map((x) => `${x.name}=${x.value}`).join(';'),
      evidence_section: u.data.evidence.map((e) => e.section).join(';'), extracted_by: u.data.extractedBy, review_state: u.data.review.state,
    };
        });
  return new Response(csv(rows), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
};
