# Week 10 Answers

**Name: Kiv Sovannlyda**

1. The unit tests pass with a fake PrismaService. Name two bugs they can never find, and the kind of test that finds them
    > A fake database cannot catch database-level constraint errors or malformed Prisma queries and raw SQL syntax errors, because the mock simply returns whatever value the test configured and to catch those bugs tests like integration or e2e tests running against a real PostgreSQL instance are needed

2. Why do the e2e tests use their own database, reset before every test, and run one file at a time
    > Using a separate test database prevents test runs from wiping or corrupting real development data, while resetting the tables before every test ensures each test starts from a known state so earlier tests cannot leave leftover rows that break later ones. Finally, running one file at a time stops parallel test suites from colliding on the same tables and causing flaky race conditions

3.	A double click sends two bookings at the same moment. Why does “find a booking first, then create one” not stop it, when the unique constraint does?
    > When two requests arrive at the exact same moment, both can run `findFirst` before either has inserted a row, so both see "no booking" and proceed to create one. A database unique constraint on `(userId, eventId)` is enforced atomically inside PostgreSQL, so the second insert is immediately rejected with a `P2002` error regardless of timing

4.	Coverage is 100% for a service. Does that mean the service has no bugs? Give an example.    
    > No, 100% line coverage only proves every line was executed at least once, not that all edge cases, boundary conditions, or missing checks were tested like for example, if a service uses `<` instead of `<=` when checking remaining seats, or forgets an ownership check entirely, every existing line can still execute and pass while leaving a logic or security bug

5.	In Part B you checked what the app sent to the API and what the user sees, not the component's variables. Why is that better?       
    > Testing what the user sees on screen and what HTTP requests leave the app verifies that the component actually works end to end with the router, store, and template and it also lets you refactor internal variable names or state structure later without breaking tests that should still pass