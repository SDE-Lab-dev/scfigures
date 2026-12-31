import type { CollectionEntry } from 'astro:content';
import type { Lang } from './i18n';
import { ORIGIN } from './labels';

/** Generates the script and the notebook (Quarto) from the workflow YAML, which is the only source. */
const head = (w: CollectionEntry<'workflows'>, lang: Lang) => {
  const [origin, env] = lang === 'ja' ? ['コードの出どころ', '環境'] : ['Origin of the code', 'Environment'];
  return [w.data.title, `${origin}: ${ORIGIN[w.data.codeOrigin][lang]}`, w.data.executionNote, `${env}: ${w.data.environment.note}`];
};

export const toScript = (w: CollectionEntry<'workflows'>, lang: Lang) =>
  [...head(w, lang).map((l) => `# ${l}`), '', ...w.data.steps.flatMap((s, i) => [`# ${i + 1}. ${s.title}`, `# ${s.description}`, s.code.trimEnd(), ''])].join('\n');

export const toNotebook = (w: CollectionEntry<'workflows'>, lang: Lang) =>
  [
    '---', `title: "${w.data.title}"`, 'format: html', 'execute:', '  echo: true', '---', '',
    ...head(w, lang).slice(1).flatMap((l) => [l, '']),
    ...w.data.steps.flatMap((s, i) => [`## ${i + 1}. ${s.title}`, '', s.description, '', ...(s.caution ? [`**${lang === 'ja' ? '注意' : 'Note'}:** ${s.caution}`, ''] : []), `\`\`\`{${w.data.language}}`, s.code.trimEnd(), '```', '']),
  ].join('\n');

export const scriptExt = (w: CollectionEntry<'workflows'>) => (w.data.language === 'r' ? 'R' : 'py');
