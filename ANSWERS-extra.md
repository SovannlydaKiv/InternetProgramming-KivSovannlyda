# Week 12 Extra Practice: Campus Print Queue

**1. POST /jobs answers 202 Accepted, not 201 Created. What does 202 promise, and what would go wrong if the request waited until the job was printed?**

> A 202 Accepted promises that the server received the job and put it in the queue, not that printing is finished. If the request waited for a 20-page job to print, the user would just sit there staring at a loading spinner, and proxies or browsers would often time out and drop the connection before it finished.

**2. live.ts loads the list in the open listener, after the stream is connected. What could the page miss if it loaded the list first and opened the stream after? Why does the store compare version before it replaces a job?**

> If we loaded the list first and opened the stream second, a job could start or finish in the gap between those two calls and the page would miss the update. Comparing `version` makes sure an older snapshot from the initial `GET /jobs` response never overwrites a newer update that already came through the live stream.

**3. This app uses Server-Sent Events, the main practice used socket.io. Why are SSE enough here? Give one feature that would make you switch to WebSockets.**

> Server-Sent Events are enough because updates only flow one way—from the server to the browser—and normal HTTP requests already handle creating or canceling jobs. We would switch to WebSockets if we needed two-way, real-time messaging on the same connection, like live chat or interactive collaborative editing.

**4. Why wait longer after each failure (exponential backoff) instead of retrying at once? Think of a mail server that is down and 200 jobs that all retry together.**

> If a mail server goes down and 200 jobs all retry right away at the same time, they will just hammer it and keep it down. Waiting longer after each failure spreads the retries out and gives the struggling service time to recover.

**5. The API restarts while 3 jobs are waiting. What happens to them? What would a real job queue (for example BullMQ with Redis, lecture slide 22) change?**

> Since this app stores jobs in memory, restarting the API wipes out the 3 waiting jobs completely. A real job queue like BullMQ with Redis saves jobs outside the Node process, so they survive restarts and get picked back up automatically when the worker comes back online.