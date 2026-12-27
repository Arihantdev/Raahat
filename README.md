# Raahat

Free, private guidance for people whose bank account was frozen or lien-marked after a cyber-fraud complaint.
Works alongside the official Grievance Redressal Module on the NCRP portal. It does not file anything,
trace money, detect fraud or decide who is innocent.

Prototype by team CYBERCLIMAX for CodeBuild 2.0. Stateless: no accounts, no database, documents are
read in memory and never stored.

## Run locally

Needs Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local   # add your AI provider key (used from part 2 onward)
npm run dev                  # http://localhost:3000
```

## Deploy

Import the repo in Vercel, keep the detected Next.js settings, add the variables from `.env.example`
under Settings, Environment Variables, then deploy. Never commit real keys.

## Build status

- [x] Part 1: shell, landing page, Hindi/English toggle, five-step wizard skeleton, sample case
- [ ] Part 2: upload and read documents
- [ ] Part 3: explanation, checklist, deadlines
- [ ] Part 4: application PDF
- [ ] Part 5: hardening and demo polish

All names, accounts and amounts in the sample case are made up.
