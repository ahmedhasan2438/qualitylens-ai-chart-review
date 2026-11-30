import type { AIStatus, MeasureCode } from "./types";

export interface SampleChart {
  id: string;
  measure: MeasureCode;
  title: string;
  scenario: string;
  expected: AIStatus;
  serviceDate: string;
  documentName: string;
  /** `{{PATIENT}}` and `{{DOB}}` are replaced with the selected member. */
  text: string;
}

export const SAMPLE_CHARTS: SampleChart[] = [
  {
    id: "K1",
    measure: "KED",
    title: "Both tests resulted",
    scenario: "eGFR and uACR both resulted in March 2026.",
    expected: "Met",
    serviceDate: "2026-03-14",
    documentName: "office-visit-2026-03-14.pdf",
    text: `ABC HEALTH CARE: OFFICE VISIT NOTE
Patient: {{PATIENT}}    DOB: {{DOB}}
Date of service: 03/14/2026
Provider: Maya Patel, MD

Chief complaint: Diabetes follow-up.

Assessment/Plan:
Type 2 diabetes mellitus without complications. Continue metformin 1000 mg BID.

Labs resulted 03/14/2026:
- eGFR 72 mL/min/1.73m2 (CKD-EPI 2021)
- Urine albumin/creatinine ratio (uACR) 18 mg/g, within normal limits
Kidney function stable. Repeat annually.`,
  },
  {
    id: "K2",
    measure: "KED",
    title: "eGFR only",
    scenario: "Kidney function documented; the kidney damage test (uACR) is missing.",
    expected: "Not Met",
    serviceDate: "2026-05-02",
    documentName: "bmp-lab-2026-05-02.pdf",
    text: `ABC HEALTH CARE: LAB SUMMARY
Patient: {{PATIENT}}    DOB: {{DOB}}
Collected: 05/02/2026

Basic metabolic panel:
- Sodium 139, Potassium 4.3, Creatinine 1.02 mg/dL
- eGFR 81 mL/min/1.73m2

Provider comment: Renal function normal. Continue current regimen.`,
  },
  {
    id: "K3",
    measure: "KED",
    title: "Testing only recommended",
    scenario: "Kidney health discussed and urine testing recommended, with no results.",
    expected: "Needs Human Review",
    serviceDate: "2026-09-18",
    documentName: "office-visit-2026-09-18.pdf",
    text: `ABC HEALTH CARE: OFFICE VISIT NOTE
Patient: {{PATIENT}}    DOB: {{DOB}}
Date of service: 09/18/2026

Discussed patient's kidney health and the importance of annual screening
given diabetes. Recommended urine testing at next lab draw. Patient agreeable.
Will follow up on results at next visit.`,
  },
  {
    id: "K4",
    measure: "KED",
    title: "Tests from prior year",
    scenario: "eGFR and uACR resulted, but in November 2025, outside the measurement year.",
    expected: "Not Met",
    serviceDate: "2025-11-02",
    documentName: "lab-results-2025-11-02.pdf",
    text: `ABC HEALTH CARE: LAB RESULTS
Patient: {{PATIENT}}    DOB: {{DOB}}
Collected: 11/02/2025

- eGFR 68 mL/min/1.73m2
- Urine albumin/creatinine ratio 24 mg/g

Results reviewed with patient on 11/09/2025.`,
  },
  {
    id: "E1",
    measure: "EED",
    title: "Dilated retinal exam completed",
    scenario: "Ophthalmology performed a dilated retinal exam in August 2026.",
    expected: "Met",
    serviceDate: "2026-08-15",
    documentName: "ophthalmology-consult-2026-08-15.pdf",
    text: `CLEARVIEW OPHTHALMOLOGY: CONSULT NOTE
Patient: {{PATIENT}}    DOB: {{DOB}}
Date of service: 08/15/2026
Examining provider: Lena Ortiz, MD (Ophthalmology)

Reason for visit: Diabetic retinal evaluation.
Dilated retinal examination completed, both eyes.
Findings: No evidence of diabetic retinopathy OU. Macula flat.
Plan: Repeat diabetic eye exam in 12 months.`,
  },
  {
    id: "E2",
    measure: "EED",
    title: "Referral only",
    scenario: "Patient referred to ophthalmology; appointment scheduled but not yet done.",
    expected: "Not Met",
    serviceDate: "2026-10-04",
    documentName: "office-visit-2026-10-04.pdf",
    text: `ABC HEALTH CARE: OFFICE VISIT NOTE
Patient: {{PATIENT}}    DOB: {{DOB}}
Date of service: 10/04/2026

Diabetes follow-up. Patient reports no vision changes.
Referred to ophthalmology for diabetic eye exam.
Appointment scheduled for 01/12/2027.`,
  },
  {
    id: "E3",
    measure: "EED",
    title: "General vision screening",
    scenario: "PCP Snellen acuity screening only. Not a retinal exam.",
    expected: "Needs Human Review",
    serviceDate: "2026-07-22",
    documentName: "annual-wellness-2026-07-22.pdf",
    text: `ABC HEALTH CARE: ANNUAL WELLNESS VISIT
Patient: {{PATIENT}}    DOB: {{DOB}}
Date of service: 07/22/2026

Vision screening performed in office: Snellen 20/25 OD, 20/25 OS.
Patient wears reading glasses. No complaints.
Diabetes well controlled on current therapy.`,
  },
  {
    id: "E4",
    measure: "EED",
    title: "Contradictory dates",
    scenario: "Retinal photos read by an optometrist, but the note gives two different exam dates.",
    expected: "Needs Human Review",
    serviceDate: "2026-06-03",
    documentName: "retinal-imaging-2026-06-03.pdf",
    text: `BRIGHTSIGHT OPTOMETRY: RETINAL IMAGING REPORT
Patient: {{PATIENT}}    DOB: {{DOB}}
Exam date: 06/03/2026
Reading provider: Marcus Hale, OD

Retinal photographs obtained and reviewed.
Impression: No diabetic retinopathy.
Addendum: Images captured on 06/03/2025; report finalized 06/03/2026.`,
  },
];

export const samplesFor = (measure: MeasureCode) => SAMPLE_CHARTS.filter((s) => s.measure === measure);

export function fillSample(sample: SampleChart, patient: string, dob: string) {
  return sample.text.replaceAll("{{PATIENT}}", patient).replaceAll("{{DOB}}", dob);
}
