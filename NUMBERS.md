# Week 13 Numbers

## Part A: Build & Network Baseline
- **Main JS bundle (`index-*.js`):**
  - Before: `162.22 kB` raw / `58.14 kB` gzipped
  - After: `95.29 kB` raw / `34.04 kB` gzipped (`index-DxMJMsDZ.js`)
- **`GET /events?sort=startsAt&order=asc&page=1&pageSize=6`:**
  - Before: `1633` bytes (`Content-Encoding`: none)
  - After: `337` bytes with `Content-Encoding: br` (`371` bytes with `gzip`), `Cache-Control: no-cache`, `ETag: W/"661-+yogkY5c/CLPhQA2FqPxp2SF7wU"`, `Vary: Origin, Accept-Encoding`
- **Lighthouse — List page (`http://localhost:5173/`):**
  - Before: *Not recorded before edits (re-measure from unmodified `week13-starter.zip` if needed; handout notes starter A11y was `82`).*
  - After: Perf `100` | A11y `100` | Best Practices `100` | SEO `100` | FCP `0.3 s` | LCP `0.3 s` | TBT `0 ms` | CLS `0` | Speed Index `0.3 s`
- **Lighthouse — Event detail (`http://localhost:5173/events/2`):**
  - Before: Perf `100` | A11y `96` | Best Practices `96` | SEO `83` | LCP `0.8 s` | CLS `0`
  - After: Perf `100` | A11y `100` | Best Practices `100` | SEO `100` | FCP `0.2 s` | LCP `0.7 s` | TBT `0 ms` | CLS `0` | Speed Index `0.2 s`

**Why a student on a phone with a weak connection sees a slower page than Lighthouse says:**
Lighthouse runs locally against a fast CPU and local server with minimal latency, packet loss, or concurrent users. A student on a mid-range phone over weak 3G/4G usually has slower JavaScript parsing and much higher round-trip times for API requests and uncached images.

## Part B: API Benchmarks
- **P1 N+1 query count (`GET /bookings`):**
  - Before (starter N+1): `N + 1` queries (1 for bookings + 1 per booking for its event; e.g., `5` queries for 4 bookings — calculated from the starter pattern, not re-run on the unmodified starter).
  - After (with `include`): `2` `prisma:query` lines (`SELECT ... FROM "Booking"` + 1 batched `SELECT ... FROM "Event" WHERE "id" IN (...)`), constant regardless of the number of bookings (verified via `LOG_QUERIES=true` as Dara; DB currently had 0 bookings).
- **P2 Compression (`GET /events?pageSize=10`):**
  - Without compression: `2696` bytes
  - With gzip: `437` bytes
  - With brotli (`br`): `398` bytes
- **P3 ETag & Cache-Control:**
  - `GET /events/1` returned `Cache-Control: no-cache` and `ETag: W/"12d-sJfr037kv4zT/N+0tv5PPsp1aAs"`.
  - With `If-None-Match`, it returned `304 Not Modified` with no body.
  - **Did the API still run the database query?** **Yes.** Verified with `LOG_QUERIES=true`: `prisma:query SELECT "public"."Event"."id", ... FROM "public"."Event" WHERE ("public"."Event"."id" = $1 AND 1=1)` still executed for the `304` request (`2 ms`) because Express checks/generates the `ETag` after the controller returns the response body. ETag saves network bandwidth, not DB work.
- **P4 `EXPLAIN ANALYZE`:**

| Query | Before (node / rows removed / time) | After (node / rows removed / time) |
| :--- | :--- | :--- |
| `WHERE category = 'sport'` | `Seq Scan` / `49005` / `2.978 ms` | `Index Only Scan` / — / `0.125 ms` |
| `ORDER BY title ASC, id ASC LIMIT 10` | `Sort → Seq Scan` / — / `6.867 ms` | `Index Scan` / — / `0.089 ms` |
| `WHERE "organiserId" = 2` | `Seq Scan` / `49506` / `2.703 ms` | `Index Only Scan` / — / `0.140 ms` |
| `WHERE title ILIKE '%lab%' LIMIT 10` | `Seq Scan` / `50006` / `9.853 ms` | `Seq Scan` / `50006` / `9.591 ms` |

**Which query did not get faster with a normal index, and why?**
`SELECT * FROM "Event" WHERE title ILIKE '%lab%' LIMIT 10` (`9.853 ms` → `9.591 ms`) stayed a `Seq Scan`. A normal B-tree index is ordered from the start of the string and is case-sensitive, so a leading `%` wildcard with case-insensitive `ILIKE` cannot narrow the scan.

- **Tests:** `38` unit tests and `67` e2e tests passing in `api/` (from prior run); `71` tests passing in `web/` (re-verified).

## Part C: Audit Findings (W1–W8)

| Item | What we found | Tool | How we fixed it |
| :--- | :--- | :--- | :--- |
| **W1** (`EventCard.vue` images) | Card images were missing `alt`, `width`/`height` (CLS risk), and lazy loading. | axe test, Lighthouse | Added `alt`, `loading="lazy"`, `width="400"`, and `height="200"`. |
| **W2** (`EventCard.vue` headings) | Heading level skipped from `<h1>` to `<h4>` (`heading-order`). | axe test, Lighthouse | Changed `<h4>` to `<h2>`. |
| **W3** (`NotificationToasts.vue`) | Icon-only `.close` button had no accessible name (`button-name`); screen reader announced only "button". | axe test, Lighthouse | Added `aria-label="Dismiss notification"`. |
| **W4** (`index.html` & `public/`) | Missing `lang`, `<meta name="description">`, favicon (`404` console error), and `robots.txt`. | Lighthouse, axe test, DevTools Console | Added `lang="en"`, `<meta name="description" ... />`, `public/favicon.svg` + `<link rel="icon">`, and `public/robots.txt`. |
| **W5** (Contrast) | Low contrast on `.meta`, `.warn`/`.badge`/`.error`, `.count` (`#6b7280` on `#f3f4f6`), `.list li span` (`#6b7280`), and `.card.full` using `opacity: 0.7` (which fades text contrast inside the card). | Lighthouse (color contrast is disabled in jsdom axe tests) | Darkened `.meta`, `.count`, and `.list li span` to `#4b5563`; darkened `.warn`/`.badge`/`.error` to `#b91c1c`; replaced `opacity: 0.7` on `.card.full` with a `1px solid #d1d5db` border. |
| **W6** (`router/index.ts` bundle) | All 6 pages were eagerly imported into the initial `index-*.js` bundle (`162.22 kB` raw). | Build output, router inspection | Kept `EventsPage` eager and lazy-loaded the other 5 routes with `() => import(...)`, reducing `index-*.js` to `95.29 kB` raw. |
| **W7** (Focus, skip link, tab titles) | No skip link before the menu, focus was not moved after SPA route changes, and the tab title stayed static. | Keyboard, axe test | Added `Skip to main content` link in `App.vue`, moved focus to `<h1>` and updated `document.title` in `router.afterEach`, and watched `event` in `EventDetailPage.vue` to set `${ev.title} · Campus Events`. |
| **W8** (`LoginPage.vue` form errors) | Invalid fields were not marked `aria-invalid`, linked to their error message, or focused after failed submit. | Keyboard, axe test | Added `aria-invalid`, `aria-describedby`, matching error `id`s, and auto-focus on the first invalid input. |


