# BriefReady

BriefReady turns vague client project requests into clear, evidence-backed project briefs. It separates confirmed requirements from unclear wording and missing decisions so freelancers and small teams can clarify scope before work begins.

## Current features

- Responsive React + Vite frontend.
- MOLY, a global animated project companion.
- AI-powered request analysis and project assistance through server-side Node.js endpoints.
- Confirmed requirements with exact source quotes.
- Ambiguous wording and missing-decision detection.
- Prioritised questions to ask the client.
- Draft brief built from confirmed details only; unknowns remain "To be confirmed".
- API key stays on the server and is never sent to the browser.

## Deploy on Render

Create a **Web Service** from this GitHub repository.

Use these settings:
- Runtime: Node
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Health check path: `/health`

Add these environment variables in the Render service settings:
- `OPENAI_API_KEY` — your OpenAI API key (required; keep it private).
- `OPENAI_MODEL` — optional model override. Defaults to `gpt-4o-mini`.

Deploy the service. Render provides the `PORT` environment variable automatically; the server listens on it. The frontend and both AI endpoints are served from the same service, so browser requests to `/api/analyze` and `/api/assistant` remain same-origin.

Do not put the API key in frontend code, GitHub, or a public `.env` file.

## Run locally

Install dependencies and build the frontend:

```bash
npm install
npm run build
```

Start the full app server:

```bash
OPENAI_API_KEY=your_key npm start
```

On Windows PowerShell, set the key for the current terminal session first:

```powershell
$env:OPENAI_API_KEY="your_key"
npm start
```

For frontend-only development, use `npm run dev`. The production Node server is required for the AI API routes.

## Health check

The server exposes `GET /health`, returning a small JSON status response for Render health checks.

## Stack

- React 18
- Vite 6
- Node.js + Express
- OpenAI API (server-side)
- Lucide React

## Responsible-use note

AI output is a draft, not a signed scope agreement. Review evidence quotes and confirm all unclear or missing decisions with your client before work begins. BriefReady does not claim that inferred details are confirmed.
