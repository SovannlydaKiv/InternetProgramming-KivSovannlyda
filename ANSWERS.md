# Week 08 Answers

**Name: Kiv Sovannlyda**

**ID: p20240001**

1. Give one request on the Campus Events API that returns 401 and one that returns 403. What is the difference?

> One request that returns 401 is `POST /events` without a token; with a valid student token it returns **403**, and the difference is that a 401 means the request is unauthenticated, while a 403 means the user is authenticated but lacks permission.

2. The database leaks. Why can the attacker not log in as Dara, even though they have her passwordHash? What would change if we had used SHA-256 without a salt?

> Dara's Argon2 password hash is not her password or a login token; the API accepts the actual password and verifies it against the hash. Argon2 makes guessing costly and uses a salt, while unsalted SHA-256 is fast and lets attackers use precomputed hashes and compare users with matching passwords.

3. The JWT payload says "role": "STUDENT". A student edits it to ORGANISER and sends it. Which line of code refuses it, and why?

>`jwt-auth.guard.ts` calls `this.jwt.verifyAsync<JwtPayload>(token)`, by editing the role, it changes the signed token so verification rejects it as invalid rather than trusting the edited payload.

4. The Vue router guard already hides /events/new from students. Why must the API check the role again?

> The router only controls what the browser displays, and a user can bypass or modify client-side checks. The API must enforce the organiser role on every request, which it does with `JwtAuthGuard` and `RolesGuard`.

5. We keep the token in localStorage. What can an XSS attack do with it, and what would an httpOnly cookie change?

> An XSS attack can read a token from `localStorage` and steal it. An `httpOnly` cookie blocks JavaScript from reading the cookie, though XSS could still make requests as the user; CSRF protections are also important for cookies.