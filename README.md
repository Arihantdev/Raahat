# Raahat

Free, private guidance for people whose bank account was frozen or lien-marked after a cyber-fraud complaint.
Works alongside the official Grievance Redressal Module on the NCRP portal. It does not file anything,
trace money, detect fraud or decide who is innocent.

Needs `GEMINI_API_KEY` (and optionally `AI_PROVIDER=gemini`, `GEMINI_MODEL`) in the host's environment variables for document reading. Without it, the app still works with "Enter details myself" and the sample case.

Prototype by team CYBERCLIMAX for CodeBuild 2.0. Stateless: no accounts, no database, documents are
read in memory and never stored.

## Run locally

Needs Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local   # add your AI provider key (used from part 2 onward)
npm run dev                  # http://localhost:3000
npm test                     # unit tests (no network needed)
```

## Deploy

Import the repo in Vercel, keep the detected Next.js settings, add the variables from `.env.example`
under Settings, Environment Variables, then deploy. Never commit real keys.

## What it does

1. Upload photos or PDFs (or use the sample case). Photos are shrunk in the browser.
2. An AI model reads them into fields. You confirm or fix every value.
3. Plain-language explanation in Hindi or English. Every number in it is checked by code against your confirmed details; if a check fails, a fixed template is shown instead.
4. Proof checklist and a deadline clock from one rules file (`src/lib/rules.ts`, unit-tested).
5. Application letter and checklist as a bilingual PDF, built in the browser (nothing is uploaded).

The AI only reads, explains and rewrites. Code verifies amounts and dates and calculates deadlines. The person confirms and decides.

## Environment variables

| Name | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Required for document reading, the explanation and statement drafting |
| `AI_PROVIDER` | `gemini` (default) |
| `GEMINI_MODEL` | Optional override. Default `gemini-3.5-flash-lite`, with automatic fallback |

Without a key the app still works: "Enter details myself" and the sample case use fixed wording.

## Keeping a free host awake

Free Render instances sleep after about 15 minutes. `GET /api/health` is a tiny route you can ping
(for example with a free uptime monitor) shortly before a demo.

## Build status

All five parts are done: shell and language toggle, document reading, explanation, checklist and deadlines,
application PDF, and hardening (rate limits, error pages, fallbacks, security headers).

Rules and wording to re-check before real use: the 7, 15 and 15 day stages come from the MHA SOP dated 02.01.2026
as summarised by LiveLaw and law-firm explainers. They are shown to users as "verify with your bank".

Sample documents and all names, accounts and amounts are made up.
