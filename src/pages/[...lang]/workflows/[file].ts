import type { APIRoute } from 'astro';
import { graph } from '../../../lib/graph';
import { LANGS } from '../../../lib/i18n';
import { scriptExt, toNotebook, toScript } from '../../../lib/workflow-files';

export async function getStaticPaths() {
  const all = await Promise.all(
    LANGS.map(async (l) => {
      const lang = l === 'en' ? undefined : l;
      return (await graph(l)).workflows.flatMap((w) => [
        { params: { lang, file: `${w.id}.${scriptExt(w)}` }, props: { body: toScript(w, l) } },
        { params: { lang, file: `${w.id}.qmd` }, props: { body: toNotebook(w, l) } },
      ]);
    }),
  );
  return all.flat();
}
export const GET: APIRoute = ({ props }) => new Response(props.body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
