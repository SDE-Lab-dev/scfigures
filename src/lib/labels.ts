export const ORIGIN = {
  paper: { en: 'From the paper', ja: '原著の記載', note: { en: 'Written in the paper or an official database', ja: '論文または公式データベースに書かれていること' } },
  executed: { en: 'Executed result', ja: '実行結果', note: { en: 'Obtained by actually running the analysis', ja: '実際に解析を実行して得た結果' } },
  ai: { en: 'AI-generated', ja: 'AI 生成', note: { en: 'Summaries, inferences and code written by AI', ja: 'AI が書いた要約、推測、コード' } },
} as const;
export type OriginKey = keyof typeof ORIGIN;

export const PLOT = {
  embedding: { en: 'UMAP / t-SNE', ja: 'UMAP・t-SNE' },
  heatmap: { en: 'Heatmap', ja: 'ヒートマップ' },
  dotplot: { en: 'Dot plot', ja: 'ドットプロット' },
  trajectory: { en: 'Trajectory', ja: '軌跡' },
  velocity: { en: 'RNA velocity', ja: 'RNA velocity' },
  network: { en: 'Network', ja: 'ネットワーク' },
  dendrogram: { en: 'Dendrogram', ja: '樹形図' },
  enrichment: { en: 'Enrichment plot', ja: 'エンリッチメントプロット' },
  barcoderank: { en: 'Barcode rank plot', ja: 'バーコードランクプロット' },
  volcano: { en: 'Volcano plot', ja: '火山図' },
  track: { en: 'Genome track', ja: 'ゲノムトラック' },
  density: { en: 'Density curve', ja: '密度曲線' },
  scatter: { en: 'Scatter plot', ja: '散布図' },
  spatial: { en: 'Spatial plot', ja: '組織切片の図' },
  barplot: { en: 'Bar plot', ja: '棒グラフ' },
  alluvial: { en: 'Alluvial plot', ja: '帯でつないだ積み上げ棒グラフ' },
} as const;

export const AVAILABILITY = { open: { en: 'Public', ja: '公開' }, restricted: { en: 'Restricted', ja: '制限あり' }, not_stated: { en: 'No statement found', ja: '記載を確認できず' } } as const;
