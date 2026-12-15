# Setup Guide

How to take this portfolio from code to a live, artist-editable website.
Allow about 30–45 minutes the first time.

- **Live site:** https://humayoun-alamgir.github.io/artist/
- **Editor (Studio):** https://humayoun-alamgir.github.io/artist/admin
- **Repository:** https://github.com/humayoun-alamgir/artist

## How it fits together

```
Artist edits at /admin ──► Sanity (stores text + images)
                              │ webhook on publish
                              ▼
                        GitHub Actions ──► builds site ──► GitHub Pages (live)
```

- **Sanity** holds the content: art types, artworks, images and site settings.
- **GitHub Actions** builds the static site whenever code is pushed or content is published.
- **GitHub Pages** hosts the result.

---

## Step 1: Create the Sanity project

1. Go to https://www.sanity.io/manage and sign up. You can sign in with GitHub or Google. The free plan is enough for a portfolio.
2. Click **Create new project** and name it, e.g. "Artist Portfolio".
3. If it asks about a dataset, create one called **`production`**.
4. On the project's page, copy the **Project ID**. It's a short code like `a1b2c3d4`.
5. Go to **Datasets** and check that `production` is **Public**. The site reads published content without a password, so it has to be public. Unpublished drafts stay private either way.

## Step 2: Allow the site to talk to Sanity (CORS)

The editor at `/admin` runs in the browser, so Sanity has to trust the addresses it's opened from.

In Sanity Manage → **API** → **CORS origins** → **Add CORS origin**, add both:

| Origin | Allow credentials |
|---|---|
| `http://localhost:4321` | ✅ ticked |
| `https://humayoun-alamgir.github.io` | ✅ ticked |

Enter the origin only, with no `/artist` path. "Allow credentials" must be ticked, or login at `/admin` fails.

## Step 3: Run it locally (optional, recommended)

```sh
cp .env.example .env
```

Edit `.env`:

```
PUBLIC_SANITY_PROJECT_ID=a1b2c3d4      # your ID from step 1
PUBLIC_SANITY_DATASET=production
```

Then:

```sh
npm install
npm run dev
```

- **Site:** http://localhost:4321
- **Editor:** http://localhost:4321/admin. Log in with your Sanity account.

Notes:

- `.env` is ignored by git, so it is never committed.
- If `PUBLIC_SANITY_PROJECT_ID` is empty, the site builds from bundled **sample content**. Sample pages show a yellow banner and are marked `noindex`, so search engines won't index them.
- Content is pulled in at build or start time. Restart `npm run dev` to see newly published content.

## Step 4: Add the first content

In the Studio, do it in this order, because artworks need a type to belong to:

1. **Site settings:** artist name, tagline, search engine description, bio, photo, email, social links. Click **Publish**.
2. **Art types:** create one per kind of work (e.g. "Scratchboard", "Pen & Ink").
   - Click **Generate** next to *Web address*.
   - Set *Menu order* (1, 2, 3).
   - Click **Publish**.
   - Each type gets its own gallery page and menu link. A type appears on the site once it has at least one published artwork.
3. **Artworks:** for each piece:
   - Required: art type, image, title, *Image description* and web address (click **Generate**).
   - Optional: year and description.
   - *Image description* is not shown on the page. Screen readers and Google use it.
   - Tick *Show on home page* to include the piece in that type's home page selection. If none are ticked, the first 3 of the type are shown.
   - Click **Publish**.
4. Optionally, go back to Site settings and choose a **Home page hero artwork**.

## Step 5: Turn on GitHub Pages

1. In the repo, open **Settings → Pages**.
2. Under **Build and deployment** → **Source**, choose **GitHub Actions**.

## Step 6: Give the build your Sanity project ID

In the repo, go to **Settings → Secrets and variables → Actions → Variables** tab → **New repository variable**.

| Name | Value | Required |
|---|---|---|
| `PUBLIC_SANITY_PROJECT_ID` | your project ID | Yes. The build fails without it. |
| `PUBLIC_SANITY_DATASET` | `production` | No. Defaults to `production`. |

> ⚠️ Use the **Variables** tab, **not Secrets**, and **not** Settings → Environments.
> The workflow only reads repository variables. Values saved elsewhere arrive empty.
> The project ID isn't sensitive: it's visible in the site's browser code anyway.

You don't set the site URL or base path. The workflow reads them from the Pages settings automatically, including a custom domain if you add one later.

## Step 7: First deploy

