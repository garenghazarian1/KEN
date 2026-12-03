# Services Page Architecture

Last updated: 3 December 2026

## Route
- `src/app/[locale]/(site)/(navPages)/services/page.jsx` — server page. It wraps `ServiceMenu` in `Suspense`. The catalog is cached for up to 1 hour (`getServiceSectionsCached`).

## Data pipeline
1. `getServiceSectionsCached(locale)` — calls `getServiceCatalog(locale)` (admin public API, `cache: "no-store"`), then trims the tree. `"use cache"` + `cacheLife("hours")`, tag `service-catalog`.
2. `buildServiceSections(services)` — category → subcategory → item tree
3. `ServiceMenu` — client UI (browse, search, layout modes)

## Search
- `src/lib/business/serviceSearch.js` — MiniSearch index over flattened catalog
- `buildServiceSearchCatalog()`, `searchServices()`, `suggestServiceTitles()`
- Live autocomplete + ranked full-text results in `ServiceMenu`

## URL persistence (refresh-safe navigation)
- `src/utils/serviceCategoryUrl.js`
- `?category=<categoryId>` — open category focus view
- `?sub=<subId1,subId2>` — open subcategory accordions (validated against active category)
- `?service=<serviceId>` — open one service inside the active category
- `syncServiceMenuToUrl()` uses `history.pushState` / `replaceState` (not `router.replace`)
- Invalid/stale ids fall back to all-categories grid

## UI components (`ServiceMenu.jsx`)
- Category grid → `CategoryFocusView` (hero + services)
- `SubcategoryAccordion` per group
- Layout switcher: horizontal carousel / vertical list / grid
- WhatsApp booking banner, sticky search with suggestions
- A service photo uses that service’s own Cloudinary image only. Subcategory rows have no photo. The desktop board uses the category image until a chosen service has its own.
- Chosen services live in `localStorage` (`ken-booking-services`) and in `BookingDock`, mounted from the root layout. Add slides the sheet up. Continue adding leaves a count bar on every page. Back does not clear the list.

## Graph edges (key)
- `ServicesPage()` → `getServiceSectionsCached()`, `ServiceMenu`
- `ServiceMenu()` → `serviceSearch`, `serviceCategoryUrl`, `serviceImages`, `cloudinary`
