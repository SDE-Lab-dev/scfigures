import type { APIRoute } from 'astro';
import { graph, shortCite } from '../../../lib/graph';
import { PLOT } from '../../../lib/labels';
import { i18n, langPaths } from '../../../lib/i18n';

/** One record per figure with its guide and code. Read by the MCP server (mcp/). */
export const getStaticPaths = () => langPaths();

export const GET: APIRoute = async ({ url, site }) => {
  const { lang, t, L } = i18n(url);
  const g = await graph(lang);
  const rows = g.guides.map((v) => {
    const f = g.figure(v.data.figure.id);
    const p = g.paper(f.data.paper.id);
    const w = g.workflow(v.data.workflow.id).data;
    const d = g.dataset(v.data.dataset.id).data;
    const us = g.usages.filter((u) => u.data.figures.some((x) => x.id === f.id));
    return {
      id: f.id, heading: f.data.heading, label: f.data.label, plotType: PLOT[f.data.plotType][lang], description: f.data.description,
      url: new URL(L(`/figures/${f.id}/`), site).href,
      paper: { cite: shortCite(p), title: p.data.title, doi: p.data.doi },
      dataset: { repository: d.repository, accession: d.accession, url: d.url },
      methods: us.map((u) => g.method(u.data.method.id).data.name),
      tools: [...new Set(us.flatMap((u) => u.data.tools.map((x) => g.tool(x.id).data.name)))],
      intro: v.data.intro, differences: v.data.differences,
      language: w.language, inputs: w.inputs, setup: w.setup, environment: w.environment.note, aiModel: v.data.run.aiModel,
      steps: w.steps.map((s) => ({ ...s, code: s.code.trimEnd() })),
      tips: v.data.tips.map((a) => a.text),
      origin: t('The code and explanations were written by AI, and most have not been reviewed by a person.', 'コードと説明は AI が作成し、その多くは人が確認していません。') + t(' ', '') + w.executionNote,
      codeLicense: w.codeLicense,
    };
  });
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
