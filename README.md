# Artist Portfolio

Static portfolio site: **Astro** for the pages, **Sanity** for the content and images, **GitHub Pages** for hosting.
The artist edits content at `/admin`. Publishing triggers a rebuild, and the change is live in about 1–2 minutes.

## Local development

```sh
cp .env.example .env        # fill in PUBLIC_SANITY_PROJECT_ID once you have one
npm install
npm run dev                 # http://localhost:4321  (Studio: /admin)
npm run build               # type-check + static build into dist/
```

Without `PUBLIC_SANITY_PROJECT_ID`, the site builds from sample content in `src/lib/sample.ts`. A banner marks the pages as sample content, and `noindex` is set so search engines don't index them.

## One-time setup

See **[SETUP.md](SETUP.md)** for the full step-by-step guide. Summary:

1. **Sanity project.** Create one at https://www.sanity.io/manage (free plan).
   - Note the project ID.
   - Dataset: `production` (public).
2. **CORS.** In Sanity Manage → API → CORS origins, add `http://localhost:4321` and your live URL, both with *Allow credentials* ticked.
3. **Invite the artist.** In Sanity Manage → Members, invite them with the Editor role.
4. **GitHub repo**
   - Settings → Pages → Source: **GitHub Actions**.
   - Settings → Secrets and variables → Actions → **Variables** tab (not Secrets) → New repository variable:
     - `PUBLIC_SANITY_PROJECT_ID`: your project ID (required: the build fails without it)
     - `PUBLIC_SANITY_DATASET`: optional, defaults to `production`
   - The site URL and base path are detected from the Pages settings automatically.
5. **Auto-rebuild on publish**
   - Create a fine-grained GitHub token for this repo only, with permission *Contents: Read and write*.
   - In Sanity Manage → API → Webhooks, add a webhook:
     - URL: `https://api.github.com/repos/<owner>/<repo>/dispatches`
     - Trigger on: Create, Update, Delete
     - Filter: `_type in ["artType", "artwork", "siteSettings"]`
     - Projection: `{"event_type": "sanity-publish"}`
     - HTTP method: POST
     - Headers:
       - `Authorization: Bearer <token>`
       - `Accept: application/vnd.github+json`
6. **Custom domain (optional).**
   - Add `public/CNAME` containing the domain.
   - Point DNS at GitHub Pages and set the domain under Settings → Pages.
   - Re-run the workflow: URLs switch to the new domain automatically.

## For the artist

Go to `<site>/admin` and sign in.

- **Site settings:** your name, tagline, bio, photo, email and social links.
- **Art types:** one per kind of work (e.g. Scratchboard, Pen & Ink). Each gets its own gallery page and menu link.
  - A type appears on the site once it has at least one artwork.
- **Artworks:** add a piece with its art type, image, title, year and description.
  - Also fill in *Image description*. It isn't shown on the page, but screen readers and Google use it.
  - Tick *Show on home page* to include it in that type's selection on the home page. If none are ticked, the first 3 are shown.
  - Use the crop tool's focus point so thumbnails frame the piece well.
- Click **Publish**. The live site updates in about 2 minutes.

## Structure

| Path | Purpose |
|---|---|
| `sanity/schemas/` | CMS fields the artist edits |
| `src/lib/sanity.ts` | GROQ query and normalization of the data into typed content |
| `src/lib/content.ts` | Content loader (Sanity or sample content) |
| `src/layouts/Base.astro` | Meta tags, canonical URL, Open Graph, JSON-LD |
| `src/pages/` | Home, `[type]/` gallery per art type, `[type]/[slug]/` artwork detail, about, contact, robots.txt |
| `.github/workflows/deploy.yml` | Build and deploy on push, on Sanity publish, or manually |
