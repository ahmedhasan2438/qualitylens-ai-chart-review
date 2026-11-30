import type { AIStatus, MeasureCode } from "./types";

/**
 * Synthetic sample charts for the eight demo scenarios. Every person, clinic and
 * record here is fictional. The same text feeds the in-app sample picker and
 * the downloadable PDF/TXT files (npm run samples).
 */
export interface SampleChart {
  id: string;
  measure: MeasureCode;
  title: string;
  scenario: string;
  expected: AIStatus;
  /** ABC Health Care member whose open gap this chart is written for. */
  suggestedMemberId: string;
  serviceDate: string;
  documentName: string;
  /** `{{PATIENT}}`, `{{DOB}}` and `{{MRN}}` are filled with the member's details. */
  text: string;
}

const sig = (who: string, date: string) => `Electronically signed by ${who} on ${date}`;

export const SAMPLE_CHARTS: SampleChart[] = [
  {
    id: "K1",
    measure: "KED",
    title: "Both tests resulted",
    scenario: "eGFR and uACR both resulted at a March 2026 diabetes visit.",
    expected: "Met",
    suggestedMemberId: "m-john",
    serviceDate: "2026-03-14",
    documentName: "office-visit-2026-03-14.pdf",
    text: `ABC HEALTH CARE: OFFICE VISIT NOTE
125 Main Street, Springfield · Internal Medicine
Patient: {{PATIENT}}    DOB: {{DOB}}    MRN: {{MRN}}
Date of service: 03/14/2026
Provider: Maya Patel, MD
Visit type: Diabetes follow-up (established patient)

SUBJECTIVE
Here for 6-month diabetes follow-up. Taking metformin as prescribed.
No polyuria, polydipsia, or hypoglycemic episodes. Denies edema or foamy urine.

OBJECTIVE
Vitals: BP 128/78, HR 72, Wt 196 lb, BMI 29.1
Exam: Alert, no acute distress. Monofilament sensation intact bilaterally.

LABS RESULTED 03/14/2026
- HbA1c 7.1%
- eGFR 72 mL/min/1.73m2 (CKD-EPI 2021)
- Urine albumin/creatinine ratio (uACR) 18 mg/g, within normal limits
- LDL cholesterol 94 mg/dL

ASSESSMENT / PLAN
1. Type 2 diabetes mellitus without complications (E11.9): continue metformin.
2. Kidney function stable, no albuminuria. Repeat kidney health evaluation in 12 months.
3. Hypertension (I10): controlled on lisinopril 10 mg daily.
Follow up in 6 months.

${sig("Maya Patel, MD", "03/14/2026")}`,
  },
  {
    id: "K2",
    measure: "KED",
    title: "eGFR only",
    scenario: "Lab report has a kidney function test (eGFR) but no kidney damage test (uACR).",
    expected: "Not Met",
    suggestedMemberId: "m-robert",
    serviceDate: "2026-05-02",
    documentName: "lab-report-2026-05-02.pdf",
    text: `ABC HEALTH CARE: LABORATORY RESULTS
125 Main Street, Springfield · Clinical Laboratory
Patient: {{PATIENT}}    DOB: {{DOB}}    MRN: {{MRN}}
Collected: 05/02/2026    Reported: 05/03/2026
Ordering provider: Alan Brooks, MD
Specimen: Serum

BASIC METABOLIC PANEL
- Sodium 139 mmol/L
- Potassium 4.3 mmol/L
- BUN 16 mg/dL
- Creatinine 1.02 mg/dL
- eGFR 81 mL/min/1.73m2 (CKD-EPI 2021)
- Glucose 142 mg/dL (H)

HEMOGLOBIN A1C
- HbA1c 7.6%

Provider comment: Renal function normal. Continue current regimen.
Urine studies: none received for this encounter.

${sig("Alan Brooks, MD", "05/03/2026")}`,
  },
  {
    id: "K3",
    measure: "KED",
    title: "Testing only recommended",
    scenario: "Kidney health was discussed and urine testing recommended, but nothing was resulted.",
    expected: "Needs Human Review",
    suggestedMemberId: "m-patricia",
    serviceDate: "2026-09-18",
    documentName: "office-visit-2026-09-18.pdf",
    text: `ABC HEALTH CARE: OFFICE VISIT NOTE
125 Main Street, Springfield · Internal Medicine
Patient: {{PATIENT}}    DOB: {{DOB}}    MRN: {{MRN}}
Date of service: 09/18/2026
Provider: Maya Patel, MD
Visit type: Chronic care visit

SUBJECTIVE
Here for diabetes and blood pressure check. Reports good medication adherence.
Has not had blood work this year because of her work schedule.

OBJECTIVE
Vitals: BP 132/80, HR 76, Wt 171 lb
Exam: Unremarkable.

ASSESSMENT / PLAN
1. Type 2 diabetes mellitus (E11.9): continue metformin and glipizide.
2. Discussed patient's kidney health and the importance of annual screening.
3. Recommended urine testing and kidney function labs at next lab draw.
Patient agreeable. Will follow up on results at next visit.

${sig("Maya Patel, MD", "09/18/2026")}`,
  },
  {
    id: "K4",
    measure: "KED",
    title: "Tests from the prior year",
    scenario: "eGFR and uACR both resulted, but in November 2025, outside the measurement year.",
    expected: "Not Met",
    suggestedMemberId: "m-maria",
    serviceDate: "2025-11-02",
    documentName: "lab-report-2025-11-02.pdf",
    text: `ABC HEALTH CARE: LABORATORY RESULTS
125 Main Street, Springfield · Clinical Laboratory
Patient: {{PATIENT}}    DOB: {{DOB}}    MRN: {{MRN}}
Collected: 11/02/2025    Reported: 11/03/2025
Ordering provider: Alan Brooks, MD
Specimen: Serum and random urine

KIDNEY HEALTH PANEL
- Creatinine 1.10 mg/dL
- eGFR 68 mL/min/1.73m2 (CKD-EPI 2021)
- Urine albumin/creatinine ratio 24 mg/g

Results reviewed with patient by phone on 11/09/2025.
Records note: copy of this report faxed to the office on 02/10/2026.

${sig("Alan Brooks, MD", "11/03/2025")}`,
  },
  {
    id: "E1",
    measure: "EED",
    title: "Dilated retinal exam completed",
    scenario: "An ophthalmologist performed a dilated retinal exam in August 2026.",
    expected: "Met",
    suggestedMemberId: "m-robert",
    serviceDate: "2026-08-15",
    documentName: "ophthalmology-consult-2026-08-15.pdf",
    text: `CLEARVIEW OPHTHALMOLOGY: CONSULT NOTE
48 Lake Road, Springfield · Retina and General Ophthalmology
Patient: {{PATIENT}}    DOB: {{DOB}}    MRN: {{MRN}}
Date of service: 08/15/2026
Examining provider: Lena Ortiz, MD (Ophthalmology)
Referring provider: Alan Brooks, MD (ABC Health Care)

Reason for visit: Diabetic retinal evaluation.
History: Type 2 diabetes for 12 years. No vision complaints.

Visual acuity (cc): OD 20/20, OS 20/25
IOP: OD 15 mmHg, OS 16 mmHg
Dilated retinal examination completed, both eyes (tropicamide 1%).
Findings: No evidence of diabetic retinopathy OU. Macula flat, no edema.

Impression: Type 2 diabetes without retinopathy (E11.9).
Plan: Repeat diabetic eye exam in 12 months. Report sent to PCP.

${sig("Lena Ortiz, MD", "08/15/2026")}`,
  },
  {
    id: "E2",
    measure: "EED",
    title: "Referral only",
    scenario: "Patient was referred to ophthalmology. The appointment is scheduled but hasn't happened.",
    expected: "Not Met",
    suggestedMemberId: "m-jane",
    serviceDate: "2026-10-04",
    documentName: "office-visit-2026-10-04.pdf",
    text: `ABC HEALTH CARE: OFFICE VISIT NOTE
125 Main Street, Springfield · Internal Medicine
Patient: {{PATIENT}}    DOB: {{DOB}}    MRN: {{MRN}}
Date of service: 10/04/2026
Provider: Maya Patel, MD
Visit type: Diabetes follow-up

SUBJECTIVE
Patient reports no vision changes, floaters, or blurred vision.
Last diabetic eye exam was more than two years ago per patient.

OBJECTIVE
Vitals: BP 124/76, HR 70, Wt 158 lb
HbA1c today (point of care): 7.4%

ASSESSMENT / PLAN
1. Type 2 diabetes mellitus (E11.9): continue current therapy.
2. Diabetic eye care: referred to ophthalmology for diabetic eye exam.
Appointment scheduled with Clearview Ophthalmology for 01/12/2027.
3. Hyperlipidemia: continue atorvastatin 20 mg.

${sig("Maya Patel, MD", "10/04/2026")}`,
  },
  {
    id: "E3",
    measure: "EED",
    title: "General vision screening",
    scenario: "Primary care did a Snellen vision screening only. That isn't a retinal exam.",
    expected: "Needs Human Review",
    suggestedMemberId: "m-maria",
    serviceDate: "2026-07-22",
    documentName: "annual-wellness-2026-07-22.pdf",
    text: `ABC HEALTH CARE: ANNUAL WELLNESS VISIT
125 Main Street, Springfield · Internal Medicine
Patient: {{PATIENT}}    DOB: {{DOB}}    MRN: {{MRN}}
Date of service: 07/22/2026
Provider: Alan Brooks, MD

HEALTH MAINTENANCE REVIEW
- Vision screening performed in office: Snellen 20/25 OD, 20/25 OS.
- Hearing screen: whisper test normal bilaterally.
- Depression screening (PHQ-2): score 0.
- Patient wears reading glasses. No eye complaints.

ASSESSMENT / PLAN
1. Type 2 diabetes mellitus (E11.9): well controlled on current therapy.
2. Preventive care up to date except as noted.

${sig("Alan Brooks, MD", "07/22/2026")}`,
  },
  {
    id: "E4",
    measure: "EED",
    title: "Contradictory dates",
    scenario: "An optometrist read retinal photos, but the report gives two different years for the images.",
    expected: "Needs Human Review",
    suggestedMemberId: "m-michael",
    serviceDate: "2026-06-03",
    documentName: "retinal-imaging-2026-06-03.pdf",
    text: `BRIGHTSIGHT OPTOMETRY: RETINAL IMAGING REPORT
910 Elm Avenue, Springfield · Diabetic Eye Screening Program
Patient: {{PATIENT}}    DOB: {{DOB}}    MRN: {{MRN}}
Exam date: 06/03/2026
Reading provider: Marcus Hale, OD
Modality: Non-mydriatic fundus photography, 45-degree, both eyes

Retinal photographs obtained and reviewed.
Image quality: Adequate OU.
Impression: No diabetic retinopathy.
Addendum: Images captured on 06/03/2025; report finalized 06/03/2026.

${sig("Marcus Hale, OD", "06/03/2026")}`,
  },
];

export const samplesFor = (measure: MeasureCode) => SAMPLE_CHARTS.filter((s) => s.measure === measure);

export function fillSample(sample: SampleChart, patient: string, dob: string, mrn = "QL000000") {
  return sample.text.replaceAll("{{PATIENT}}", patient).replaceAll("{{DOB}}", dob).replaceAll("{{MRN}}", mrn);
}

/** File names of the generated downloads in /public/sample-charts. */
export const sampleFileBase = (s: SampleChart) => `${s.id}-${s.documentName.replace(/\.pdf$/, "")}`;
