# Week 13 extra: my numbers

Fill in "Before" in Part A, and "After" in Part E.

| What                                                          | How                                                       | Before                                                                          | After                                                                   |
| ------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| SQL queries for one `GET /books`                            | `X-Query-Count` header (DevTools, Network, Headers)     | 14                                                                              |                                                                         |
| Q1 time, plan                                                 | `npm run explain` in `api/`                           | 1.90 ms, SCAN books                                                             | 0.11 ms, SEARCH books USING COVERING INDEX books_genre_title (genre=?) |
| Q2 time, plan                                                 | `npm run explain`                                       | 1.75 ms, SCAN books, USE TEMP B-TREE FOR ORDER BY                             | 0.01 ms, SCAN books USING COVERING INDEX books_title                   |
| Q3 time, plan                                                 | `npm run explain`                                       | 2.38 ms, SCAN books, USE TEMP B-TREE FOR ORDER BY                             | 0.01 ms, SEARCH books USING COVERING INDEX books_genre_title (genre=?) |
| Q4 time, plan                                                 | `npm run explain`                                       | 3.22 ms, SCAN books                                                            | 2.43 ms, SCAN books USING COVERING INDEX books_title                   |
| Bytes of `GET /books?pageSize=50`                           | `curl` with `Accept-Encoding: gzip` (handout, Part A) | 7861                                                                            | 1352                                                                    |
| First download: `index-….js`                               | `npm run build` in `web/` (size and gzip size)        | size: 349.30 kB, gzip: 60.14 kB                                                 |                                                                         |
| List page: Performance / Accessibility / Best practices / SEO | Lighthouse, Desktop                                       | performance: 100<br />accessibility: 80<br />best practices: 100<br />SEO: 83   |                                                                         |
| List page: LCP / CLS                                          | Lighthouse, Desktop                                       | LCP: 0.5 s , CLS: 0                                                             |                                                                         |
| Book page (`/books/1`): the 4 scores                        | Lighthouse, Desktop                                       | performance: 100 <br />accessibility: 90<br />best practices: 100<br />SEO: 92 |                                                                         |

Problems Lighthouse showed on the list page (Part A):

1. the image elements don't have [alt] attributes (accessibility and SEO)
2. select elements do not have associated label elements (accessibility)
3. background and forground colors do not have sufficient contrast ratio (accessibility)
4. the html element does not have a [lang] attribute (accessibility)
5. document does not have a meta description (SEO)

Problems that only the keyboard test showed (Part E):
