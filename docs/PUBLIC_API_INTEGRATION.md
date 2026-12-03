Last updated: 3 December 2026
Last verified against code: 18 November 2026 (working tree)

# Public API Integration (Admin System)

The service catalog is read from the Garen admin system over its read-only public HTTP API (`getServiceCatalog`). That catalog path does not use Mongoose.

`connectServicesDB` in `src/lib/db/mongoose.js` (line 48) is used by assistant models (`src/lib/assistant/models.js` lines 14 and 92) and lead events (`src/lib/leads/leadEvent.js` lines 2 and 91). It uses `MONGODB_URI` and `SERVICES_MONGODB_DB_NAME` (default `beauty-admin`).

`connectDB` (`src/lib/db/mongoose.js` lines 43–45, default database `ken-loyalty`) also reads `MONGODB_URI` and currently has no caller.

## Configuration

All in `src/config/constants.js`:

| Constant                | Value                                   | Purpose                        |
| ----------------------- | --------------------------------------- | ------------------------------ |
| `ADMIN_PUBLIC_BASE_URL` | `https://beauty-admin-mauve.vercel.app` | Public API origin              |
| `BUSINESS_SLUG`         | `ken-beauty-salon`                      | Our business slug on the admin |
| `BUSINESS_CURRENCY`     | `AED`                                   | Fallback currency label only   |

- No auth, cookies, or API key. The service catalog route sends `Access-Control-Allow-Origin: *`. The careers and job routes do not, so this site reads them on the server and proxies applications.
- Admin API locales: `en`, `ar`. Pass `locale`; for `ar` the API contract says render `dir="rtl"`, `lang="ar"`.
- This site calls `getServiceCatalog(locale)` with the page language (`en` or `ar`) from `src/app/[locale]/(site)/(navPages)/services/page.jsx` and `src/app/api/services/catalog/route.js` (`?locale=`, only `en`/`ar` pass; anything else is `en`). `src/app/[locale]/layout.jsx` sets `lang` and `dir`. See [I18N.md](I18N.md).
- Errors: `{ code, message, details?: { fieldErrors? } }`. Treat 404 `BUSINESS_NOT_FOUND` as "no catalog".

## Endpoints

| Method | Path                                            | Purpose                        | Used by               |
| ------ | ----------------------------------------------- | ------------------------------ | --------------------- |
| GET    | `/api/public/businesses/{slug}/service-catalog` | Catalog + pricing + media      | `getServiceCatalog()` |
| GET    | `/api/public/careers/company/{businessSlug}`    | Careers board (published jobs) | `getCareersBoard()` in `src/lib/business/careers.js`, rendered by `src/app/[locale]/(site)/(navPages)/careers/page.jsx`. |
| GET    | `/api/public/jobs/{slug}`                       | Job detail + apply form config | `getPublicJob()` for `src/app/[locale]/(site)/(navPages)/careers/[slug]/page.jsx`. |
| POST   | `/api/public/jobs/{slug}/apply`                 | Submit application (multipart) | Browser posts to `POST /api/careers/[slug]/apply`, which forwards the form. These job routes do not send CORS headers, so the browser does not call the admin host directly. |
| GET    | `/api/public/businesses/{slug}/blog?locale=&page=&limit=` | Blog list (one language) | `fetchBlogList()` in `src/lib/blog/blogApi.js`, cached in `blogCache.js`, for `/[locale]/blog`. |
| GET    | `/api/public/businesses/{slug}/blog/{postSlug}?locale=` | One blog post (one language) | `fetchBlogPost()`: the proxy (real 404 / 301) and `/[locale]/blog/[slug]`. |
| GET    | `/api/public/businesses/{slug}/blog-sitemap` | All public post slugs + languages | `fetchBlogSitemap()` for `src/app/sitemap.js`. |

Planned/admin-side-only (do not call until published): branches, branch hours,
closures, contact.

