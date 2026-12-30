# Jiveh Aesthetics website

Next.js 16 (App Router, static export) + Sanity Studio embedded at `/cms`, Tailwind CSS v4, hosted on **SiteGround** as plain files. Rebuilt from the WordPress/Elementor site at smilesbyjiveh.com by TTR Digital Marketing: same pages, same URLs, same text and photos, with an editorial redesign (see Design).

- **Content:** everything is editable in `/cms`. Until Sanity has content (or a field is left empty), the site shows the built-in content from `lib/data`, so it never breaks.
- **Forms:** `/appointment/` and the home page "Contact Us" section embed the practice's GoHighLevel form ("Smiles by Jiveh Main Form", `o5N2Cg1KTnReA0wS8Jh2`), so every request goes straight into GoHighLevel; nothing else to set up. Typing `off` as the form ID in `/cms` shows the website's own form instead, which posts to `/api/lead.php` (PHP on SiteGround) and on to a GoHighLevel inbound webhook (`GHL_WEBHOOK_URL`); without that webhook it asks the visitor to call (it never shows a false "thank you").
- **Reviews:** the same Elfsight Google reviews widget as the old site (ID in Site settings). Clear the ID to show the reviews stored in `/cms` instead.
- **SEO fields outside the CMS:** `seo/overrides.json` can hold a page's title, description, canonical, structured data and missing alt text, by page address; it wins over the CMS and the built-in content (`lib/seo-overrides.ts`). TTR OS writes it by pull request. To go back to the page's own fields, take its entry out.

## Design

Premium and minimal: a full-screen film banner, generous ivory space, small-caps section labels, teal gradient bands, framed photos, quiet scroll reveals.

