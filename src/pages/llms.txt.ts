import type { APIRoute } from 'astro';
import { graph, shortCite } from '../lib/graph';
import { REPO } from '../lib/site';
export const GET: APIRoute = async ({ site }) => {
  const g = await graph('en');
  const u = (p: string) => new URL(p, site).href;
  return new Response(
    [
      '# scFigures', '',
      '> A knowledge base of single-cell RNA-seq analysis methods, the papers that used them, and how to make similar figures from public data.',
      '', 'Summaries and translations are written by AI and may not yet be reviewed by a person. Check review.state and origin in each record. The figures made here are similar to the originals, not identical; each figure page lists the differences.',
      '', `A Japanese version is under ${u('/ja/')}.`,
      '', '## Data', `- [Index](${u('/data/index.json')})`, `- [Cases of use, CSV](${u('/data/usages.csv')})`,
      '', `Source: ${REPO}`,
      '', '## MCP server', `Run with: npx -y ${u('/scfigures-mcp.tgz')} (stdio; tools: search_figures, get_analysis_code). Setup: ${u('/about/#mcp')}`,
      '', '## Methods', ...g.methods.map((m) => `- [${m.data.name}](${u(`/methods/${m.id}/`)}): ${g.usagesOfMethod(m.id).length} papers`),
      '', '## Papers', ...g.papers.map((p) => `- [${shortCite(p)}: ${p.data.title}](${u(`/papers/${p.id}/`)}): doi:${p.data.doi}`),
      '', '## Figures you can make', ...g.guides.map((v) => `- [${g.figure(v.data.figure.id).data.heading}](${u(`/figures/${v.data.figure.id}/`)}): ${v.data.intro}`), '',
    ].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
};
