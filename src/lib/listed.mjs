// Chooses what appears on the site: figures that have a guide, and the papers, methods, tools and data related to them.
// Pages (graph.ts), images (astro.config.mjs) and tests use the same rule.
const id = (ref) => (typeof ref === 'string' ? ref : ref?.id);

/** Each row is { id, ...YAML }. References may be strings or { id }. */
export function selectListed({ papers, methods, tools, datasets, figures, usages, workflows, guides }) {
  const F = new Set(figures.filter((f) => guides.some((g) => id(g.figure) === f.id)).map((f) => f.id));
  const figs = figures.filter((f) => F.has(f.id));
  const P = new Set(figs.map((f) => id(f.paper)));
  const figuresOfUsage = (u) => u.figures?.map(id).filter((x) => F.has(x)) ?? [];
  const M = new Set(usages.filter((u) => figuresOfUsage(u).length > 0).map((u) => id(u.method)));
  const us = usages.filter((u) => P.has(id(u.paper)) && M.has(id(u.method)));
  const ms = methods.filter((m) => M.has(m.id));
  const T = new Set([...us, ...ms].flatMap((x) => (x.tools ?? []).map(id)));
  const D = new Set([...papers.filter((p) => P.has(p.id)), ...figs].flatMap((x) => (x.datasets ?? []).map(id)).concat(guides.map((g) => id(g.dataset))));
  const W = new Set(guides.map((g) => id(g.workflow)));
  /** Figure that represents each method. Falls back to another listed figure that used the method. */
  const cover = new Map(ms.map((m) => [m.id, F.has(id(m.figure)) ? id(m.figure) : us.filter((u) => id(u.method) === m.id).flatMap(figuresOfUsage)[0]]));
  const only = (list, set) => new Set(list.filter((x) => set.has(x.id)).map((x) => x.id));
  return { papers: P, methods: M, tools: only(tools, T), datasets: only(datasets, D), figures: F, usages: new Set(us.map((u) => u.id)), workflows: only(workflows, W), guides: new Set(guides.map((g) => g.id)), cover };
}
