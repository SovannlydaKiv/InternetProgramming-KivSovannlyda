# Week 13 extra: explain it

2 to 4 sentences each.

**1. `GET /books` sent 14 queries before B1 and 2 after. What is the N+1 problem? What happens to the number of queries when `pageSize` goes from 12 to 50, before and after your fix?**

> The N+1 problem happens when the API runs 1 query to fetch a list of N items and then N extra queries in a loop to fetch related data (like each book's author). When `pageSize` goes from 12 to 50, the old code would send `52` queries (2 base queries + 50 extra queries, or 51 if counting 1 list query + 50), whereas after the fix it stays at `2` queries regardless of `pageSize`.

**2. Q4 (`title LIKE '%moon%'`) did not get much faster with your indexes. Why not? And why not simply add an index on every column?**

> A normal B-tree index keeps values sorted from the start of the string, so a leading `%` wildcard (`'%moon%'`) cannot jump to matching rows and SQLite still has to scan the index. We don't index every column because each index takes extra disk space and slows down writes (`INSERT`, `UPDATE`, `DELETE`) since SQLite has to keep every index updated.

**3. `/genres` has `public, max-age=86400`, `/books` has `no-cache` and `/reservations` has `private, no-store`. Explain each choice in one sentence. What could go wrong if `/reservations` had `max-age=86400`?**

> `/genres` rarely changes and is the same for everyone, so shared caches and browsers can safely reuse it for 24 hours. `/books` uses `no-cache` so browsers can store a copy but must revalidate it with the server (`ETag` / `304 Not Modified`) before showing it to avoid stale book data. `/reservations` uses `private, no-store` because it is personal, changing data that should never be saved on shared proxies or reused from cache. If `/reservations` had `max-age=86400`, users would see outdated reservation lists for up to a day—and a shared cache could even serve one student's reservations to another user.

**4. In the starter, Lighthouse did not complain about the search box (D4), and it never noticed the card that only worked with a mouse (D6). Why can a tool miss these? Name one more check that only a person can do.**

> Automated tools like Lighthouse mainly inspect static HTML attributes and CSS rules, so they may not catch missing `<label>` elements when a placeholder exists or know that a `<div @click>` is meant to be an interactive link. A check only a person can do is verifying with a keyboard and screen reader that the focus order makes sense, the visible focus ring is easy to spot, and spoken labels and error messages are actually clear and helpful.

**5. Why does a single-page app need code to move the focus after a click on a link (D10), when a normal website with one HTML file per page does not?**

> In a normal multi-page website, clicking a link triggers a full browser page load that automatically resets focus to the top of the new document and updates the tab title. In a single-page app, Vue Router swaps out the page content inside the existing HTML document without reloading, so without explicit code (`focusMainHeading` and `document.title`), focus stays behind on the old link or disappears.
