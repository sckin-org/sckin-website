# sckin-website

Source for [sckin.org](https://sckin.org) — the public website of **SCKIN**
(Sickle Cell Knowledge and Information Network), a 501(c)(3) nonprofit making
information about sickle cell disease universally accessible.

## Stack

- **Next.js** (App Router, TypeScript)
- **Tailwind CSS v4**, driven by CSS custom properties — see
  [`docs/tokens.md`](docs/tokens.md)
- **Content:** Markdown + YAML frontmatter in [`content/`](content/)
- **Internationalization:** a `[locale]` route segment via
  [`src/middleware.ts`](src/middleware.ts); English-only at launch with
  **unprefixed** URLs (`/mission`, not `/en/mission`). See
  [`src/lib/i18n.ts`](src/lib/i18n.ts).
- **Hosting:** **Vercel (Pro)** — auto-deploys on push to `main`, preview URLs
  per PR.

> **Design status:** the visual design ships separately as a Claude Design
> handoff. Components are currently unstyled placeholders. See
> [`docs/design-spec.md`](docs/design-spec.md).

## Local development

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

Requires **Node 20 or newer**.

### Environment variables

Copy [`.env.example`](.env.example) to `.env.local` and fill in
`GOOGLE_SHEETS_WEBHOOK_URL` (the Google Apps Script Web App that receives the
Contact and SickleCellPedia Pro form submissions — see
[`docs/apps-script-endpoint.js`](docs/apps-script-endpoint.js)). It is read
server-side only and must never be committed. On Vercel, set it under
Project → Settings → Environment Variables.

## Content workflow

**All page copy lives in Markdown, not in code.** To change what the site says,
edit a file under `content/` and push — Vercel rebuilds and redeploys `main`
automatically.

```
edit content/*.md  →  git push origin main  →  Vercel rebuilds  →  live
```

### How content maps to pages

| File                              | Page / route           |
| --------------------------------- | ---------------------- |
| `content/home.md`                 | `/`                    |
| `content/mission.md`              | `/mission`             |
| `content/about.md`                | `/about`               |
| `content/impact.md`               | `/impact`              |
| `content/sicklecellpedia.md`      | `/sicklecellpedia`     |
| `content/sicklecellpedia-pro.md`  | `/sicklecellpedia-pro` |
| `content/responsible-ai.md`       | `/responsible-ai`      |
| `content/publications.md`         | `/impact/publications` |
| `content/contact.md`              | `/contact`             |
| `content/news.md`                 | `/news` and `/news/{id}` (copy and labels only) |

> URLs are unprefixed for English. When a second locale is added it is prefixed
> (e.g. `/fr/mission`, `/fr/impact/publications`) while English URLs stay the
> same. See the Internationalization note above.

Each file has **structured fields in YAML frontmatter** (the part between the
`---` fences) and **prose in the body** below. Keep the frontmatter field names
as they are — they are typed in [`src/lib/content.ts`](src/lib/content.ts) and
consumed by the page components. Placeholder values are marked `[PLACEHOLDER]`.

Routes `/donate`, `/whatsapp`, and `/feedback` are not content-driven — their
copy lives in the page components under `src/app/`.

### Sickle Cell News (stories come from an API)

News stories are **not** files in this repo. Stories approved in the review
portal are served by the content pipeline's public, read-only website API, and
the site reads them on the server
([`src/lib/news-api.ts`](src/lib/news-api.ts)). The contract is `docs/api.yaml`
in the `sckin-content-pipeline` repo. This replaced the earlier plan for an
external DAG to write `content/news/*.md`.

- **`WEBSITE_API_URL`** is the API's base address (server-side only, not a
  secret). **Unset means News is off:** `/news` shows its intro and "In
  development", and story addresses return 404. Set it for Preview only until
  the production API exists. The production deployment also refuses the
  development API's address.
- **Freshness:** answers are cached for about 60 seconds and are never shown
  past two minutes old without asking the API again. A story appears or
  disappears within about two minutes, with no deploy.
- **Failure:** replies are checked against the contract, with a 10-second
  timeout. On a failure the last good copy stays up for at most 6 hours; after
  that, or with no copy, the page shows a short message. A failure is never
  shown as "not found". One list item that does not fit the contract is logged
  with its id and left out; the rest of the list still shows.
- **Addresses and titles:** a story lives at `/news/{uuid}` and its browser
  title is "News from {publisher}, {date}". The headline must not go in either,
  because Google Analytics receives both.
- **No `generateStaticParams` on the story page.** The `[locale]` layout sets
  `dynamicParams = false`, so generating ids would make every later story a 404.
- **No pictures:** loading a publisher's image would send visitors' details to
  that publisher.

## Project layout

```
content/            Markdown page content (edit this to change copy)
docs/               requirements, design spec, design tokens, Apps Script endpoint
public/images/      images referenced from content
src/app/[locale]/   routes (App Router), scoped to the locale segment
src/app/api/         form submission route handlers (never localized)
src/middleware.ts   locale routing: rewrites unprefixed → default locale
src/components/     shared components (header, footer, news card, form)
src/lib/content.ts  typed Markdown/frontmatter loader (locale-aware)
src/lib/i18n.ts     locale config + href helper
src/lib/nav.ts      navigation model
amplify.yml         legacy — retained from the earlier hosting evaluation; unused now that hosting is Vercel
```

## Deployment

Pushing to `main` triggers a **Vercel** production deploy; every PR gets a
preview URL. The domain cutover to `sckin.org` (currently on GoDaddy) happens
after launch. (`amplify.yml` is a leftover from the earlier hosting evaluation
and can be removed.)
