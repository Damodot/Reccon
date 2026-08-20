# Lab 01 — SAST on FakeBank (Student)

**Technique:** Static Application Security Testing · **Tool:** Semgrep · **Target:** this repo
**Time:** ~90 min · **You will submit:** one folder `sast-submission/` with the six artifacts listed at the end.

> **Rules of engagement.** This lab only *reads code* and scans it on your own machine — that
> is lawful. Running or attacking the app is for the dynamic labs, and only against your own
> local copy on `127.0.0.1`. Never point a scanner or exploit at a system you don't own.

SAST finds security bugs by **reading source code**, without running the app. The one model
you need: a **source** (untrusted input) reaches a **sink** (a dangerous operation) with no
**sanitizer** in between. Your job across these tasks is to turn a scanner's raw *alerts* into
confirmed *findings* — and to learn where the scanner goes blind.

---

## Setup

```bash
git clone https://github.com/Damodot/Reccon fakebank && cd fakebank
# install Semgrep — see SEMGREP-ON-KALI.md (pipx install semgrep)
semgrep --version
mkdir sast-submission
```
Optional (to see the app you're auditing): `npm install && npm start`, then browse `http://localhost:3000`.

---

## Task 1 — The frontend trap (baseline)

Scan **only the login page** and record what happens.
```bash
semgrep scan --config auto public/login.html
```
**Deliverable → `sast-submission/01-frontend.txt`:** the rule count and finding count, and **one
sentence** explaining why an obviously sketchy page returns so little. (Hint: what language did
Semgrep think the file was?)

---

## Task 2 — Scan the backend

The real logic lives in `server.js`. Scan it with security rule packs.
```bash
semgrep scan --config p/javascript --config p/secrets --config p/nodejsscan --config p/owasp-top-ten server.js
```
**Deliverable → `sast-submission/02-backend.md`:** a table of every finding — `rule id | line | CWE (if given) | one-line what-it-is` — and a star (⭐) next to the **three you think are most severe**.

---

## Task 3 — Alert vs finding (triage)

An alert is a *hypothesis*; a finding is an alert you **read the code** to confirm. Pick **three**
alerts from Task 2, open `server.js` at those lines, and decide: **real**, **false positive**, or
**needs-context**.
**Deliverable → `sast-submission/03-triage.md`:** three verdicts, each with the reason from the
code. At least one alert in this scan is a false positive — find it and say why.

---

## Task 4 — What the scanner **missed** (read the code)

Default rules catch injection and crypto, but they are blind to **broken access control and auth
logic**. By reading `server.js`, find and document **three** bugs the Task-2 scan did **not** report:

1. An **IDOR** — an endpoint that returns a user record chosen by a URL id, with no ownership check.
2. An **authentication bypass** in how tokens are verified (read `verifyJWT` and the auth middleware ~lines 100–150 — there is more than one way in).
3. A **password-reset** flaw (look at `/api/v1/forgot-password`).

**Deliverable → `sast-submission/04-missed.md`:** for each, give `file:line`, the vulnerability
class + CWE, one sentence on the impact, and **one sentence on why a pattern scanner can't see it**.

---

## Task 5 — Teach the scanner (write custom rules)

Write a Semgrep rule file that catches **two** classes the defaults missed:
(a) an **account password written as a string literal** in source, and (b) the **JWT `alg:none`** check.
Start from the pattern shape `{ ..., password: "...", ... }` and `$H.alg === "none"`.
```bash
semgrep scan --config your-rules.yaml --no-git-ignore server.js
```
**Deliverable → `sast-submission/05-rules.yaml` and `05-rules-output.txt`:** your rule file and the
scan output showing it firing. (If a rule matches nothing, check the metavariable-regex quote gotcha.)

---

## Task 6 — Report three findings properly

For your **top three** findings (from Tasks 2–4 combined), complete the full **finding loop**:

| Field | What to write |
|---|---|
| Reproduce | exact `file:line` (and the request/command if you ran it) |
| Classify | CWE number + class name |
| Rate | a CVSS v3.1 vector **and** the score (use the [calculator](https://www.first.org/cvss/calculator/3.1)) |
| Impact | one business sentence |
| Fix | the concrete code change |
| Retest | how you'd confirm it's fixed |

Also emit a machine-readable report:
```bash
semgrep scan --config p/javascript --config your-rules.yaml --sarif -o sast-submission/fakebank.sarif server.js
```
**Deliverable → `sast-submission/06-report.md` and `06-... /fakebank.sarif`.**

---

## Submission checklist (`sast-submission/`)

- [ ] `01-frontend.txt` — the 0-findings result + why
- [ ] `02-backend.md` — findings table, 3 starred
- [ ] `03-triage.md` — 3 verdicts incl. the false positive
- [ ] `04-missed.md` — IDOR + auth bypass + reset flaw, with why-SAST-missed
- [ ] `05-rules.yaml` + `05-rules-output.txt` — custom rules that fire
- [ ] `06-report.md` + `fakebank.sarif` — 3 full finding-loop write-ups

**One line to remember:** a clean SAST scan is not a clean bill of health — SAST finds only the
bug classes its rules encode, in the languages it parses, in the files you feed it.