## Service catalog

`src/lib/business/serviceCatalog.js`:

- `getServiceCatalog(locale = "en", branchId = null)` — fetches the API with
  `cache: "no-store"` on every request so the assistant and `/api/services/catalog`
  stay fresh; surfaces the API error `message`, and returns
  `{ businessSlug, total, services }`.
- `getServiceSectionsCached(locale = "en")` — `"use cache"`, `cacheLife("hours")`,
  tag `service-catalog`. The services page uses this. Admin changes appear within
  1 hour. It returns trimmed sections and throws if the catalog is empty or the
  fetch fails, so an error is not cached.
- `buildServiceSections(services)` — turns the flat list into
  category → subcategory → item sections for the UI, carrying media + price fields.
  A service with multiple `categoryIds` is listed under each matching folder.
- `buildServiceSearchCatalog(sections)` (`serviceSearch.js`) — MiniSearch index
  used by `/services` and Ani. Dedupes by `item.id` (first occurrence) so a
  multi-linked service is searchable once; the menu tree is unchanged.

Consumed by:

- `src/app/[locale]/(site)/(navPages)/services/page.jsx` → `src/components/serviceMenu/ServiceMenu.jsx`.
  The services page shows a photo only when an opened service has its own `imageUrls`.
  Subcategory rows are the name and chevron. The navbar sheet still shows thumbs.
- `GET /api/services/catalog` (app route) → slim sections for
  `src/components/loading/navbar/ServicesMegaMenu/ServicesMegaMenu.jsx`

### Navbar services viewer (nested accordion)

`Services` in the live top bar (`MobileNavTop`) opens a **full-height nested
accordion drawer** portaled to `document.body`. The top and bottom bars use a
solid `--color-bg-primary` fill (not iPhone glass). Categories stay on screen and expand in place; subcategories
expand under their parent. There is no Back / drill-down level. Escape closes
the drawer. On desktop, `ServicesMegaMenu` uses the same catalog in a **mega panel**
(category rail + nested pane), not a full-screen sheet. Opened with Enter or Space, the panel moves keyboard focus to the active category; Escape closes it and returns focus to the Services button. A mouse or touch open leaves focus where it was. Rows deep-link to
`/services?category=…&sub=…`. Catalog loads on first open via `/api/services/catalog`
(includes first image URL per node). Until that response arrives, the open menu
keeps the loaded layout with a brand-colour skeleton; “Loading services” stays
available to screen readers. Hover on the desktop trigger prefetches the
catalog. Rows show thumbs via Cloudinary `c_fit` transform + static category
fallbacks. The open category or subcategory becomes a **centered selected
block**; its children stay a left-aligned list. Opening a row only pushes it
up (never down). Services linked only to the parent category appear as a
collapsed **Other** row.

Category focus on the services page is persisted in the URL as `?category=<categoryId>`
and open subcategory accordions as `?sub=<subId1,subId2>` (comma-separated, scoped to
the active category). Updates use `history.pushState` / `replaceState` (not
`router.replace`) so `force-dynamic` does not refetch on every interaction. Refresh and
shared links restore the open category and expanded subcategories when ids still exist
in the catalog.

### Navbar contact sheet

`Contact` in `MobileNavBottom` opens a **full-width number sheet** in that same
between-navs band (not `/contact`). Landline, mobile, and WhatsApp come from
`src/data/stores.js`. Call, WhatsApp, and Card show Opening… before they open
the same link. A secondary “Visit contact page” link goes to `/contact`.
Escape, the Contact tab, or another bottom-nav item closes the sheet.

### Tree rules

- Flat list; build hierarchy from `parentId`; sort each level by `sortOrder` asc.
- Only `type === "item"` rows are bookable/priced (`parentId: null`, linked via `categoryIds[]`).
- `category` / `subcategory` are grouping nodes (may also carry media).
- `branchIds` null/`[]` = available at all branches.