- **Brand palette** (`app/globals.css`): teal leads. Large areas use the gradient `#8FB1B8` (top) / `#81A5AC` (mid) / `#4F6D73` (base) (`.band-teal`; `.teal-base` is the deep base). Navy `#1A223D` is for the logo and headline type only, never a background. Beige `#D2C7AA` is an accent only (hairlines, italic accents on teal). Ivory `#F5F2E9` for grounds, cards and type on teal; white for photo borders (`.photo-frame`). Ivory type only sits on the deep teal base (4.98:1); every text pairing passes WCAG AA.
- **Logo**: the supplied file, unaltered, on light grounds (header and ivory footer).
- **Fonts** (`app/layout.tsx`): Newsreader (light display serif, its italic for accent phrases) and Manrope for text.
- **Headings** go through `components/ui/Display.tsx`: one-sentence headings of four words or fewer become uppercase statements; longer ones get a colour accent on their last phrase. Every heading is one plain text node (no inner tags, so every reader gets the exact words and spaces); the accent is drawn with the CSS Custom Highlight API (`lib/accent-script.ts`). The home banner headline's italic second sentence is CSS `::first-line`. Words never change.
- **Home rhythm**: film banner (headline and both calls to action solid from the first paint, on a deep-teal scrim) → philosophy and three stacking pillar cards → consultation photo and story → services gallery → Dr. Jiveh → Why Choose cards → before & after carousel (labelled Before / After) → reviews → three-step process (stacking cards) → contact → closing banner (the live site's banner photo beside the text, nothing laid over it).
- **Images follow the live site page by page and section by section.** Do not move a photo to another section or page, swap it, or add stock/AI images; new design touches use type, colour and shape instead.
- **Faces are never cut or covered.** Photos with people are cropped around the faces (`lib/data/focal.ts`, generated from the faces in each photo: the crop position that keeps every head in frame whenever the frame can hold it); portrait photos in split sections and squarer page-banner photos keep their own shape; no text or overlay sits on a face. The home banner: on phones and upright tablets the film/poster is a 16:9 band with the headline under it; on landscape screens the type sits low, where the film has no faces.
- **Words follow the live site exactly**, page by page and section by section; sections repeated from another live page (Why Choose, the process) use that page's words verbatim.
- **Stacking cards** (`components/ui/StackCards.tsx`): each card is sticky a little lower than the one before, stays fully readable for a pause (the gap between cards, about a third of the screen) and then shrinks/dims slightly as the next one covers it. On short screens (under 600px tall, e.g. a phone held sideways) they are an ordinary list, so nothing is trapped or clipped.
- **Motion**: headline lines rise in (always fully opaque), sections fade/slide in on scroll, photos drift and parallax gently, cards stack; all off for visitors who prefer reduced motion.
- **No text on photos** except the banner headline (on a deep-teal fade); **less to read**: long paragraphs fold behind "Read more", treatment topics open on tap on phones; all text stays in the HTML.

### Home banner video

`components/home/HeroVideo.tsx` plays the banner video over the banner photo, muted, looping and inline, on phones, tablets and computers, and only fades it in once the browser reports it is actually playing; otherwise the photo stays (no black box, no spinner).

- **Best: a video file.** Put `hero.mp4` (H.264) and ideally `hero.webm` (VP9) in `public/videos/` and set `heroVideoFiles` in `lib/data/images.ts` (e.g. `{ mp4: "/videos/hero.mp4", webm: "/videos/hero.webm" }`), or put an `.mp4` link in the CMS "Background video" field. Aim for 1920×1080 or 1280×720, 10–20 s, no audio, under about 6 MB.
- **Fallback: YouTube** (the CMS link). YouTube can refuse to play an embedded video (bot checks, blockers, autoplay rules); the player plays seconds 2–47 (skipping the opening logo and closing card), has every YouTube control hidden, stays invisible until it is actually playing, and is removed only if YouTube reports an error. A video file is still the reliable path.

## Pages (URLs unchanged from WordPress)

| URL | What |
|---|---|
| `/` | Home: video hero, intro cards, about, services slider, Dr. Jiveh, before/after, Google reviews, Contact Us (GoHighLevel form), call-to-action band |
| `/who-we-are/`, `/meet-dr-jiveh/`, `/insurance-payment-options/` | Practice pages |
| `/appointment/` | GoHighLevel appointment form, contact info, map (`/appoinment/` redirects here, in `.htaccess` and `vercel.json`) |
| 24 treatment pages, e.g. `/general-dentistry/`, `/dental-implants/` | One template (`app/(site)/[slug]`), content in `lib/data/treatments.ts` and Sanity "Treatment" documents |
| New pages, e.g. `/dentist-wellington-fl/` | Sanity "Page" documents (`/cms` > More pages), same template folder (`app/(site)/[slug]`): the title as the H1, then the text, in the white card of a blog post. None yet; see "New pages" below |
| `/privacy-policy/` | New (the old site had none); linked from the form and footer |
| `/blog/` | Lists posts from `/cms` (none yet: hidden from search until the first post) |
| `/cms` | Sanity Studio |

## Setup

1. **Sanity project:** `3wz2011s`, dataset `production` (the defaults in `sanity/env.ts`).
2. **CORS:** in sanity.io/manage > API > CORS origins, allow `http://localhost:3000`, `https://smilesbyjiveh.com` and `https://www.smilesbyjiveh.com` with credentials (needed for `/cms`).
3. **Load the content into Sanity (once):** create an Editor token (sanity.io/manage > API > Tokens), put it in `.env.local` as `SANITY_WRITE_TOKEN`, then `npm install && npm run seed`. Running it again only adds missing documents; `npm run seed -- --force` overwrites the CMS with the built-in content; `npm run seed -- --dry-run` checks everything without writing. Delete or rotate the token afterwards.
4. **Run:** `npm run dev`, then open http://localhost:3000 and http://localhost:3000/cms.

## Hosting on SiteGround

`npm run build` writes the whole site to `out/`: HTML pages, `_next/` scripts, `_img/` WebP photos, `api/lead.php` (the form) and `.htaccess` (redirects, security headers, caching). Upload the **contents** of `out/` into `public_html`.

The site is served by Vercel now. The old SiteGround upload job (`.github/workflows/deploy-siteground.yml`) was removed on Dec 28, 2026 (TTR-5687); it is in the git history if it is ever needed again.

| Secret / variable | Value |
|---|---|
| `SG_FTP_SERVER` | FTP host (Site Tools > Site > FTP Accounts > Manage > FTP credentials) |
| `SG_FTP_USERNAME` / `SG_FTP_PASSWORD` | an FTP account whose folder is `smilesbyjiveh.com/public_html` |
| `GHL_WEBHOOK_URL` (secret) | Optional: only used when a page's GoHighLevel form ID is set to `off` in `/cms` (the website's own form). Until it is set, that form asks visitors to call instead. The workflow writes it to `api/lead-config.php`, which `.htaccess` never serves. |
| `NEXT_PUBLIC_GHL_CHAT_WIDGET_ID` (variable) | GoHighLevel chat widget ID. The chat stays hidden until it is set. |

