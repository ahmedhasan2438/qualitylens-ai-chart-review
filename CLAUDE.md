# AI Chart Review — Portfolio Prototype

Claude Code reads this file automatically. It holds the product context, rules, and spec for this project. Build phases and the prompts that start them are in `PLAN.md`.

## What this is

A clickable, end-to-end prototype of a provider-facing HEDIS quality app with AI-assisted chart review. It is a **portfolio piece** for a Senior Technical Product Manager. It must be easy for a recruiter or hiring manager to understand in under 2 minutes, with no setup and no real data.

The real product (built at Optum) used Azure OpenAI and focused on **KED** (Kidney Health Evaluation for Patients with Diabetes) and **EED** (Eye Exam for Patients with Diabetes). Its reported impact was a ~15% reduction in clinician chart approval cycle time.

## Non-negotiable rules

1. **Fictional data only.** No real patients, PHI, member IDs, or Optum/UHG branding, logos, or screenshots. Use a made-up product name: **"QualityLens"**. Show a footer disclaimer on every page: *"Illustrative prototype with synthetic data. Not affiliated with or representing any employer's product."*
2. **AI assists, humans decide.** The AI never closes a gap. Only a clinician's Accept closes it. The UI must make this clear.
3. **Representative prompts.** The AI prompts are representative designs, not production prompts. Say so on the "How it works" page.
4. **Works with zero config.** The default AI mode is a deterministic simulated reviewer, so the deployed demo needs no API key and costs nothing. A real LLM mode is optional (see "AI review engine").
5. **HEDIS logic is simplified.** Label it as "simplified for demonstration". Don't claim full NCQA spec fidelity.

## Tech stack

Match the portfolio site, which is Next.js on Vercel.

- Next.js (App Router) + TypeScript (strict)
- Tailwind CSS + shadcn/ui components, lucide-react icons
- Zustand with `persist` (localStorage) for demo state, so the workflow survives page reloads. Add a "Reset demo" button that restores seed data.
- Diagrams: hand-built HTML + SVG (`components/qualitylens/process-flow.tsx`); stage content lives in `lib/process-flow.ts`
- Optional LLM: Anthropic SDK (`@anthropic-ai/sdk`) in a server route handler. Default model `claude-sonnet-5-5`.
- Tests: Vitest for the rules engine. Playwright for one happy-path E2E.
- Deploy: Vercel, as its own project. The portfolio's AI Chart Review card links to it.

### As built (decisions that override the list above)

