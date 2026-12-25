**Compare polling, Server-Sent Events and WebSockets for the live seat count. Which would you pick if you could not install socket.io, and why?**
> Polling keeps asking the server over and over on a timer, which wastes requests and adds delay. Server-Sent Events (SSE) keeps one HTTP connection open for the server to push updates one way, while WebSockets open a two-way connection. Without `socket.io`, I would pick SSE because browsers only need to listen for updates while changes still happen over normal HTTP, and SSE has automatic reconnection built in.

**Data is still changed only with HTTP requests. The socket only announces changes. Give two reasons for this design.**
> Keeping changes on HTTP lets us reuse standard status codes (`400`, `401`, `409`), validation pipes, and middleware without rebuilding them for sockets. It also keeps things clean: the database transaction finishes first, and the socket just announces the result afterward.

**A forged token connects as anonymous. Which messages does it get, and which can it never get?**
> An invalid token is ignored and logged, so the client stays connected as anonymous without joining any `user:<id>` room. It still gets public `seats` broadcasts since those go to everyone, but it can never get private `notification` messages meant for a specific user's room.

**The API runs on two servers behind a load balancer. Dara's booking is handled by server 1, and the organiser's socket is connected to server 2. What goes wrong, and what is the usual fix?**
> Socket.IO rooms live in each server's own memory, so when server 1 calls `notify`, it only reaches sockets connected to server 1 and misses the organiser on server 2. The usual fix is a shared pub/sub adapter like `@socket.io/redis-adapter` so both servers share events through Redis.

**The server restarts at 10:59 and the 11:00 reminder job never runs. What happens to the reminders? How would a job queue help?**
> The server restarts at 10:59 and the 11:00 reminder job never runs because `@Cron` only runs in memory, missing the 11:00 run means every event in that 23–24 hour window gets skipped and students never get reminded. A persistent job queue (or storing a `reminderSentAt` field in Postgres) fixes this by remembering what still needs to run and catching up after a restart.
