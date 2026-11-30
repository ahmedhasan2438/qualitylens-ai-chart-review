# AI Chart Review Prototype: Build Plan

`CLAUDE.md` holds the full spec: personas, data model, sample charts, screens, process flow, and design rules. Claude Code loads it automatically in this folder. This file breaks the build into phases. Each phase has a prompt you can paste into Claude Code.

**Tip:** Run one phase per prompt. When a phase finishes, click through the app before starting the next one. Commit after each phase.

---

## Phase 0: Scaffold (about 15 min)

> Read CLAUDE.md. Initialize git, then scaffold a Next.js (App Router, TypeScript strict, Tailwind, ESLint) app in this folder. Add shadcn/ui (button, card, badge, table, dialog, tabs, select, textarea, checkbox, progress, tooltip, sonner), lucide-react, zustand, zod, and vitest. Create the folder structure from CLAUDE.md, a `.env.example`, a `.gitignore`, and npm scripts for lint, typecheck, and test. Add an app shell: top header with the QualityLens logo text, role switcher placeholder, dark mode toggle, and the disclaimer footer. Start the dev server and show me the empty shell.

## Phase 1: Data, state, login (about 30 min)

> Implement `lib/types.ts`, `lib/seed.ts` (provider groups, 8–10 members including John Doe and Jane Doe under ABC Health Care, gaps across KED/EED/CBP/BCS/GSD/COL), and `lib/sample-charts.ts` with all 8 scenarios (K1–K4, E1–E4) from CLAUDE.md. Build the Zustand store with persist, the actions (submitChart, acceptSubmission, rejectSubmission, resetDemo), and audit events. Build `/login` with the two one-click demo personas, role-based redirects in middleware, and the header role switcher.

## Phase 2: Provider experience (about 45 min)

> Build `/dashboard` (KPI tiles, filters by provider group/measure/status, member table with color-plus-label gap chips) and `/members/[id]` (member header, gap list, Manage button only on open non-compliant KED/EED gaps). Build the Manage page: a measure requirements panel, chart input (paste / sample picker / drag-drop file), service date, attestation checkbox, and Submit with validation. On submit, set the gap to Pending Review and navigate to the submission page.

## Phase 3: AI review engine (about 45 min)

> Implement the two-layer engine from CLAUDE.md: `lib/rules/ked.ts`, `lib/rules/eed.ts`, `lib/ai/simulated.ts`, `lib/ai/prompts.ts`, and `app/api/review/route.ts` (Claude via @anthropic-ai/sdk, Zod-validated, used only when ANTHROPIC_API_KEY is set and the visitor turns on Live AI, with fallback to the simulated reviewer). Write Vitest tests asserting that each of the 8 sample charts produces its expected status. Build `/submissions/[id]`: status badge, confidence meter, evidence quotes highlighted inline in the chart text, missing elements, rule-check table, model/prompt version, and an audit timeline. Add the staged progress animation while the review runs.

## Phase 4: Clinician experience (about 30 min)

> Build `/review` (queue sorted by confidence and age, SLA badges) and `/review/[id]` (split view of chart and AI review, Accept / Reject with a required reason code and comment, plus an "Agree with AI?" capture). Accept → gap Closed/Compliant. Reject → gap Open/Non-Compliant and resubmittable. Show toasts, and make sure the provider dashboard reflects the new status when switching roles.

## Phase 5: Process flow and story (about 45 min)

> Build `/how-it-works` with an interactive React Flow diagram of the 9-stage pipeline from CLAUDE.md. Clicking a node opens an explanation panel. Add a "Play the flow" animation, and link steps 5–9 to live demo screens. Below the diagram, add sections for the two-layer AI architecture, the representative KED/EED prompts (labeled as representative), human-in-the-loop guardrails, and my PM role and outcomes (~15% cycle-time reduction). Build the `/` landing page with a "Start guided demo" button.

## Phase 6: Guided tour and polish (about 30 min)

> Add the guided demo tour (the two paths in CLAUDE.md). Add empty states, loading skeletons, keyboard focus, and aria labels, and check AA contrast in both themes. Add a Reset demo button. Add one Playwright E2E test for the John Doe KED → Accept happy path. Run lint, typecheck, and all tests, and fix any failures.

## Phase 7: Ship it

> Write a README (what it is, screenshots, how to run, architecture diagram, disclaimer). Push to a new GitHub repo and deploy to Vercel. Then give me the code change for my portfolio's AI Chart Review card: add "Live prototype" and "How it works" buttons linking to the deployed URLs.

(Phase 7 needs your GitHub and Vercel accounts. Claude Code will ask before pushing or deploying.)

---

## Demo script (2 minutes, for interviews)

1. Landing → "Start guided demo" → log in as **Dr. Maya Patel (ABC Health Care)**.
2. Dashboard: ABC Health Care has 34% KED compliance. Open **John Doe**.
3. KED gap is Open / Non-Compliant → **Manage** → sample **K1** → Submit.
4. AI review: **Met, 94%**. Point out the highlighted eGFR and uACR quotes and the rule checks.
5. Switch to **Sam Rivera, RN** → Review Queue → open John's submission → **Accept** → gap Closed.
6. Back as the provider: the gap is green, and the KPI updated.
7. Contrast case: **Jane Doe EED + sample E2** (referral only) → AI says Not Met → clinician rejects → the gap stays open for 2026.
8. End on `/how-it-works`: "AI extracts, rules validate, clinicians decide."

## Scope cut list (if short on time)

Drop these first, in order: `/insights` page → dark mode → Playwright test → Live AI mode → guided tour. Never cut the sample-chart scenarios, the clinician accept/reject loop, or the process-flow page. Those are the story.
