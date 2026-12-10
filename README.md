# BriefReady

BriefReady turns vague client project requests into clear, evidence-backed project briefs. It separates confirmed requirements from unclear wording and missing decisions so freelancers and small teams can clarify scope before work begins.

## Current features

- Responsive React + Vite frontend.
- AI-powered request analysis through a Vercel serverless function.
- Confirmed requirements with exact source quotes.
- Ambiguous wording and missing-decision detection.
- Prioritised questions to ask the client.
- Draft brief built from confirmed details only; unknowns remain "To be confirmed".
- API key stays on the server and is never sent to the browser.

## Deploy on Vercel

Import this repository into Vercel with the Vite preset:
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

### Configure AI analysis

In Vercel, open **Project → Settings → Environment Variables** and add:

- `OPENAI_API_KEY` — your OpenAI API key (required; keep it private).
- `OPENAI_MODEL` — optional model override. Defaults to `gpt-4o-mini`.

Enable the variable for the Production environment (and Preview if desired), save it, then redeploy the latest deployment. Do not put the key in frontend code, GitHub, or a public `.env` file.

## Run locally

```bash
npm install
npm run dev
```

For local AI analysis, run the Vercel development server so the `/api/analyze` function is available:

```bash
npx vercel dev
```

Set `OPENAI_API_KEY` in your local Vercel environment or shell before testing the API.

## Build

```bash
npm run build
```

## Stack

- React 18
- Vite 6
- Vercel Node serverless function
- OpenAI API (server-side)
- Lucide React

## Responsible-use note

AI output is a draft, not a signed scope agreement. Review evidence quotes and confirm all unclear or missing decisions with the client before work begins. BriefReady does not claim that inferred details are confirmed.
