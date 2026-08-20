# Lab 07 — Broken Access Control on FakeBank (Student)

**Technique:** Access-control testing (IDOR / BOLA + privilege escalation) · **Target:** this repo, running
**Time:** ~90 min · **You will submit:** `ac-submission/` with the six artifacts listed at the end.

> **Rules of engagement.** Run this **only** against your own local copy on `127.0.0.1`. These are
> real attacks; never point them at a system you don't own. Everything here stays on localhost.

Access-control bugs are the #1 web risk (OWASP A01). Two shapes:
- **Horizontal** — reach *another user's* data at your own privilege level (IDOR / BOLA).
- **Vertical** — gain a *higher* privilege than you were granted (privilege escalation).

The scanner in Lab 01 was blind to all of this — there is no dangerous "sink," just missing checks.
You find these by *asking for things you shouldn't be allowed to have* and seeing if the server says yes.

---

## Setup

```bash
git clone https://github.com/Damodot/Reccon fakebank && cd fakebank
npm install && npm start          # runs on http://localhost:3000
mkdir ac-submission
```
Get a **low-privilege** identity to act as (a normal customer):
```bash
curl -s -X POST -H 'Content-Type: application/json' \
  -d '{"username":"john_doe","password":"password123"}' \
  http://localhost:3000/api/v1/login
```
You are now "john_doe" (id 2, role user). Everything below, you do **as this user** (or as nobody).

---

## Task 1 — Horizontal IDOR: read an account that isn't yours

The API exposes `GET /api/v1/users/:id`. You are user 2. Ask for a **different** id.
```bash
curl -s http://localhost:3000/api/v1/users/1
```
**Deliverable → `ac-submission/01-idor.json`** (the response) **+ one line:** which sensitive fields
come back that a bank must never expose, and whose account this is.

---

## Task 2 — Excessive data exposure

Try the collection endpoint with no id at all: `GET /api/v1/users`.
**Deliverable → `ac-submission/02-dump.md`:** how many accounts you got, whether **passwords and MFA
codes** are included, and one sentence on why a dump endpoint is worse than a single IDOR.

---

## Task 3 — Map the access-control surface

FakeBank exposes several object endpoints by id. Test each **as a non-owner / unauthenticated** and
record whether it checks ownership: `/api/v1/balance/:userId`, `/api/v1/messages/:userId`,
`/api/v1/tickets/:userId`, `/api/v1/ticket/:ticketId`.
**Deliverable → `ac-submission/03-surface.md`:** a table `endpoint | needs auth? | ownership check? | data exposed`.

---

## Task 4 — Vertical escalation: forge an admin token

The admin panel is protected:
```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/admin-secret-panel-2024   # expect 401
```
Read the token verifier `verifyJWT` and the auth middleware (`server.js`, ~lines 100–150). There are
**two** independent ways to become admin without knowing the secret:
- (a) A JWT **algorithm** the verifier should never accept — forge a token with it.
- (b) A **magic token format** the middleware trusts as a fallback — find the pattern and use it.

Make the admin panel return **200** using **each** method.
**Deliverable → `ac-submission/04-escalation.md`:** the exact command for each method, the HTTP code
you got, and the `server.js` line number that makes each one work.

---

## Task 5 — Prove the impact

Chain it: as "nobody", obtain admin's credentials (Task 1) *and* admin panel access (Task 4).
**Deliverable → `ac-submission/05-impact.md`:** 3–4 sentences describing the full account-takeover
path a real attacker would walk, start to finish.

---

## Task 6 — Fix and report

For the **two worst** findings (unauth IDOR, and the auth bypass), complete the finding loop:
reproduce (command), CWE, **CVSS v3.1 vector + score**, one-line impact, the **code fix**, and retest.
Sketch the fix in code:
- IDOR: what middleware/check does `GET /api/v1/users/:id` need, and which fields must never be serialized?
- JWT: how should `verifyJWT` be rewritten (algorithm handling, the fallback, the secret)?

**Deliverable → `ac-submission/06-report.md`.**

---

## Submission checklist (`ac-submission/`)

- [ ] `01-idor.json` + which fields leaked
- [ ] `02-dump.md` — count + passwords/MFA exposed
- [ ] `03-surface.md` — the endpoint/ownership table
- [ ] `04-escalation.md` — both bypasses, with line numbers
- [ ] `05-impact.md` — the takeover narrative
- [ ] `06-report.md` — 2 finding-loops with CVSS + fixes

**Remember:** a `200 OK` to a request you should not be allowed to make **is** the vulnerability.
Access control is enforced on the **server**, for **every** request — never in the client, never by hiding the URL.