- **Next.js 16** with React 19 and Tailwind v4. APIs differ from older versions, so check `node_modules/next/dist/docs/` before using unfamiliar Next APIs.
- **No shadcn CLI.** Small in-house primitives live in `components/ui/` (`Button`/`LinkButton`, `Card`, `Badge`). Extend them before adding a UI library.
- **Role routing happens client-side** in `components/qualitylens/role-guard.tsx`, not in middleware, because demo state lives in localStorage. The store uses `skipHydration`. `Providers` rehydrates it and sets `useHydrated`.
- Dark mode is class-based (`html.dark`). The saved theme is applied by an inline script in `app/layout.tsx`.
- The demo "today" is `DEMO_TODAY` in `lib/utils.ts`.
- **The landing page (`/`) is a static page,** `public/site/index.html`, built with the design-taste-frontend skill and its kit (copied into `public/site/assets`), served at `/` by a rewrite in `next.config.ts`. Its deal: split hero, centred nav, column footer, solid buttons, stack mark, the Frost and slate palette (accent #0d7480) and Geist; moment word-highlight. Its "Start the guided demo" links to `/login?tour=accept`, which starts the tour. Re-run the skill's `gate.mjs public/site/index.html --root public` after editing it (waivers in `.taste-skill/waivers.json`).
- **The statement section (`#principle`) is only as tall as its sentence, by request.** The kit wants every section to fill a whole screen, which left a large blank stretch. So the skill's gate now FAILs `section-height`, `one-section`, `one-heading` and `neighbour` from that section down. That is expected: don't restore the full-screen height to clear it. The cards section (`#cases`) also fits its content between 640 and 1023px, for the same reason. **There is no closing section, by request:** the page ends on the footer links, and the line above the main heading carries "2 personas, 8 test charts, 2 minutes". The gate wants a close, so it may FAIL there; don't add one back.
- **The landing page has two halves, by request.** The workflow (hero, `#review`, `#cases`, `#principle`) ends with its own demo button. The background (`#flow`, `#vbc`, `#questions`) opens with the teal `.chap` band and sits on its own ground (`.learn`), with a divider in the menu between the two groups. Never put background content back on the workflow's ground; a box or a smaller heading was not enough separation. These sections fit their content, so the gate's height, heading and neighbour FAILs there are expected.
- **"How care gaps are flagged today" (`#flow`) is not a product step.** The health plan's analytics engine flags gaps, not QualityLens, so never credit QualityLens with it.
- **`#vbc` is the landing summary of `/value-based-care`.** `public/site/vbc-motion.js` plays its pictures once when seen. The value-based care film is a thumbnail under the pictures (`#vbc-film` dialog, files in `public/vbc/`), by request; it never mentions QualityLens. "Sign in" leaves the top bar from 640 to 1199px so the five links fit.
- **The video is a thumbnail in the hero (`.story-card`), by request.** It opens `.story-dialog`. The files are in `public/site/video/`, and `public/site/video.js` runs the player; the video doesn't download before a click. Captions are burned in, and the transcript is in the dialog. On short laptops and phones held sideways the hero grows past one screen, so the thumbnail never overlaps the buttons or the next section. From 1024px it sits 32px under the buttons and the pair is centred beside the picture; the hero stops growing at 960px, so tall windows open no gap. John's video uses an eye exam while the guided demo reviews his kidney tests, so keep the line that says so. On phones it is the full-width poster with the words under it, also by request.
- **Landing visuals play on phones by request.** The kit holds everything still under 640px; `public/site/phone-motion.js` restarts the UI mocks there, and the diagrams use `"phoneLoop": true`. Both rest under reduced motion. Keep a visible plain-language label on every diagram icon at every width (`"cap": true` or `"kindCompact": "pill"`).
- The app screens share the landing palette through the teal and slate overrides at the top of `app/globals.css`.

## Personas and demo login

There is no real auth. The login page shows two one-click demo accounts plus a username/password form that is pre-filled with demo values:

| Persona | Name | Role | Lands on |
|---|---|---|---|
| Provider user | Dr. Maya Patel | Quality coordinator, ABC Health Care | Quality Dashboard |
| Clinician reviewer | Sam Rivera, RN | Clinical review team (payer side) | Review Queue |

Store the session role in Zustand plus a cookie. Middleware redirects by role. A role switcher in the header lets a visitor jump between personas mid-demo. This is the key to showing the full loop.

## Domain model (TypeScript types in `lib/types.ts`)

```ts
ProviderGroup { id, name, tin, region }
Member { id, providerGroupId, firstName, lastName, dob, gender, memberId, pcp, conditions: string[] }
CareGap {
  id, memberId, measure: 'KED'|'EED'|'CBP'|'BCS'|'GSD'|'COL',
  measurementYear: 2026,
  status: 'Open'|'Pending Review'|'Closed'|'Excluded',
  compliance: 'Compliant'|'Non-Compliant',
  manageable: boolean,              // only KED and EED are manageable in this prototype
  dueDate, lastUpdated
}
ChartSubmission {
  id, gapId, submittedBy, submittedAt,
  documentName, documentText,       // pasted text or a parsed sample PDF
  serviceDate,
  aiReview: AIReview,
  clinicianDecision?: { reviewer, decision: 'Accepted'|'Rejected', reasonCode, comment, decidedAt }
}
AIReview {
  measure, status: 'Met'|'Not Met'|'Needs Human Review',
  evidence: { quote: string, element: string, date?: string }[],
  missingElements: string[],
  confidence: number,               // 0–1
  reason: string,
  ruleChecks: { rule: string, passed: boolean, detail: string }[],
  engine: 'simulated'|'llm', modelVersion, promptVersion, latencyMs
}
AuditEvent { id, gapId, at, actor, action, detail }
```

## Seed data (`lib/seed.ts`)

- **Provider groups:** ABC Health Care, Riverside Family Medicine, Lakeview Primary Partners
- **8 to 10 members**, including **John Doe** and **Jane Doe** under ABC Health Care
- Each member has 3 to 5 gaps across KED, EED, CBP, BCS, GSD, and COL with a realistic mix of Compliant and Non-Compliant
- Only **open, non-compliant KED/EED** gaps show the **Manage** button. All other gaps are read-only.
- Measurement year **2026**. Today in the demo is **2026-11-30**, so the "days left in gap year" countdown is meaningful.

## Sample charts (`lib/sample-charts.ts`) — the core test scenarios

Each is a realistic, synthetic clinical note written for a specific ABC Health Care member with an open gap (`suggestedMemberId`). The Manage screen has a sample picker so visitors don't need to type anything.

**Downloadable files:** `npm run samples` (`scripts/generate-sample-charts.ts`) renders each chart to `public/sample-charts/<ID>-<document>.pdf` and `.txt`, with a "SYNTHETIC SAMPLE" footer. They're listed on the public `/samples` page. Uploaded PDFs are read in the browser with pdf.js (`lib/pdf-text.ts`). The worker in `public/pdf.worker.min.mjs` is copied from `node_modules` by `postinstall`. `lib/sample-charts.test.ts` round-trips every PDF through text extraction and the AI review. **Re-run `npm run samples` after editing any chart text.** Keep each line under one PDF line wide, because the generator refuses to wrap.

| # | Measure | Scenario | Expected AI result |
|---|---|---|---|
| K1 | KED | eGFR 72 (2026-03-14) **and** uACR 18 mg/g (2026-03-14) documented as resulted | Met, ~0.94 |
| K2 | KED | eGFR documented, uACR missing | Not Met. Missing: uACR |
| K3 | KED | "Discussed kidney health and recommended urine testing" | Needs Human Review. Recommendation ≠ completed test |
| K4 | KED | eGFR + uACR both resulted, but dated 2025-11-02 | Not Met. Outside the measurement period |
| E1 | EED | 2026-08-15 ophthalmology: dilated retinal exam completed, no retinopathy | Met, ~0.96 |
| E2 | EED | "Referred to ophthalmology for diabetic eye exam, appt scheduled" | Not Met. Referral/appointment ≠ exam |
| E3 | EED | PCP "vision screening, Snellen 20/25" only | Needs Human Review. General vision screening isn't a qualifying retinal exam |
| E4 | EED | Retinal photos read by optometrist, with contradictory dates in the note | Needs Human Review. Contradictory evidence |

## AI review engine (`lib/ai/`)

Use a two-layer architecture. Show it in the UI, because this is the PM insight:

1. **Extraction layer (LLM or simulated):** reads the chart and returns structured JSON with the evidence as **exact quotes**.
2. **Deterministic rules layer (`lib/rules/ked.ts`, `lib/rules/eed.ts`):** validates the extracted evidence against simplified measure logic: required elements, date within the measurement year, performed vs. ordered/recommended, and a qualifying provider for EED. The rules can downgrade an LLM "Met" to "Needs Human Review" or "Not Met".
3. **Confidence:** the model's confidence, adjusted by the rule results. Below 0.70 forces Needs Human Review.

Engines:
- `simulatedReviewer(chart, measure)`: keyword/regex and date extraction tuned so all 8 sample charts give their expected results. Add an artificial 1.5–2.5 s delay with a step-by-step progress UI ("Extracting evidence… Checking measure logic… Scoring confidence…").
- `llmReviewer(chart, measure)`: a POST to `/api/review` that calls Claude with the system prompts below and validates the response with Zod. It is used only when `ANTHROPIC_API_KEY` is set **and** the visitor turns on "Live AI". If the call fails, fall back to the simulated reviewer and say so in the UI.

### Representative system prompts (`lib/ai/prompts.ts`)

**KED:**
```
SYSTEM ROLE: You are a clinical documentation review assistant supporting HEDIS quality measure evaluation.
TASK: Determine whether the documentation shows the patient received the required kidney health evaluation for diabetes during measurement year {year}.
LOOK FOR: (1) a kidney function test (eGFR); (2) a kidney damage test (urine albumin-creatinine ratio, uACR); (3) dates of service within the measurement year.
RULES:
- Use only information explicitly in the documentation. Never infer or fabricate values.
- An order, recommendation, or discussion is NOT evidence of a completed test.
- Quote the exact supporting text for every evidence item.
- If evidence is ambiguous or contradictory, return "Needs Human Review".
OUTPUT JSON: {"measure":"KED","status":"Met|Not Met|Needs Human Review","evidence":[{"quote":"","element":"eGFR|uACR","date":""}],"missing_elements":[],"confidence":0-1,"reason":""}
```

**EED:**
```
SYSTEM ROLE: You are an AI assistant supporting HEDIS clinical chart review.
TASK: Identify evidence of a qualifying diabetic retinal/eye exam during measurement year {year}.
LOOK FOR: a retinal or dilated eye exam; exam date; evidence it was performed (not just referred or scheduled); an eye care professional (ophthalmologist/optometrist) when available.
RULES:
- Do not infer completion from an appointment or referral.
- A general vision screening (e.g., Snellen acuity) is NOT a qualifying retinal exam.
- Use only the supplied documentation and quote evidence exactly.
- If evidence is insufficient or contradictory, return "Needs Human Review".
OUTPUT JSON: {"measure":"EED","status":"","exam_date":"","evidence":[{"quote":"","element":"","date":""}],"missing_elements":[],"confidence":0-1,"reason":""}
```

## Screens / routes

| Route | Persona | Purpose |
|---|---|---|
| `/` | public | Landing: one-paragraph pitch, "Start guided demo", "View process flow", persona buttons |
| `/login` | public | Demo accounts |
| `/dashboard` | provider | KPI tiles (open gaps, compliance rate, pending review, closed this year), filters (provider group, measure, status), member table showing gap chips colored by compliance |
| `/members/[id]` | provider | Member header (demographics, PCP, conditions) and gap list. **Manage** appears on open non-compliant KED/EED gaps |
| `/members/[id]/gaps/[gapId]/manage` | provider | Measure requirements panel, chart input (paste text / pick sample / drag-drop file showing as uploaded), service date, attestation checkbox, **Submit** |
| `/submissions/[id]` | both | AI review result: status badge, confidence meter, evidence quotes **highlighted inside the chart text**, missing elements, rule-check table, prompt/model version, audit timeline |
| `/review` | clinician | Queue of Pending Review submissions, sortable by AI confidence and age, with SLA badges |
| `/review/[id]` | clinician | Split view: chart with highlights on the left, AI review on the right. **Accept** (gap → Closed/Compliant) or **Reject** (required reason code + comment, gap → stays Open/Non-Compliant). An "Agree with AI?" toggle captures override data |
| `/how-it-works` | public | End-to-end process flow diagram + architecture + prompt design + human-in-the-loop explanation |
| `/value-based-care` | public | Interactive guide built from the owner's Word brief, in five parts: what it is, who takes part (pick CMS, payer, provider or member), John's 10-step journey seen as payer, provider or member, how HEDIS works (rate slider, care gaps), how Medicare Star Ratings work. A 2:30 3D video (nine scenes, narration as the owner wrote it) opens the page and never mentions QualityLens, by request: files in `public/vbc/`, player in `components/qualitylens/video-player.tsx`, transcript in `lib/vbc.ts`, and the Remotion source outside this repo in the owner's `Videos/QualityLens-Remotion/understanding-vbc`. John is 67 here. Then a glossary and official links. **Keep it interactive and short, not a long article.** Text lives in `lib/vbc.ts`, controls in `components/qualitylens/vbc.tsx`. Colors keep one meaning (orange services, teal health, gold money, blue information and quality). Diagrams loop only on screen via `flow.tsx` with timelines in `lib/flow-motion.ts`; the markup is the finished picture, which reduced motion shows, and one button pauses them all. Never name real insurers there. No Aledade link, by request |
| `/insights` (optional) | public | Small metrics page: AI vs. clinician agreement rate, average review time before/after AI (illustrative), and the ~15% cycle-time story |

Gap status transitions: `Open/Non-Compliant → (submit) Pending Review → (accept) Closed/Compliant` or `→ (reject) Open/Non-Compliant` (can resubmit before the gap year ends). Every transition writes an AuditEvent.

## End-to-end process flow (`/how-it-works`)

An interactive diagram with these nodes, left to right. Clicking a node shows a side panel explaining it.

1. **Member and clinical data:** enrollment/eligibility, claims and encounters, pharmacy, labs, EHR feeds, registries, HIE (administrative, hybrid or ECDS reporting)
2. **Integrations:** HL7/FHIR feeds, CCD/C-CDA, flat-file/SFTP, APIs
3. **HEDIS analytics engine:** eligible population (age, sex, product line, enrollment, clinical criteria) → remove exclusions (hospice, measure-specific) → search for numerator evidence in the measurement period; evidence found closes the gap
4. **Open gap flagged:** eligible + not excluded + no qualifying evidence = open gap, ranked by due date, risk, engagement, attribution and likelihood of closure, sent to the provider group
5. **Provider SaaS app (QualityLens):** Quality Dashboard by provider group → member → gaps
6. **Provider action:** Manage gap → submit chart
7. **AI chart review:** LLM extraction + deterministic rules + confidence
8. **Clinician review:** accept / reject
9. **Outcome:** gap closed for the gap year, or remains open → an accepted chart feeds back to the analytics engine as supplemental evidence

Add a "Play the flow" button that animates a token moving through the nodes. Steps 5–9 link to the matching live screen in the demo.

## Guided demo mode

A dismissible coach-mark tour (custom, or `driver.js`) with about 8 steps: Login as provider → Dashboard → John Doe → KED gap Manage → Pick sample K1 → Submit → View AI review → Switch to clinician → Accept → See the gap closed. Second path: Jane Doe EED with sample E2, rejected.

## Design

- Clean, enterprise-healthcare SaaS look. Light theme by default, with a dark mode toggle.
- Neutral slate base with one accent color (teal or blue). Status colors: green = Compliant/Met, red = Non-Compliant/Not Met, amber = Needs Human Review/Pending.
- Status must never be conveyed by color alone. Always pair it with a text label.
- Responsive down to tablet. Mobile only needs the landing and how-it-works pages to look good.
- Accessible: keyboard navigable, visible focus, AA contrast, aria-labels on icon buttons.

## Conventions

- `app/` routes, `components/` (ui = shadcn, domain components in `components/qualitylens/`), `lib/` (types, seed, store, rules, ai)
- Keep business logic out of components: rules and engines are pure functions with Vitest tests covering all 8 sample charts.
- Run `npm run lint`, `npm run typecheck`, and `npm test` before calling a phase done.
- Never commit `.env*`. Provide `.env.example` with `ANTHROPIC_API_KEY=` (optional).
