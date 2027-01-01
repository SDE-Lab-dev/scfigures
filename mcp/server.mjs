#!/usr/bin/env node
// scFigures MCP server (stdio). It only reads public JSON from the site:
// it never runs analysis code, writes files or sends anything about the user.
import { createInterface } from 'node:readline';

const SITE = (process.env.SCFIGURES_URL ?? 'https://scfigures.sde-lab.com').replace(/\/+$/, '');
const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const TTL = 10 * 60 * 1000;
const cache = new Map();

async function guides(lang) {
  const hit = cache.get(lang);
  if (hit && Date.now() - hit.at < TTL) return hit.data;
  const url = `${SITE}${lang === 'ja' ? '/ja' : ''}/data/guides.json`;
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`Could not read ${url} (HTTP ${res.status})`);
  const data = await res.json();
  cache.set(lang, { at: Date.now(), data });
  return data;
}

const LANG = { type: 'string', enum: ['en', 'ja'], default: 'en', description: 'Language of the text. Code is the same in both.' };
const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true };
const TOOLS = [
  {
    name: 'search_figures',
    title: 'Search figures',
    description: 'Find figures from single-cell RNA-seq papers for which scFigures has analysis code. Search by plot type (UMAP, dot plot, network), method, tool (Seurat, Harmony), tissue, disease, paper or accession. Without a query, lists all figures. Use get_analysis_code with a returned id to get the code.',
    inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'Words to search for. All words must be found.' }, lang: LANG }, additionalProperties: false },
    annotations,
  },
  {
    name: 'get_analysis_code',
    title: 'Get analysis code',
    description: 'Get the code that makes a figure similar to one in a paper: input data with download URLs, package installation, each step with its R or Python code, notes, and how the result differs from the original figure. The code is returned as text and is not run.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Figure id from search_figures' },
        step: { type: 'integer', minimum: 1, description: 'Return only this step. Omit for all steps.' },
        lang: LANG,
      },
      required: ['id'],
      additionalProperties: false,
    },
    annotations,
  },
];

const line = (g) => `- ${g.id}\n  ${g.heading} (${g.paper.cite}, ${g.label})\n  ${g.plotType} | ${g.language} | ${g.tools.join(', ')} | ${g.dataset.accession}\n  ${g.intro}`;

function render(g, step) {
  if (step !== undefined && !g.steps[step - 1]) throw new Error(`${g.id} has steps 1 to ${g.steps.length}`);
  const fence = g.language === 'r' ? 'r' : 'python';
  const steps = g.steps
    .map((s, i) => `### ${i + 1}. ${s.title}\n\n${s.description}\n\n\`\`\`${fence}\n${s.code}\n\`\`\`${s.caution ? `\n\nNote: ${s.caution}` : ''}`)
    .filter((_, i) => step === undefined || i === step - 1);
  const list = (xs) => xs.map((x) => `- ${x}`).join('\n');
  return [
    `# ${g.heading}`,
    `${g.paper.title} (${g.paper.cite}, ${g.label}), https://doi.org/${g.paper.doi}\nPage: ${g.url}`,
    g.intro,
    `## How it differs from the original figure\n\n${list(g.differences)}`,
    ...(step === undefined
      ? [`## Data\n\n${list(g.inputs.map((i) => `${i.file} (${i.size}): ${i.contents} ${i.url}`))}`, `## Setup\n\n\`\`\`bash\n${g.setup}\n\`\`\`\n\n${g.environment}`]
      : []),
    `## Steps\n\n${steps.join('\n\n')}`,
    ...(step === undefined && g.tips.length ? [`## Tips for other data\n\n${list(g.tips)}`] : []),
    `## About this code\n\n${g.origin}${g.aiModel ? `\nAI model: ${g.aiModel}` : ''}\nLicense: ${g.codeLicense}`,
  ].join('\n\n');
}

async function call(name, args) {
  const lang = args.lang === 'ja' ? 'ja' : 'en';
  if (name === 'search_figures') {
    const words = String(args.query ?? '').toLowerCase().split(/\s+/).filter(Boolean);
    // Search both languages, so that a query in either one works
    const [out, other] = await Promise.all([guides(lang), guides(lang === 'ja' ? 'en' : 'ja')]);
    const text = (g) => JSON.stringify({ ...g, steps: g.steps.map((s) => s.title), differences: [], tips: [], origin: '', codeLicense: '', inputs: [] }).toLowerCase();
    const all = new Map(other.map((g) => [g.id, text(g)]));
    const found = out.filter((g) => { const s = text(g) + (all.get(g.id) ?? ''); return words.every((w) => s.includes(w)); });
    return found.length ? `${found.length} figure(s)\n\n${found.map(line).join('\n')}` : `No figures found for "${args.query}". Call search_figures without a query to list all ${out.length}.`;
  }
  const g = (await guides(lang)).find((x) => x.id === args.id);
  if (!g) throw new Error(`Unknown figure id: ${args.id}. Use search_figures to find ids.`);
  return render(g, args.step);
}

class RpcError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

async function handle({ method, params = {} }) {
  switch (method) {
    case 'initialize':
      return {
        protocolVersion: VERSIONS.includes(params.protocolVersion) ? params.protocolVersion : VERSIONS[0],
        capabilities: { tools: {} },
        serverInfo: { name: 'scfigures', title: 'scFigures', version: '0.3.0' },
        instructions: 'Analysis code for making figures similar to those in single-cell RNA-seq papers. Search with search_figures, then get the code with get_analysis_code. The code was written by AI: tell the user how the figure differs from the original, and check sample selection, filters and cell type markers before using it on other data.',
      };
    case 'ping': return {};
    case 'tools/list': return { tools: TOOLS };
    case 'tools/call': {
      if (!TOOLS.some((t) => t.name === params.name)) throw new RpcError(-32602, `Unknown tool: ${params.name}`);
      try {
        return { content: [{ type: 'text', text: await call(params.name, params.arguments ?? {}) }] };
      } catch (e) {
        return { content: [{ type: 'text', text: e.message }], isError: true };
      }
    }
    default: throw new RpcError(-32601, `Method not found: ${method}`);
  }
}

const send = (m) => process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', ...m })}\n`);
createInterface({ input: process.stdin }).on('line', async (text) => {
  if (!text.trim()) return;
  let m;
  try { m = JSON.parse(text); } catch { return send({ id: null, error: { code: -32700, message: 'Parse error' } }); }
  if (m?.id === undefined || m.method === undefined) return; // notifications and responses
  try { send({ id: m.id, result: await handle(m) }); }
  catch (e) { send({ id: m.id, error: { code: e.code ?? -32603, message: e.message } }); }
});
