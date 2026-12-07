# Week 9 answers

### 1. Why does Prisma's `contains` stop SQL injection?

Prisma sends the query structure separately from the search value, binding the user's input as a
parameter; quote characters and SQL operators therefore remain ordinary text. The unsafe
hand-written query concatenated the input into SQL before sending it, so the database parsed
attacker-supplied text as part of the command.

### 2. Why did `whitelist: true` not stop the role field?

The original `RegisterDto` declared `role` and decorated it with validators, so it was a whitelisted
property and passed validation. Removing `role` from the DTO makes it an unknown field, and
`forbidNonWhitelisted: true` then rejects the registration with 400.

### 3. Why does an Authorization header help against CSRF?

Browsers do not automatically attach an application's bearer token from an Authorization header
to cross-site requests, unlike cookies, so an attacker cannot normally induce an authenticated
request just by making the victim visit a page. If tokens move to cookies, use `Secure`, `HttpOnly`,
and appropriate `SameSite` settings, plus CSRF tokens or strict origin checks for state-changing requests.

### 4. What does CORS protect, and what does it not protect?

CORS controls whether browser JavaScript from another origin can read a response; it does not
stop the request from reaching the API or protect the API from curl, servers, or other non-browser
clients. Thus the evil-origin test still gets HTTP 200, but without an allow-origin header the browser
does not reveal the response to that page's script.

### 5. What happens to rate limiting behind Nginx?

If Express sees every request as coming from `127.0.0.1`, the limiter groups legitimate users
under one key and an attacker may also share that key. Set Express `trust proxy` to the known
Nginx hop count and configure Nginx to replace, not blindly trust, client-supplied forwarded-IP
headers so the limiter can use the actual client address safely.
