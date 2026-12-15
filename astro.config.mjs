// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import sanity from '@sanity/astro';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');

// SITE_URL: full origin, e.g. https://username.github.io or https://artistname.com
// BASE_PATH: '/' for a custom domain or user page, '/repo-name' for a project page
const site = env.SITE_URL || 'https://example.github.io';
const base = env.BASE_PATH || '/';

// In CI, refuse to deploy the sample site: a missing variable would otherwise go live unnoticed.
if (process.env.GITHUB_ACTIONS === 'true' && !env.PUBLIC_SANITY_PROJECT_ID) {
  throw new Error(
    'PUBLIC_SANITY_PROJECT_ID is empty. Add it in GitHub: Settings → Secrets and variables → Actions → Variables tab → New repository variable.',
  );
}

// Locally, a valid-format placeholder lets the site build with sample content before Sanity is set up.
const projectId = env.PUBLIC_SANITY_PROJECT_ID || 'placeholder';
const dataset = env.PUBLIC_SANITY_DATASET || 'production';

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [
    sanity({
      projectId,
      dataset,
      apiVersion: '2025-01-01',
      useCdn: false,
      studioBasePath: '/admin',
    }),
    react(),
    sitemap({ filter: (page) => !page.includes('/admin') }),
  ],
});
