## Week 10b: Playwright E2E Testing

### 1. In Part D you created the events through the API, but booked through the page. Why not do everything through the page? Why not everything through the API?

>   Creating events via the API in `createEvent` is much faster and avoids testing the event form over and over, which would slow down the suite and cause unrelated failures if that form breaks. Booking through the page tests the real user flow—checking form validation, button states, network requests, and UI updates—which API calls alone would skip.

### 2. The 47 Vue component tests pass with a fake API. Name one bug that only a Playwright test can find, and say why the component tests miss it

>   Playwright can catch CORS misconfigurations or request/response mismatches between Vue and NestJS, such as sending a field with the wrong type or failing to clear an expired token on reload. The Vue component tests miss these because `mockFetch` fakes the network with hardcoded responses instead of hitting the real NestJS API and PostgreSQL database.

### 3. Why is await expect(page).toHaveURL('/my-bookings') reliable when expect(page.url()).toContain('/my-bookings') is not?

>   `page.url()` checks the browser URL immediately at the exact moment the click finishes, which is usually before the booking API call completes and Vue Router redirects. `await expect(page).toHaveURL('/my-bookings')` automatically polls and retries for up to 5 seconds until the navigation finishes.

### 4. Your test passes alone and fails when the whole suite runs. Give two possible causes and how you would find which one it is

>   Two common causes are shared database state (like parallel tests modifying or counting the same seeded event) and port or rate-limit collisions (such as hitting `AUTH_RATE_LIMIT` when multiple workers log in simultaneously). I would track it down by running with `--workers=1` to see if parallelism causes the failure, and checking the HTML report's Trace and Network tabs for unexpected API data or `429`/`409` responses.

### 5. E2 mocks the booking request. What does that test prove, and what does it not prove?

>   E2 proves that the frontend handles a `409 Conflict` error properly by showing the server's message in an alert and re-enabling the Book button so the user isn't stuck. Because `page.route` intercepts the call before it hits the server, it does not prove that the real NestJS backend actually returns a 409 or enforces seat limits in PostgreSQL.