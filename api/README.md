# Campus Events API (week 9)

Week 8 (users, JWT, roles) plus a few "improvements" from another team. Your job this week: find what they broke.

```bash
cp .env.example .env
# Set JWT_SECRET to a cryptographically random value of at least 32 characters in .env
docker compose up -d
npm install
npx prisma migrate dev
npx prisma db seed
npm run start:dev            # http://localhost:3000
npm run test:e2e
```

- The API contract is in `docs/api-contract.md`; `requests.http` logs in and calls the protected routes.
- `src/auth/` holds the login code: the service, the JWT guard, the roles guard and `@CurrentUser()`.
- Login and registration are limited to five requests per minute. Configure `WEB_ORIGIN` for the
  Vue app's exact origin; unexpected server errors are returned as a generic 500 response.
- Event descriptions are plain text. The API uses parameterized Prisma search, ownership checks,
  Helmet headers, and refuses to start without a sufficiently long `JWT_SECRET`.
