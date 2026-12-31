// Loads all content and builds the relations in one place.
// Pages and data files are generated from here, so adding YAML updates every related page.
import { getCollection, type CollectionEntry, type CollectionKey } from 'astro:content';
import { readDict, toEnglish, type Lang } from './i18n';
import { selectListed } from './listed.mjs';

type E<K extends CollectionKey> = CollectionEntry<K>;
type Kind = 'papers' | 'methods' | 'tools' | 'datasets' | 'figures' | 'usages' | 'workflows' | 'guides';

const index = <K extends CollectionKey>(name: string, list: E<K>[]) => {
  const map = new Map(list.map((e) => [(e as { id: string }).id, e]));
  return (id: string): E<K> => {
    const hit = map.get(id);
    if (!hit) throw new Error(`Not found: ${name}/${id}`);
    return hit;
  };
};

/** Broken or mixed-up references stop the build, including those not shown on the site */
function check({ papers, methods, tools, datasets, figures, usages, workflows, guides }: { [K in Kind]: E<K>[] }) {
  const paper = index<'papers'>('papers', papers);
  const method = index<'methods'>('methods', methods);
  const tool = index<'tools'>('tools', tools);
  const dataset = index<'datasets'>('datasets', datasets);
  const figure = index<'figures'>('figures', figures);
  const workflow = index<'workflows'>('workflows', workflows);

  const seen = new Map<string, string>();
  for (const p of papers) {
    const doi = p.data.doi.toLowerCase();
    if (seen.has(doi)) throw new Error(`Duplicate DOI: ${doi} (${seen.get(doi)} and ${p.id})`);
    seen.set(doi, p.id);
    p.data.datasets.forEach((d) => dataset(d.id));
  }
  for (const m of methods) {
    m.data.tools.forEach((t) => tool(t.id));
    m.data.related.forEach((r) => method(r.id));
  }
  for (const f of figures) {
    paper(f.data.paper.id);
    f.data.datasets.forEach((d) => dataset(d.id));
  }
  const pairs = new Set<string>();
  for (const u of usages) {
    paper(u.data.paper.id);
    method(u.data.method.id);
    u.data.tools.forEach((t) => tool(t.id));
    const key = `${u.data.paper.id}--${u.data.method.id}`;
    if (pairs.has(key)) throw new Error(`Duplicate usage: ${key}`);
    pairs.add(key);
    for (const f of u.data.figures)
      if (figure(f.id).data.paper.id !== u.data.paper.id) throw new Error(`${u.id}: refers to a figure of another paper`);
  }
  for (const v of guides) {
    if (figure(v.data.figure.id).id !== v.id) throw new Error(`guides/${v.id}: the file name must be the figure id`);
    workflow(v.data.workflow.id);
    dataset(v.data.dataset.id);
  }
}

async function build(lang: Lang) {
  const dict = lang === 'en' ? readDict() : new Map<string, string>();
  const load = async <K extends CollectionKey>(name: K) => (await getCollection(name)) as E<K>[];
  const translate = <K extends CollectionKey>(name: K, list: E<K>[]): E<K>[] => {
    if (lang === 'ja') return list;
    return list.map((e) => {
      const d = e.data as Record<string, unknown>;
      // The English heading is the original title for papers and the official name for methods
      const official = name === 'papers' ? d.title : name === 'methods' ? d.name : undefined;
      return { ...e, data: toEnglish(official ? { ...d, heading: official } : d, dict, `${name}/${(e as { id: string }).id}`) } as E<K>;
    });
  };
  const [papers0, methods0, tools0, datasets0, figures0, usages0, workflows0, guides0] = await Promise.all([
    load('papers'),
    load('methods'),
    load('tools'),
    load('datasets'),
    load('figures'),
    load('usages'),
    load('workflows'),
    load('guides'),
  ]);
  const raw = { papers: papers0, methods: methods0, tools: tools0, datasets: datasets0, figures: figures0, usages: usages0, workflows: workflows0, guides: guides0 };
  check(raw);
  const flat = (list: { id: string; data: object }[]) => list.map((e) => ({ ...e.data, id: e.id }));
  const listed = selectListed({ papers: flat(papers0), methods: flat(methods0), tools: flat(tools0), datasets: flat(datasets0), figures: flat(figures0), usages: flat(usages0), workflows: flat(workflows0), guides: flat(guides0) });
  const pick = <K extends keyof typeof raw>(name: K) => translate(name, (raw[name] as E<K>[]).filter((e) => listed[name].has((e as { id: string }).id)));
  const papers = pick('papers');
  const tools = pick('tools');
  const datasets = pick('datasets');
  const figures = pick('figures');
  const guides = pick('guides');
  // Drop references to methods and figures that are not listed
  const methods = pick('methods').map((m) => ({ ...m, data: { ...m.data, figure: { ...m.data.figure, id: listed.cover.get(m.id)! }, related: m.data.related.filter((r) => listed.methods.has(r.id)) } }));
  const usages = pick('usages').map((u) => ({ ...u, data: { ...u.data, figures: u.data.figures.filter((f) => listed.figures.has(f.id)) } }));
  const workflows = pick('workflows').map((w) => ({ ...w, data: { ...w.data, methods: w.data.methods.filter((m) => listed.methods.has(m.id)) } }));
  papers.sort((a, b) => b.data.publishedAt.localeCompare(a.data.publishedAt));
  methods.sort((a, b) => a.data.order - b.data.order);
  tools.sort((a, b) => a.data.name.localeCompare(b.data.name, 'en'));
  figures.sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
  datasets.sort((a, b) => a.data.accession.localeCompare(b.data.accession, 'en'));

  const paper = index<'papers'>('papers', papers);
  const method = index<'methods'>('methods', methods);
  const tool = index<'tools'>('tools', tools);
  const dataset = index<'datasets'>('datasets', datasets);
  const figure = index<'figures'>('figures', figures);
  const workflow = index<'workflows'>('workflows', workflows);

  const figuresOf = (paperId: string) => figures.filter((f) => f.data.paper.id === paperId);
  const usagesOfPaper = (id: string) =>
    usages.filter((u) => u.data.paper.id === id).sort((a, b) => method(a.data.method.id).data.order - method(b.data.method.id).data.order);
  const usagesOfMethod = (id: string) =>
    usages
      .filter((u) => u.data.method.id === id)
      .sort((a, b) => paper(b.data.paper.id).data.publishedAt.localeCompare(paper(a.data.paper.id).data.publishedAt));
  const guidesOfFigure = (id: string) => guides.filter((v) => v.data.figure.id === id);

  return {
    papers, methods, tools, datasets, figures, usages, workflows, guides,
    paper, method, tool, dataset, figure, workflow,
    figuresOf, usagesOfPaper, usagesOfMethod, guidesOfFigure,
  };
}

const cache: Partial<Record<Lang, { at: number; value: ReturnType<typeof build> }>> = {};
/** Built once per build. In development, rebuilt after 1 second to pick up changes. */
export const graph = (lang: Lang) => {
  const hit = cache[lang];
  if (hit && (!import.meta.env.DEV || Date.now() - hit.at < 1000)) return hit.value;
  return (cache[lang] = { at: Date.now(), value: build(lang) }).value;
};

export const year = (p: E<'papers'>) => p.data.publishedAt.slice(0, 4);
/** Short name such as "Renz 2024". Author names are stored as "Surname Initials". */
export const shortCite = (p: E<'papers'>) => `${p.data.authors[0].replace(/\s+[A-Z]+$/, '')} ${year(p)}`;
export const uniq = <T,>(xs: T[]) => [...new Set(xs)];
