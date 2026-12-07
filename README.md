# Week 9 practice: security audit of Campus Events

This starter app contains ten intentional security mistakes for the Week 9 practice.
They have now been fixed and verified with the provided tests. See [AUDIT.md](./AUDIT.md)
for the attack evidence and [ANSWERS.md](./ANSWERS.md) for the written questions.

## Setup

Same database and schema as week 8 (no new migration).

```bash
cd api
cp .env.example .env
# Set JWT_SECRET to a cryptographically random value of at least 32 characters
docker compose up -d          # or use your own PostgreSQL
npm install                   # helmet and @nestjs/throttler are already in package.json
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
cd ../web && npm install && npm run dev
```

## Verify the fixes

```bash
cd api
npm test
npm run test:e2e
cd ../web
npm test
```

## M3 reminder

Milestone M3 (integrated app: Vue on your real API, with login and roles) is due this week, with a short demo in class. Run the same
10 checks on your own project before you hand it in.