### Preview on SiteGround first, then go live

The site does not need Sanity to go live: with the CMS empty it shows the built-in content (the old site's text and photos). Any address other than `smilesbyjiveh.com` (the preview subdomain, Vercel) sends `X-Robots-Tag: noindex`, so previews never compete with the live site in Google.

**1. Preview (WordPress stays live, nothing changes for visitors)**
1. Site Tools > Domain > Subdomains: create `new.smilesbyjiveh.com` (DNS is at SiteGround, so it works at once). Site Tools > Security > SSL Manager: get a Let's Encrypt certificate for it.
2. Site Tools > Site > FTP Accounts: create an account whose folder is the subdomain's `public_html` (shown when you create it, e.g. `new.smilesbyjiveh.com/public_html`). Under Manage > FTP credentials, note the host.
3. GitHub > Settings > Secrets and variables > Actions: add `SG_FTP_SERVER`, `SG_FTP_USERNAME`, `SG_FTP_PASSWORD`.
4. Actions > "Deploy to SiteGround" > Run workflow (branch `claude/relaxed-einstein-6hs0h7`). About 3 minutes. Then check https://new.smilesbyjiveh.com: pages, the GoHighLevel form on `/appointment/` and on the home page (a test entry should appear in GoHighLevel).

**2. Go live (switch smilesbyjiveh.com to the new site)**
1. Site Tools > Security > Backups > Create backup (the rollback point: restoring it brings WordPress back as it was).
2. Site Tools > Site > FTP Accounts: create an account whose folder is `smilesbyjiveh.com/public_html` and put its username/password in the `SG_FTP_USERNAME` / `SG_FTP_PASSWORD` secrets (the host stays the same).
3. Run the workflow again. It uploads the new site into `public_html` next to the WordPress files and replaces WordPress's `.htaccess`; `index.html` is served before WordPress's `index.php`, so the new site takes over at once. WordPress files stay on disk (old `/wp-content/uploads/` image links keep working); `/wp-admin` and `/wp-login.php` answer 410.
4. Site Tools > Speed > Caching: flush the Dynamic Cache. Check https://smilesbyjiveh.com, then `/appoinment/` (should land on `/appointment/`) and `/wp-admin` (410).
5. Google Search Console: submit `https://smilesbyjiveh.com/sitemap.xml`. Delete the preview subdomain (or leave it: it is noindex).

Every push to `main` or the development branch deploys again, and so does each Sanity publish once the webhook below is set.

**Publish → live:** in sanity.io/manage > API > Webhooks, add a webhook: URL `https://api.github.com/repos/TTRDigital/Smiles-by-Jiveh/dispatches`, method POST, triggers create/update/delete, projection `{"event_type": "sanity-publish"}`, headers `Authorization: Bearer <GitHub fine-grained token with Contents: read and write on this repo>` and `Accept: application/vnd.github+json`. Each publish then rebuilds and uploads the site (about 3 minutes).

Also turn on Site Tools > Security > SSL Manager (Let's Encrypt) and HTTPS Enforce. `.htaccess` sends `www.smilesbyjiveh.com` and `http://` to `https://smilesbyjiveh.com`.

**Google:** the old site's Google tag (Site Kit, `GT-TBVN7SPV`) and Tag Manager (`GTM-KW9CW8P7`) are built in (`lib/integrations.ts`); `NEXT_PUBLIC_GA_ID` / `NEXT_PUBLIC_GTM_ID` override them, `off` disables one. After going live, disconnect Site Kit's WordPress plugin only once the new site is serving.

## Vercel preview (smiles-by-jiveh.vercel.app)

Vercel has no PHP and ignores `.htaccess`, so Vercel builds (the `VERCEL` variable is set) run as a normal Next.js app instead of the static export (`next.config.ts`):

- the website's own form (when a GHL form ID is `off`) posts to `app/api/lead/route.vercel.ts`, the same handler as `lead.php` (keep the two in sync);
- `/cms` inner URLs render on demand;
- redirects (`/appoinment/`, and `/api/lead.php` to the Vercel handler) are in `vercel.json`.

In Vercel > Project > Settings > Environment Variables, set `GHL_WEBHOOK_URL` (and `NEXT_PUBLIC_GHL_CHAT_WIDGET_ID` for the chat), then redeploy. Without them, the website's own form (only used when a GHL form ID is `off`) asks visitors to call and the chat stays hidden. Every Vercel page sends `X-Robots-Tag: noindex` (`vercel.json`).

## Editing in /cms

- **Settings > Site settings:** phone, email, address, hours, menus, footer columns, reviews widget, header button.
- **Settings > Shared sections:** "Why Choose Jiveh Aesthetics", "Our Process" and the reviews heading, shown on many treatment pages.
- **Pages:** Home, Who We Are, Meet Dr. Jiveh, Insurance & Payment Options, Book An Appointment, Privacy Policy. On Book An Appointment and in the Home "Contact Us" section, "GoHighLevel form ID" picks the embedded GHL form; type `off` to show the website's own form instead (sent through `GHL_WEBHOOK_URL`).
- **Treatments:** by category (General / Cosmetic / Restorative). Each page is a header plus sections: details with table of contents, cards, text and photo, FAQ, or a shared section.
- **Reviews / FAQs / Blog posts:** collections.
- **More pages:** new pages at `/<url>/` (title, URL, text with headings, SEO). An address already used by the site or a treatment is refused.

## Development

```bash
npm run dev        # local site
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm run build      # production build (static export to out/)
```

- `lib/data/*`: built-in content (fallbacks and seed source). `lib/data/images.ts` lists every local photo with its alt text.
- `lib/content.ts`: GROQ queries plus the merge over the built-in content (fetched at build time).
- `public/.htaccess`, `public/api/lead.php`: the SiteGround side (redirects, headers, form).
- `sanity/schemaTypes`: CMS schema. `scripts/seed.ts`: loads the built-in content into Sanity.

## Draft preview for TTR OS's page fixer (any Vercel deployment, production included)

`GET /api/preview?path=/dental-implants/&exp=<unix seconds>&sig=<hex>` with `sig = HMAC-SHA256(PREVIEW_SECRET, "<path>\n<exp>")` (hex) turns on Next draft mode and redirects to the page, which then reads Sanity **drafts** (`lib/sanity/fetch.ts`). It works on the production deployment too, so TTR OS can open a draft without a separate preview deployment; visitors without the signed link never get draft mode. `exp` must be in the future and at most 30 days away. A bad signature or an expired link answers 401; a malformed link or a missing `PREVIEW_SECRET` or `SANITY_READ_TOKEN` answers 404. `GET /api/preview/exit?path=/blog/my-post/` turns draft mode off again. The routes are `app/api/preview/**/route.vercel.ts`, so they only exist in Vercel builds, never in the SiteGround export.

Blog drafts that were never published (for example TTR OS's staging check, a draft `post` with slug `ttr-os-staging-check`) open at their real address `/blog/<slug>/`: in draft mode `proxy.vercel.ts` serves blog posts from `app/(site)/blog-draft-preview/[slug]/page.vercel.tsx`, which renders on request (drafts read uncached with the token) with the same metadata as the live post (no noindex: only a signed link opens it, and the Vercel-host `X-Robots-Tag` is skipped in draft mode). Without draft mode that page answers 404, and any slug that is not a post still answers 404.

On Vercel, `skipTrailingSlashRedirect` is on and `proxy.vercel.ts` makes the same trailing-slash redirects Next.js made before for every page; only `/api/...` answers with or without the slash, so TTR OS can call `/api/preview?...` and `/api/revalidate` directly.

`smiles-by-jiveh.vercel.app` still 301s visitors to `smilesbyjiveh.com` (`vercel.json`), except `/api/...` and requests in draft mode (the `__prerender_bypass` cookie a signed preview link sets), so TTR OS can open signed previews on the Vercel address.

`lib/sanity/fetch.ts` treats `draftMode()` outside a request (`generateStaticParams` at build time) as "not draft"; before, the Vercel build failed there as soon as `PREVIEW_SECRET` and `SANITY_READ_TOKEN` were set.

Set in the Vercel project (names only; never in the repo): `PREVIEW_SECRET`, `SANITY_READ_TOKEN` (Viewer token, used only in draft mode).

## New pages (Sanity type `page`, for TTR OS v2)

TTR OS stages a new page as a draft document of type `page`; the page lives at `/<slug>/` (one part, small letters, numbers and dashes, trailing slash). Fields: `title` (the H1), `slug.current`, `body` (portable text: normal, h2, h3, h4, bullet and numbered lists, bold, italic, links), `seo.title`, `seo.description` (the meta description), `seo.schema` (optional JSON-LD text; without it the page gets a plain WebPage; review and rating markup is always removed), `seo.noIndex`, and `path` (`/<slug>/`). A document with only `path` and no `slug` is found by its path. Without `seo.title` the title tag is "<title> - Jiveh Aesthetics".

- The page is rendered by `app/(site)/[slug]/slug-page.tsx` (treatments and pages) through `components/pages/ContentPageArticle.tsx`. A treatment with the same address always wins, and the site's own addresses (`/appointment/`, `/blog/` and so on) can never be taken.
- Two thin route files pick the behaviour per build (`next.config.ts`): `page.static.tsx` for the SiteGround export (only pages known at build time; a publish needs the rebuild, as for everything else) and `page.vercel.tsx` for Vercel (an address that was not prerendered is rendered when first asked for).
- Draft preview: a signed `/api/preview?path=/<slug>/...` link opens the draft at its real address, also when it was never published. Without the link the address answers 404 until the page is published.
- Publish: `POST /api/revalidate/` with `{_id, _type: "page", path}` makes the published page open on Vercel at once, no rebuild. The sitemap lists published pages (not `noIndex` ones) from the next build on.

## Publish → refresh on Vercel (`/api/revalidate`)

`POST /api/revalidate` is a Sanity webhook target (`app/api/revalidate/route.vercel.ts`, Vercel builds only). It checks the `sanity-webhook-signature` header (`t=<ms>,v1=<base64url HMAC-SHA256(SANITY_REVALIDATE_SECRET, "<t>.<body>")>`, constant-time) and then refreshes the cache tags of the document's `_id` and `_type`, plus the page at the body's `path` when it is a safe site-relative path. Missing secret: 503; bad signature: 401. Every published Sanity read is tagged `sanity`, the document id (singletons) or the type (collections).

Sanity webhook: URL `https://smilesbyjiveh.com/api/revalidate/` (with the trailing slash), POST, create/update/delete, projection `{_id, _type, path}`, secret = the value of `SANITY_REVALIDATE_SECRET` in Vercel. The site uses trailing slashes (`trailingSlash: true`), so paths look like `/dental-implants/`.

Page fields the fixer uses: `seo.title`, `seo.description`, `seo.schema` (JSON-LD text; replaces the generated structured data when valid), image `alt`, and `path` (e.g. `/dental-implants/`). `npm run fill-paths` fills `path` on existing documents (`-- --dry-run` first).
