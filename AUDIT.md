# Week 9 security audit

The vulnerable behavior was reproduced against the starter before the fixes. The table records
the observed result and the expected result after the fix. The request examples in
[`api/requests.http`](./api/requests.http) can be replayed against the local app.

| Problem | Where | Attack and result | Fix | Passing test |
| --- | --- | --- | --- | --- |
| SQL injection in event search | [`events.service.ts:19`](./api/src/events/events.service.ts#L19) | `GET /events?search=%27%20OR%20%271%27=%271` returned all 6 events. The stacked `DROP TABLE` input caused a 500 and the unsafe exception filter exposed server error details. After the fix, both inputs return `200 []` and the table remains present. | Replaced the interpolated raw SQL with Prisma `contains` filters, which bind the search value as data. | `a search for %j is just text: 200 and no events`; `the tables are still there afterwards` |
| Register mass assignment | [`register.dto.ts:3`](./api/src/auth/dto/register.dto.ts#L3) and [`auth.service.ts:35`](./api/src/auth/auth.service.ts#L35) | Registering with `"role":"ORGANISER"` succeeded with 201 and created a privileged account. The same request now receives 400. | Removed `role` from the registration DTO and stopped accepting it in the service; the database default creates students. | `mass assignment: register may not choose its own role (400)` |
| Booking IDOR | [`bookings.service.ts:23`](./api/src/bookings/bookings.service.ts#L23) | Dara created a booking, then club@example.edu fetched its URL and received 200. The same request now receives 403; Dara still receives 200 and an unauthenticated request gets 401. | `findOne` now uses the existing owner check shared with cancellation. | `IDOR: a student cannot read another user’s booking by changing the id` |
| Password hash in `/auth/me` | [`auth.service.ts:66`](./api/src/auth/auth.service.ts#L66) | The response contained `passwordHash` and its Argon2 value. The response now uses the public-user projection and contains no hash. | Return `PublicUser` via `toPublicUser`, matching login and registration. | `no response contains a password hash` |
| Default JWT signing key | [`jwt-options.ts:4`](./api/src/auth/jwt-options.ts#L4) | With `JWT_SECRET` missing, the starter silently used the known literal `secret`; a token signed with that key could be forged. Missing or shorter-than-32-character keys now stop startup. | Removed the fallback, validate the configured key length, and left `JWT_SECRET` blank in `.env.example` so deployments must set it. | `refuses to start without a secret`; `refuses a short, guessable secret`; `uses the secret from the environment` |
| Stored XSS in event description | [`EventDetailPage.vue:63`](./web/src/pages/EventDetailPage.vue#L63) | An organiser's `<img src=x onerror=...>` description was inserted as an HTML element. It is now rendered literally as text; line breaks remain visible. | Replaced `v-html` with Vue interpolation and applied `white-space: pre-line`. | `shows the description as text, never as HTML` |
| Error detail disclosure | [`setup.ts:5`](./api/src/setup.ts#L5) and removed `api/src/all-exceptions.filter.ts` | A simulated database error returned its connection message and stack trace. Now it returns only `{ "statusCode": 500, "message": "Internal server error" }`; the server logs the underlying error. | Removed the custom filter that serialized unknown exceptions; Nest's default handler returns a generic 500. | `an unexpected error returns a plain 500, without the message or stack` |
| No authentication rate limit | [`auth.module.ts:14`](./api/src/auth/auth.module.ts#L14), [`auth.controller.ts:22`](./api/src/auth/auth.controller.ts#L22) | Six incorrect login attempts all returned 401. Now the first five return 401 and the sixth returns 429; registration is also limited. | Added the throttler module and applied its guard to login and registration only. | `the 6th login attempt in a minute gets 429 Too Many Requests`; `reading events is not rate limited` |
| Missing security headers / framework disclosure | [`setup.ts:14`](./api/src/setup.ts#L14) | Before the fix `X-Content-Type-Options` was absent and Express exposed its framework header. Helmet now sends `nosniff`, CSP and `SAMEORIGIN` frame protection and hides `X-Powered-By`. | Added Helmet middleware to shared app setup. | `sends security headers and hides the framework` |
| Overly permissive CORS | [`setup.ts:15`](./api/src/setup.ts#L15) | A request from `https://evil.example` received `Access-Control-Allow-Origin: https://evil.example`. The request still returns 200 after the fix, but the browser receives no allow-origin header and cannot expose the response to that origin's JavaScript. | Restrict CORS to `WEB_ORIGIN` (defaults to the local Vue dev origin); do not enable credentialed cross-origin requests. | `CORS: a page on another origin may not read our responses`; `allows the Vue dev server origin (CORS), including the Authorization header` |

## Additional checks

- The application source (`api/src` excluding generated Prisma client code and `web/src`) has no
  calls to `$queryRawUnsafe`/`$executeRawUnsafe` with user input and no `v-html`.
- Request DTOs prevent clients from supplying a role, booking owner, or event organiser id.
  Booking detail and cancellation enforce ownership; event edits enforce organiser ownership.
- `.env.example` contains no usable JWT key. No Git history audit was available because this
  workspace is not a Git repository.
- `npm audit` reported **21 API dependency vulnerabilities** (2 low, 8 moderate, 10 high,
  1 critical) and **8 web dependency vulnerabilities** (7 moderate, 1 high). The reports identify
  fixes for most findings with `npm audit fix`; some transitive API findings require a breaking
  `--force` change. Dependencies were not changed as part of this lab.
- Behind Nginx, configure Express `trust proxy` for the known proxy hop count and make Nginx
  overwrite forwarded-IP headers; otherwise requests may all share the proxy's rate-limit key.
