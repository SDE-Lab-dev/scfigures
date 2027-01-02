// Preview images shown when a page is shared (og:image). Only figures made here are used, not the originals.
import { readFileSync } from 'node:fs';
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { graph } from '../../lib/graph';
import { HOME_FIGURES, OG } from '../../lib/og';

export async function getStaticPaths() {
  const g = await graph('en');
  const src = (id: string) => {
    const guide = g.guidesOfFigure(id)[0];
    if (!guide) throw new Error(`No image for the link preview: ${id}`);
    return guide.data.image.src;
  };
  return [
    { params: { name: 'home' }, props: { images: HOME_FIGURES.map(src) } },
    ...g.figures.map((f) => ({ params: { name: f.id }, props: { images: [src(f.id)] } })),
  ];
}

const white = '#ffffff';
const fit = (src: string, width: number, height: number) =>
  sharp(`public${src}`).flatten({ background: white }).resize(width, height, { fit: 'contain', background: white }).png().toBuffer();

export const GET: APIRoute = async ({ params, props }) => {
  const { images } = props as { images: string[] };
  const parts = params.name === 'home'
    ? [
        { input: await sharp(readFileSync('.github/assets/logo-light.svg'), { density: 200 }).resize({ height: 72 }).png().toBuffer(), left: 40, top: 28 },
        // Three columns and two rows
        ...await Promise.all(images.map(async (src, i) => ({ input: await fit(src, 360, 236), left: 40 + (i % 3) * 380, top: 120 + Math.floor(i / 3) * 250 }))),
      ]
    : [{ input: await fit(images[0], OG.width - 60, OG.height - 50), left: 30, top: 25 }];
  const jpg = await sharp({ create: { width: OG.width, height: OG.height, channels: 3, background: white } })
    .composite(parts).jpeg({ quality: 88, chromaSubsampling: '4:4:4' }).toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg' } });
};