1. In the repo, open **Actions** → **Deploy to GitHub Pages** → **Run workflow** → **Run workflow**.
2. Wait about 1–2 minutes until both jobs (**build**, **deploy**) show a green ✓.
3. Open https://humayoun-alamgir.github.io/artist/ and hard-refresh (Cmd+Shift+R).

You should see your own content, styled, with no yellow "Sample content" banner.
If the build fails, open the failed step to read the error (see [Troubleshooting](#troubleshooting)).

## Step 8: Rebuild automatically when the artist publishes

Without this step, published changes only go live when someone runs the workflow by hand.

### 8a. Create a GitHub token

This token is only allowed to trigger this repo's builds.

1. Open GitHub → your avatar → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Fill it in:
   - **Name:** `sanity-rebuild-artist`
   - **Expiration:** 1 year. Put a reminder in your calendar, because when the token expires the site silently stops updating.
   - **Repository access:** *Only select repositories* → `artist`
   - **Permissions** → Repository permissions → **Contents: Read and write**. *Metadata: Read* is added automatically.
3. Click **Generate** and copy the token (`github_pat_…`). It is shown only once.

### 8b. Create the webhook in Sanity

Go to Sanity Manage → **API** → **Webhooks** → **Create webhook**:

| Field | Value |
|---|---|
| Name | `Rebuild site` |
| URL | `https://api.github.com/repos/humayoun-alamgir/artist/dispatches` |
| Dataset | `production` |
| Trigger on | ✅ Create ✅ Update ✅ Delete |
| Filter | `_type in ["artType", "artwork", "siteSettings"]` |
| Projection | `{"event_type": "sanity-publish"}` |
| Status | Enabled |
| HTTP method | `POST` |
| HTTP headers | `Authorization` = `Bearer github_pat_…` (your token)<br>`Accept` = `application/vnd.github+json` |
| Drafts | Off (only published changes should rebuild) |

### 8c. Test it

1. Edit any artwork title in `/admin` and click **Publish**.
2. In GitHub **Actions**, a new run should appear within seconds, triggered by `repository_dispatch`.
3. In Sanity, the webhook's **attempts log** should show **204**. That's GitHub's "success, no content" response.

## Step 9: Invite the artist

1. In Sanity Manage → **Members** → **Invite**, enter the artist's email.
2. Give them the **Editor** role. If your plan only lists Administrator and Viewer, use Administrator.
3. They accept the invite and create a Sanity login.
4. Send them https://humayoun-alamgir.github.io/artist/admin.

The artist never needs GitHub. Their whole workflow is: **edit → Publish → live in about 2 minutes.**

## Step 10 (optional): Custom domain

This is better for branding and SEO, and removes `/artist` from the URLs.

1. **DNS at your domain registrar:**
   - For the root domain, add four **A** records pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`.
   - For `www`, add a **CNAME** pointing to `humayoun-alamgir.github.io`.
2. **GitHub:** Settings → Pages → **Custom domain**. Enter the domain, wait for the DNS check, then tick **Enforce HTTPS**.
3. **Sanity CORS:** add `https://yourdomain.com` with credentials ticked.
4. **Re-run the workflow.** URLs switch to the new domain automatically. The editor is now at `https://yourdomain.com/admin`.

## Step 11: Tell Google about the site

1. Go to https://search.google.com/search-console → **Add property** with the site URL, and verify it. The HTML-tag method works: the tag goes in the `<head>` in `src/layouts/Base.astro`.
2. Under **Sitemaps**, submit `sitemap-index.xml`.

---

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Build fails with "PUBLIC_SANITY_PROJECT_ID is empty" | The variable isn't a **repository variable**. Add it on the Variables tab (step 6), not under Secrets or Environments. |
| Live site has no styling and shows sample content | It was deployed by an older workflow that didn't detect the Pages URL automatically. Pull the latest code and re-run the workflow. |
| `/admin` shows "Project not found" | Wrong project ID, or the site was built before the variable was set. Fix it and re-run the workflow. |
| `/admin` login loops or shows a CORS error | The origin is missing in step 2, or "Allow credentials" isn't ticked. |
| Publishing doesn't update the site | Check the webhook attempts log in Sanity. **401** means a bad or expired token; **404** means a wrong URL, or a token without access to the repo. |
| An artwork doesn't appear | It's unpublished, has no art type or no image, or its type was deleted. |
| A type doesn't appear in the menu | It has no published artworks yet. That's intentional. |
| Changes don't show locally | Restart `npm run dev`. Content is loaded at start-up. |