### Pricing (render order)

1. **Primary:** display `priceLabel` verbatim — already localized, currency-suffixed,
   grouped (`From 150 AED`, `700 AED – 1,200 AED`, `25 AED each`, `Included`,
   `Price on consultation`), includes any price note.
2. **Sale:** if `priceDisplayType === "sale"` and `priceCompareAtLabel` set, show it
   struck through next to `priceLabel`.
3. **Custom only if needed:** raw fields by `priceDisplayType` (`fixed`, `from`, `range`,
   `per_unit`, `sale`, `free`, `quote`) + `priceNote`.

Never invent currency — raw numeric fields (`defaultPrice`, `priceMax`, `compareAtPrice`)
have no currency code. Prefer `priceLabel`.

Long localized `priceLabel` values must wrap inside their service card. Service-card
typography uses the global font-size tokens as `clamp()` bounds with container-relative
sizing so horizontal, grid, and vertical layouts remain readable without clipping.
Numeric amount/currency pairs such as `550 AED` use a non-breaking space so the amount
and currency always remain on the same line while the surrounding price note can wrap.

Admin-only fields are never returned: `internalCost`, `defaultCommission`, `commissionEligible`.

## Blog (guides)

Contract: the admin's `md/BLOG_WEBSITE_HANDOFF.md`. The admin writes posts (Draft / Live, English and Arabic); this site only reads them.

- **Reads:** `src/lib/blog/blogApi.js` (raw, `no-store`; the proxy imports it, so no `next/cache` there) and `src/lib/blog/blogCache.js` (`"use cache"`, `cacheLife("minutes")`, tag `blog`). Errors throw, so they are never cached.
- **Pages:** `/[locale]/blog` (12 per page, `?page=`), `/[locale]/blog/[slug]`. Components in `src/components/blog/`. Body blocks are rendered as text, never HTML; unknown block types are skipped (`blogBlocks()` in `src/lib/blog/blogContent.js`).
- **Status codes:** `src/proxy.js` calls the post API first. Missing post or language → HTTP 404 (rewrite to `/{locale}/blog-not-found`, which renders the blog 404 without throwing, so dev and build get a static shell). `POST_MOVED` → real 301 to the new slug. A wrong list page (`?page=abc` or past the last page) is 200 + `noindex`.
- **SEO:** canonical, hreflang only for languages the post has, Open Graph `article`, `BlogPosting` + `BreadcrumbList` JSON-LD. Sitemap lists each post per language with `updatedAt`.
- **Links in posts:** `https://` opens in a new tab; a site path like `/booking` gets `/en` or `/ar` from the i18n `Link`. Other schemes, `//` and paths with a backslash are dropped. Images must be `https://res.cloudinary.com` (the only next/image remote host); other image blocks are skipped. List metadata does not read `?page=` (that blocks the static shell); the post page has a `ConnectionMarker`, same as careers.
- **Buttons (`cta`):** `booking` → `BOOKING_URL` (Zenoti, same as the footer "Book"); `whatsapp` → Rixos WhatsApp, same as the floating button, counted with `recordOutbound` (placement `blog`); `{ serviceId }` → adds that service to the booking panel and opens it (name read from the cached service catalog); if the service is gone → `/services`.
- **Video:** Cloudinary URL rewritten to `q_auto,vc_auto,w_1280` MP4 + `so_0` poster; `preload="none"`.
- **Language button:** on a post without the other language (no hreflang link for it) it opens that language's `/blog` list (`src/lib/blog/blogSwitch.js`).
- **Admin ping:** `POST /api/revalidate`, header `x-revalidate-secret` = env `BLOG_REVALIDATE_SECRET` (Vercel, 16+ characters; the same value goes into the admin Blog → Website card with URL `https://www.kenbeautysalon.com/api/revalidate`). It expires tag `blog` at once. Without the env var the route answers 503 and changes show within about a minute.
- **Known limit:** the Zenoti "Book" button is not counted in lead tracking (`classifyHref` records WhatsApp, phone, email and maps only; same as the footer "Book").

