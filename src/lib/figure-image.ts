import { existsSync } from 'node:fs';
import path from 'node:path';
import type { CollectionEntry } from 'astro:content';
import sharp from 'sharp';

const dir = path.resolve('public/figures');
export const LICENSE_URL: Record<string, string> = {
  'CC BY': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC0': 'https://creativecommons.org/publicdomain/zero/1.0/',
};

/** Path and size of the panel image. Whole figures are never used, because they may include material from other owners. A missing file stops the build. */
export async function figureImage(f: CollectionEntry<'figures'>) {
  if (!f.data.image) return null;
  const panel = `panel/${f.id}.webp`;
  if (!existsSync(path.join(dir, panel))) throw new Error(`No image for ${f.id}. Run: npm run figure:fetch -- ${f.id}`);
  const size = async (p: string) => {
    const { width, height } = await sharp(path.join(dir, p)).metadata();
    return { src: `/figures/${p}`, width: width!, height: height! };
  };
  return { panel: await size(panel) };
}
