import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const load = (name: string) => glob({ base: `./content/${name}`, pattern: '**/*.yaml' });
// YAML reads unquoted dates as Date and bare years as numbers, so turn both into strings.
const toText = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : typeof v === 'number' ? String(v) : v);
const isoDate = z.preprocess(toText, z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD'));

/**
 * Where a piece of information comes from. The label and color on the page depend only on this.
 *  paper    … written in the paper or an official database
 *  executed … obtained by actually running the code
 *  ai       … summaries, inferences and code written by AI
 */
const origin = z.enum(['paper', 'executed', 'ai']);

/** Review by a person. `reviewed` requires who and when. AI tools must not set it. */
const review = z
  .object({
    state: z.enum(['pending', 'reviewed']),
    reviewer: z.string().min(1).optional(),
    date: isoDate.optional(),
    note: z.string().optional(),
  })
  .strict()
  .refine((r) => r.state === 'pending' || (r.reviewer && r.date), 'reviewed requires reviewer and date');

const availability = z
  .object({
    state: z.enum(['open', 'restricted', 'not_stated']),
    url: z.string().url().optional(),
    note: z.string().optional(),
  })
  .strict();

const papers = defineCollection({
  loader: load('papers'),
  schema: z
    .object({
      title: z.string().min(1),
      doi: z.string().regex(/^10\.\d{4,}\/\S+$/),
      pmcid: z.string().regex(/^PMC\d+$/).optional(),
      pmid: z.string().optional(),
      authors: z.array(z.string()).min(1),
      journal: z.string().min(1),
      publishedAt: isoDate,
      license: z.string().min(1),
      metadataSource: z.string().min(1),
      retrievedAt: isoDate,
      // Below are summaries. `summary` is written by AI from the paper.
      heading: z.string().min(1),
      summary: z.string().min(1),
      topics: z.array(z.string()).min(1),
      organisms: z.array(z.string()).min(1),
      tissue: z.string().min(1),
      datasets: z.array(reference('datasets')).default([]),
      code: availability,
      data: availability,
      review,
    })
    .strict(),
});

const methods = defineCollection({
  loader: load('methods'),
  schema: z
    .object({
      name: z.string(),
      heading: z.string(),
      aliases: z.array(z.string()).default([]),
      category: z.enum(['前処理・統合', '細胞集団の同定', '状態変化の推定', '制御と相互作用', '群間比較']),
      /** Position in the list of methods. Visually striking, advanced analyses come first, basic steps last. */
      order: z.number(),
      tagline: z.string(),
      /** Figure that represents the method in lists. Choose one registered in a usage of this method. */
      figure: reference('figures'),
      principle: z.string(),
      questions: z.array(z.string()).min(1),
      requirements: z.array(z.string()).min(1),
      limitations: z.array(z.string()).min(1),
      tools: z.array(reference('tools')),
      related: z.array(reference('methods')).default([]),
      origin: origin.default('ai'),
      review,
    })
    .strict(),
});

const tools = defineCollection({
  loader: load('tools'),
  schema: z
    .object({
      name: z.string(),
      language: z.array(z.enum(['R', 'Python', 'Web'])).min(1),
      repository: z.string().url(),
      license: z.string(),
      description: z.string(),
      review,
    })
    .strict(),
});

const datasets = defineCollection({
  loader: load('datasets'),
  schema: z
    .object({
      accession: z.string(),
      repository: z.string(),
      title: z.string(),
      url: z.string().url(),
      dataType: z.enum(['scRNA-seq', 'snRNA-seq', 'scRNA-seq + CITE-seq', 'scRNA-seq + snRNA-seq', 'scRNA-seq + snATAC-seq', 'scATAC-seq', 'spatial transcriptomics']),
      organisms: z.array(z.string()).min(1),
      tissue: z.string(),
      design: z.string(),
      access: z.enum(['open', 'restricted']),
      terms: z.string(),
      retrievedAt: isoDate,
      review,
    })
    .strict(),
});

const figures = defineCollection({
  loader: load('figures'),
  schema: z
    .object({
      paper: reference('papers'),
      label: z.string(),
      heading: z.string(),
      plotType: z.enum(['embedding', 'heatmap', 'dotplot', 'trajectory', 'velocity', 'network', 'dendrogram', 'alluvial', 'barplot', 'enrichment', 'barcoderank', 'volcano', 'spatial', 'scatter', 'density', 'track']),
      description: z.string(),
      datasets: z.array(reference('datasets')).default([]),
      license: z.string(),
      url: z.string().url(),
      /** Original figure. `npm run figure:fetch` puts the image in public/figures/panel/. */
      image: z
        .object({
          source: z.string().url(),
          /** Area of the panel, as % of the whole figure: [left, top, right, bottom] */
          panel: z
            .array(z.number().min(0).max(100))
            .length(4)
            .refine(([l, t, r, b]) => l < r && t < b, 'panel must be [left, top, right, bottom]'),
        })
        .strict()
        .optional(),
      review,
    })
    .strict()
    .refine((f) => !f.image || /^CC (BY|0)( \d\.\d)?$/.test(f.license), 'Figures can be shown only from CC BY or CC0 papers'),
});

/** Which paper used which method. One file per paper and method. */
const usages = defineCollection({
  loader: load('usages'),
  schema: z
    .object({
      paper: reference('papers'),
      method: reference('methods'),
      tools: z.array(reference('tools')),
      purpose: z.string().min(1),
      procedure: z.string().min(1),
      parameters: z.array(z.object({ name: z.string(), value: z.string() }).strict()).default([]),
      figures: z.array(reference('figures')).default([]),
      evidence: z
        .array(z.object({ section: z.string().min(1), quote: z.string().min(20).max(300) }).strict())
        .min(1),
      extractedBy: z.enum(['ai', 'human']),
      extractedAt: isoDate,
      review,
    })
    .strict(),
});

const workflows = defineCollection({
  loader: load('workflows'),
  schema: z
    .object({
      title: z.string(),
      language: z.enum(['r', 'python']),
      dataset: reference('datasets'),
      tools: z.array(reference('tools')),
      methods: z.array(reference('methods')),
      summary: z.string(),
      /** Input files. `url` must be a direct download link. */
      inputs: z.array(z.object({ file: z.string(), contents: z.string(), url: z.string().url(), size: z.string() }).strict()).min(1),
      /** Commands to install packages and to run the script */
      setup: z.string(),
      run: z.string(),
      codeOrigin: origin,
      /** Whether the code in this file was run exactly as it is */
      executedAsIs: z.boolean(),
      executionNote: z.string(),
      codeLicense: z.string(),
      steps: z
        .array(
          z
            .object({
              title: z.string(),
              description: z.string(),
              code: z.string(),
              caution: z.string().optional(),
            })
            .strict(),
        )
        .min(1),
      environment: z.object({ state: z.enum(['pinned', 'not_pinned']), note: z.string() }).strict(),
      review,
    })
    .strict(),
});

/**
 * How to make a figure similar to one in a paper. One file per figure; the file name is the figure id.
 * A figure appears on the site only when it has a guide.
 */
const guides = defineCollection({
  loader: load('guides'),
  schema: z
    .object({
      figure: reference('figures'),
      workflow: reference('workflows'),
      dataset: reference('datasets'),
      /** What is drawn, from what data, in one or two sentences */
      intro: z.string().min(1),
      /** How the figure made here differs from the original */
      differences: z.array(z.string().min(1)).min(1),
      /** The figure that the code actually produced. The image goes in public/made/ */
      image: z.object({ src: z.string().regex(/^\/made\/[\w-]+\.webp$/), alt: z.string().min(1) }).strict(),
      /** The run that produced the image. Do not fill this in without running the code. */
      run: z
        .object({
          date: isoDate,
          /** AI model that wrote and ran the code, such as Claude Opus 5.6. Write none if no AI was used. */
          aiModel: z.string().min(1),
          seed: z.string(),
          environment: z.array(z.object({ name: z.string(), version: z.string() }).strict()).min(1),
        })
        .strict(),
      tips: z.array(z.object({ text: z.string(), origin }).strict()),
      review,
    })
    .strict(),
});

export const collections = { papers, methods, tools, datasets, figures, usages, workflows, guides };