## Cloudinary media

Every node (`category` / `subcategory` / `item`) can carry:

| Field       | Type             | Meaning                                                                  |
| ----------- | ---------------- | ------------------------------------------------------------------------ |
| `imageUrls` | `string[]`       | 0–10 absolute Cloudinary `secure_url`s; `[0]` is the cover. `[]` = none. |
| `videoUrl`  | `string \| null` | One optional promo video (direct `.mp4`). `null` = none.                 |

- URLs are absolute and ready for `next/image` / `<video controls preload="metadata">`. Always guard empties.
- Optimize by URL rewrite via `cldTransform(url, transform)` in `src/utils/cloudinary.js`
  (inserts e.g. `f_auto,q_auto,w_400,c_fit` after `/upload/`; no SDK). Use `c_fit` for
  service media so the full image fits inside its box without crop or stretch. Non-Cloudinary
  URLs pass through unchanged.
- `next.config.mjs` → `images.remotePatterns` allows `res.cloudinary.com` pathname `/**`
  so any admin Cloudinary cloud renders, and `beauty-admin-mauve.vercel.app` pathname `/job-logos/**` for career profession images. Lock Cloudinary to a specific cloud once confirmed.
- The URL contains a Cloudinary version segment (`/v123/`), so cache aggressively; combine with row `updatedAt`.

## History

- **3 December 2026** — Blog fixes: dev "did not produce a static shell" on `/blog` and missing posts; backslash links, non-Cloudinary images and followed 301s blocked.
- **3 December 2026** — Blog (guides) from the admin blog API: list and post pages, real 404/301 in the proxy, sitemap entries, `/api/revalidate`, footer "Guides" link.

- **2 December 2026** — English and Arabic. Catalog and careers text follow the page language (`/en`, `/ar`). Careers labels come from `components/careers/messages`; the apply form sends `applicationLocale` = page language.
- **17 November 2026** — An unknown `/careers/[slug]` returns HTTP 404 before the page streams (`src/proxy.js` checks the public job API, then `notFound()`). A real job stays 200 and its `<meta name="description">` is a short summary from the job.
- **5 November 2026** — Careers board, job page, and apply form render on this site. Board and job GETs run on the server. Apply is posted to `POST /api/careers/[slug]/apply`, which forwards multipart to the admin apply route. Page colors stay in this site's CSS. `careersPageTheme` is not applied.
- **1 November 2026** — `connectServicesDB` is used for assistant models and lead events. `connectDB` has no caller. Careers was still an external link to the admin app.
- **8 September 2026** — Navbar Services menu is a nested accordion (expand in
  place) on the top-bar drawer; desktop uses a category-rail mega panel. No
  drill-down Back. Thumbnails use `c_fit`.
- **5 September 2026** — MiniSearch catalog dedupes by service id so items
  linked to multiple folders no longer crash `/services` (`duplicate ID`).
- **11 July 2026** — Made service-card names, prices, and descriptions fluid and
  container-aware; long API price labels wrap within each card while amount/currency
  pairs remain together.
- **17 November 2026** — `/services` reads `getServiceSectionsCached` (1 hour, tag
  `service-catalog`). `getServiceCatalog` stays `cache: "no-store"` for the assistant
  and `/api/services/catalog`.
- **6 July 2026** — Service catalog fetch is always `cache: "no-store"`; `/services` used
  `dynamic = "force-dynamic"` so admin media uploads showed on the next page load.
- **22 June 2026** — Migrated the service catalog from a direct admin-MongoDB query to the
  public HTTP API; added Cloudinary media rendering (`imageUrls`, `videoUrl`) and `priceLabel`
  support. `connectServicesDB` in `src/lib/db/mongoose.js` is now unused.
