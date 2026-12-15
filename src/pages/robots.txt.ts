import type { APIRoute } from 'astro';
import { withBase } from '../lib/url';

export const GET: APIRoute = ({ site }) => {
  const sitemap = site ? new URL(withBase('/sitemap-index.xml'), site).href : undefined;
  const body = ['User-agent: *', `Disallow: ${withBase('/admin')}`, sitemap ? `Sitemap: ${sitemap}` : '']
    .filter(Boolean)
    .join('\n');
  return new Response(`${body}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
