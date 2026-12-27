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

## Build status

- [x] Part 1: shell, landing page, Hindi/English toggle, five-step wizard skeleton, sample case
- [x] Part 2: upload and read documents (photos and PDFs, Hindi and English), editable confirm screen, sample documents in `public/samples`
- [ ] Part 3: explanation, checklist, deadlines
- [ ] Part 4: application PDF
- [ ] Part 5: hardening and demo polish

All names, accounts and amounts in the sample case are made up.
