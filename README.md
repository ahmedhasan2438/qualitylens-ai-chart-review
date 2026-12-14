# QualityLens: AI-assisted chart review for HEDIS care gaps

An interactive product prototype of a provider-facing quality app with AI-assisted chart review. Provider groups submit a chart to close an open **KED** (Kidney Health Evaluation for Patients With Diabetes) or **EED** (Eye Exam for Patients With Diabetes) care gap. An AI reviewer pulls exact-quote evidence from the chart and checks it against the measure logic. A clinician then accepts or rejects the chart, which closes the gap or keeps it open for the measurement year.

**Live demo:** [qualitylens-ai-chart-review.vercel.app](https://qualitylens-ai-chart-review.vercel.app/) · **Source:** [github.com/ahmedhasan2438/qualitylens-ai-chart-review](https://github.com/ahmedhasan2438/qualitylens-ai-chart-review) · **Portfolio:** [ahmed-hasan-portfolio-theta.vercel.app](https://ahmed-hasan-portfolio-theta.vercel.app/)

> Illustrative prototype with synthetic data. Not affiliated with or representing any employer's product. HEDIS® logic is simplified for demonstration.

![Landing page](docs/screenshots/01-landing.png)

## Try it in 2 minutes

Open the demo and click **Start the 2-minute guided demo**. The tour walks one chart from submission to a closed gap:

1. Sign in as **Dr. Maya Patel**, quality coordinator at **ABC Health Care**.
2. Open **John Doe**, who has an open, non-compliant **KED** gap, and click **Manage**.
3. Pick sample chart **K1**, attest, and **Submit for AI review**. The AI returns **Met, 94%**, with evidence highlighted in the chart.
4. Switch to **Sam Rivera, RN** on the clinical review team. Open John's chart from the queue and **Accept** it.
5. Back as the provider, John's KED gap is closed for 2026.

A second tour path covers a rejection: Jane Doe's EED chart is a referral only, the AI returns Not Met, and the clinician rejects it with a reason the provider can act on.

## End-to-end flow

![Process flow](docs/screenshots/06-process-flow.png)

| # | Stage | In this prototype |
|---|---|---|
| 1 | Member and clinical data: enrollment, claims, pharmacy, labs, EHR, HIE | Illustrated on `/how-it-works` |
| 2 | Integrations: HL7, FHIR, C-CDA, flat files | Illustrated |
| 3 | HEDIS analytics engine: eligible population, exclusions, numerator evidence | Illustrated |
| 4 | Open gap flagged and prioritized for the attributed provider group | Seeded gaps |
| 5 | Quality Dashboard, scoped to a provider group | `/dashboard` |
| 6 | Provider manages an open KED/EED gap and submits a chart | `/members/[id]/gaps/[gapId]/manage` |
| 7 | AI chart review: extraction, rules, confidence | `/submissions/[id]` |
| 8 | Clinician accepts or rejects | `/review`, `/review/[id]` |
| 9 | Gap closed, or stays open with feedback | Dashboard and member page |

## Screens

| Quality Dashboard (provider group scope) | AI chart review |
|---|---|
| ![Dashboard](docs/screenshots/02-dashboard.png) | ![AI review](docs/screenshots/03-ai-review.png) |
| **Clinician review queue** | **Clinician decision** |
| ![Review queue](docs/screenshots/04-review-queue.png) | ![Decision](docs/screenshots/05-clinician-decision.png) |

## How the AI review works

```
Chart (PDF / text)
   │
   ▼
1. Extraction (LLM)        → structured JSON; every evidence item is an exact quote
   │
   ▼
2. Measure rules           → deterministic checks: both components present, dated in the
   (deterministic)            measurement year, performed vs. ordered, qualifying provider
   │
   ▼
3. Confidence and routing  → confidence drops on failed checks; < 70% or conflicting
   │                          evidence → "Needs Human Review"
   ▼
4. Clinician decides       → only this step changes the gap; agree/override is logged
```

- **The model handles language, the rules handle compliance.** Recognizing that "recommended urine testing" is not a lab result is a language problem. Checking that a result falls in 2026 is a rule.
- **Exact quotes only.** Every evidence item must appear verbatim in the chart, which is also what makes highlighting possible.
- **New to value-based care?** `/value-based-care` explains it in plain language: an interactive map of everyone involved, one fictional patient's year, and a year-end savings calculator. The numbers are illustrative and the rules simplified (`lib/vbc.ts`, `lib/vbc-map.ts`).
- **No API key needed.** The deployed demo uses a deterministic, simulated reviewer (`lib/ai/`, `lib/rules/`) as a stand-in for the LLM. The representative KED/EED prompts are in `lib/ai/prompts.ts` and shown on `/how-it-works`. They're illustrative, not production prompts.

### Test scenarios

Eight synthetic charts, downloadable as PDF or TXT from `/samples`, cover the clear passes and the hard cases:

| Chart | Scenario | Expected AI result |
|---|---|---|
| K1 | eGFR and uACR both resulted in 2026 | Met |
| K2 | eGFR only, no uACR | Not Met |
| K3 | Kidney testing only discussed or recommended | Needs Human Review |
| K4 | Both tests resulted, but in 2025 | Not Met |
| E1 | Ophthalmologist's dilated retinal exam in 2026 | Met |
| E2 | Referred to ophthalmology, appointment scheduled | Not Met |
| E3 | Snellen vision screening only | Needs Human Review |
| E4 | Retinal photos with conflicting dates | Needs Human Review |

![Sample charts](docs/screenshots/07-sample-charts.png)

## Run it locally

Requires Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm test           # Vitest: AI review scenarios, PDF round trip, seeded queue
npm run lint
npm run typecheck
npm run build
npm run samples    # regenerate the sample chart PDFs/TXTs in public/sample-charts
```

Demo data lives in your browser's localStorage. Use the reset button in the header to start over.

## Tech

- Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4
- Zustand (persisted demo state) · lucide-react icons
- pdf.js reads uploaded PDFs in the browser · pdf-lib generates the sample PDFs
- Vitest · deployed on Vercel

```
app/                 routes: dashboard, members, manage, submissions, review, how-it-works, value-based-care, samples
components/ui/       small UI primitives (Button, Card, Badge)
components/qualitylens/  domain components: AI review panel, process flow, guided tour, header
lib/ai/              simulated extraction, review orchestration, representative prompts
lib/rules/           deterministic KED and EED measure checks
lib/                 types, seed data, sample charts, store, tour, process-flow content
scripts/             sample chart generator, README screenshot capture
```

## What's simplified

- A deterministic reviewer stands in for the LLM. The production product used Azure OpenAI.
- HEDIS logic is simplified: no exclusions, lookback periods, or NCQA value sets. See [NCQA HEDIS measures](https://www.ncqa.org/hedis/measures/).
- Integrations and the analytics engine are illustrated, not built. Care gaps are seeded.
- Sign-in uses demo personas. All people, clinics and record numbers are fictional.

## Context

This prototype illustrates an AI Chart Review capability I worked on as a product manager. That work started with KED and EED and reduced downstream clinician chart approval cycle time by about 15%. The code, data and prompts here are original to this prototype.
