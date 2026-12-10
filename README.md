# BriefReady

BriefReady turns vague client project requests into clear, evidence-backed project briefs. It separates confirmed requirements from unclear wording and missing decisions so freelancers and small teams can clarify scope before work begins.

## Phase 1 — frontend foundation

This release includes a responsive landing page, a client-request input workspace, an example request loader, a workflow overview, and trust-first product principles. The review button is a placeholder: AI extraction and analysis are **not connected yet**.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Stack

- React 18
- Vite 6
- Lucide React
- Responsive custom CSS

## Next phase

Add a secure backend API for structured requirement extraction, evidence quotes, Confirmed / Unclear / Missing classification, editable brief generation, and prioritized client questions. Keep provider API keys on the server; never expose secrets in frontend code.
