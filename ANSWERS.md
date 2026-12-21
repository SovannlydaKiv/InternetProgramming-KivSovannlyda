# Week 11 Answers

### 1. Why do `findMany` and `count` run in one transaction? What could go wrong if they did not?
Running them in one transaction ensures both queries see the exact same snapshot of the database. If they ran separately and someone created or deleted an event in between, the page items and `total` count wouldn't match—so the UI could show the wrong number of pages or an empty last page.

### 2. A client sends `sort=passwordHash`. What would happen without the `@IsIn` check?
Without `@IsIn(SORT_FIELDS)`, any column name from the query string would be passed straight into Prisma's `orderBy`. Even if Prisma rejected an invalid column with a 500 error, allowing arbitrary fields lets a client probe the database schema or sort by internal/sensitive fields (like `passwordHash` if querying users).

### 3. Name three ways to tell a file's type: the file name, the `Content-Type` header, the first bytes. Which can the client fake, and which does our API trust?
The client can easily fake both the file name (just rename `notes.txt` to `photo.png`) and the `Content-Type` header (set it to `image/png` in the request). Our API trusts the first bytes of the actual file (its magic bytes), which `ParseFilePipeBuilder` checks before accepting the upload.

### 4. Why does the request logger not log request bodies or the `Authorization` header?
Request bodies can contain sensitive data like passwords, emails, or personal info, and the `Authorization` header contains the user's live JWT token. Logging them would leak secrets into plain-text logs that anyone with log access could read or replay.

### 5. The search box waits 300 ms before it asks the server, and the store ignores out-of-date answers. Describe the bug each one prevents.
Waiting 300 ms (debouncing) prevents firing a wasted API request on every single keystroke while the user is still typing. Ignoring out-of-date answers (`latest`) prevents a race condition where a slow response from an earlier search arrives after a newer search and overwrites the screen with stale results.