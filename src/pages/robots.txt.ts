import type { APIRoute } from 'astro';
import { RELEASED } from '../lib/release';
export const GET: APIRoute = ({ site }) =>
  new Response(RELEASED ? `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap-index.xml', site)}\n` : 'User-agent: *\nDisallow: /\n');
