import type { MeasureCode } from "./types";

export interface MeasureInfo {
  code: MeasureCode;
  name: string;
  short: string;
  eligibility: string;
  requirements: string[];
  notes: string[];
  /** Public NCQA measure page. */
  source: string;
}

const NCQA = "https://www.ncqa.org/report-cards/health-plans/state-of-health-care-quality-report";
export const NCQA_MEASURES_URL = "https://www.ncqa.org/hedis/measures/";

/** Simplified for demonstration. Not the full NCQA HEDIS specification. */
export const MEASURES: Record<MeasureCode, MeasureInfo> = {
  KED: {
    code: "KED",
    name: "Kidney Health Evaluation for Patients With Diabetes",
    short: "Kidney health eval",
    eligibility: "Members 18–85 with diabetes (type 1 or 2)",
    requirements: [
      "An estimated glomerular filtration rate (eGFR) test",
      "A urine albumin-creatinine ratio (uACR) test",
      "Both resulted during the measurement year (Jan 1 – Dec 31)",
    ],
    notes: [
      "A test that was only ordered, recommended, or discussed does not count.",
      "Both components are required to close the gap.",
    ],
    source: `${NCQA}/measures-list/kidney-health-evaluation-for-patients-with-diabetes-ked/`,
  },
  EED: {
    code: "EED",
    name: "Eye Exam for Patients With Diabetes",
    short: "Diabetic eye exam",
    eligibility: "Members 18–75 with diabetes (type 1 or 2)",
    requirements: [
      "A retinal or dilated eye exam",
      "Performed by an eye care professional (optometrist or ophthalmologist)",
      "Performed during the measurement year",
    ],
    notes: [
      "A referral or scheduled appointment does not count.",
      "A general vision screening (e.g., Snellen acuity) is not a retinal exam.",
    ],
    source: `${NCQA}/measures-list/eye-exam-for-patients-with-diabetes-eed/`,
  },
  CBP: {
    code: "CBP",
    name: "Controlling High Blood Pressure",
    short: "BP control",
    eligibility: "Members 18–85 with hypertension",
    requirements: ["Most recent BP in the year is < 140/90 mm Hg"],
    notes: [],
    source: `${NCQA}/controlling-high-blood-pressure-cbp/`,
  },
  BCS: {
    code: "BCS",
    name: "Breast Cancer Screening",
    short: "Mammogram",
    eligibility: "Members 40–74 recommended for routine screening",
    requirements: ["Mammogram in the lookback period"],
    notes: [],
    source: `${NCQA}/measures-list/breast-cancer-screening-bcs-e/`,
  },
  GSD: {
    code: "GSD",
    name: "Glycemic Status Assessment for Patients With Diabetes",
    short: "HbA1c / GMI",
    eligibility: "Members 18–75 with diabetes",
    requirements: ["Most recent glycemic status (HbA1c or GMI) < 8.0%"],
    notes: ["NCQA also reports a > 9.0% (poor control) rate."],
    source: `${NCQA}/measures-list/glycemic-status-assessment-for-patients-with-diabetes-gsd/`,
  },
  COL: {
    code: "COL",
    name: "Colorectal Cancer Screening",
    short: "Colorectal screening",
    eligibility: "Members 45–75",
    requirements: ["Colonoscopy, FIT, sDNA-FIT, CT colonography, or flex sig within lookback"],
    notes: [],
    source: `${NCQA}/measures-list/colorectal-cancer-screening-col-e/`,
  },
};
