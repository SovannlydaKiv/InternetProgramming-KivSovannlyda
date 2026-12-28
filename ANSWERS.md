## Week 13 QNA

**1. What is the N+1 problem? How did you see it, and how many queries did `GET /bookings` send before and after your fix?**

> The N+1 problem happens when you run 1 query to get a list of rows, then 1 more query for each row to grab related data. I saw it with `LOG_QUERIES=true`, where loading bookings triggered a separate `SELECT` on `"Event"` for each one. Before the fix it sent `N+1` queries (5 for 4 bookings), and after adding `include` it sent just 2 queries (1 for bookings and 1 batched `IN (...)` for events) no matter how many bookings there are.

**2. Explain the difference between `no-cache`, `no-store` and `max-age=31536000, immutable`, with one route of Campus Events for each.**

> `no-cache` lets the browser keep a copy but check with the server via `ETag` before reusing it, which fits `GET /events` so seat counts stay fresh without resending unchanged data. `no-store` stops the browser and proxies from saving the response at all, so I used it on private routes like `GET /bookings`. `max-age=31536000, immutable` caches a file for a year without checking again, which works for uploaded images under `/uploads/...` since their filenames are unique.

**3. An index made one of your queries much faster. Why not add an index on every column?**

> Every index takes extra disk space and slows down writes, since Postgres has to update all of them on every insert, update, or delete. It also gives the query planner more work, and some searches like `ILIKE '%lab%'` can't even use a normal B-tree index anyway.

**4. Lighthouse gave the starter 82 for accessibility, and all automated tests pass after your fixes. Name two accessibility problems that no automated tool can find.**

> Automated tools can check that an image has an `alt` attribute, but they can't tell if the text actually describes the image well. They also can't judge whether keyboard tab order and focus flow make sense when a real person navigates the page without a mouse.

**5. Why does a single-page app need code to move the focus after navigation, when a normal website does not?**

> On a normal website, clicking a link loads a brand-new page, so the browser automatically resets focus to the top and announces the new title. In an SPA, JavaScript just swaps the content inside `#app` without reloading, so focus stays stuck on the old link unless you move it to the new `<h1>` yourself.
