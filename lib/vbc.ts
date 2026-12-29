/** Content for /value-based-care, from the owner's written brief. John is fictional and the figures are illustrative. */

export type Perspective = "payer" | "provider" | "member";
export type Participant = Perspective | "cms";

export const PARTICIPANTS: Record<Participant, { name: string; what: string; lists: [string, string[]][]; note: string }> = {
  cms: {
    name: "CMS",
    what: "The federal agency that runs Medicare. It pays private Medicare Advantage plans a set amount each month to cover their members.",
    lists: [
      ["What it does", ["Funds Medicare Advantage plans", "Receives required reports from plans", "Rates how well each plan performs"]],
      ["What it wants", ["Good preventive and chronic care", "Members who can get care and are happy with it", "Plans that people can compare on quality"]],
    ],
    note: "Quality results can change what a plan is paid later.",
  },
  payer: {
    name: "Payer",
    what: "The health insurance company. It pays for care and looks after everyone enrolled in its plan.",
    lists: [
      ["What it does", ["Collects claims and clinical data", "Finds health risks and care gaps", "Shares what it finds with providers", "Tracks quality and rewards good results"]],
      ["What it wants", ["Healthier members", "Fewer avoidable hospital and emergency visits", "Costs under control without losing quality"]],
    ],
    note: "How it benefits: better quality and lower costs can improve its financial results, depending on the contract.",
  },
  provider: {
    name: "Provider",
    what: "The doctors, clinics, hospitals and medical groups that deliver care.",
    lists: [
      ["What it does", ["Finds patients who are overdue for screenings", "Reviews charts and schedules visits", "Manages conditions such as diabetes", "Documents care and closes care gaps"]],
      ["How it can be paid", ["Fee-for-service payments", "Care coordination payments", "Quality bonuses", "Shared savings when costs beat a target"]],
    ],
    note: "Contracts differ. Some providers also lose money if costs go over the target.",
  },
  member: {
    name: "Member",
    what: "The person enrolled in the health plan who receives the care.",
    lists: [
      ["What they do", ["Visit their doctor", "Complete screenings and tests", "Follow up on ongoing conditions"]],
      ["What they should get", ["Reminders for screenings and wellness visits", "Doctors who work together", "Health problems found earlier"]],
    ],
    note: "How they benefit: a problem is caught before it becomes serious.",
  },
};

export type GapState = "Not checked yet" | "Open" | "Test done, not confirmed" | "Closed";

export interface JourneyStep {
  title: string;
  summary: string;
  who: Participant[];
  views: Record<Perspective, string>;
  tech: [string, string];
  gap: GapState;
}

export const JOURNEY: JourneyStep[] = [
  {
    title: "Enrollment",
    summary: "John joins a Medicare Advantage plan offered by a private insurance company.",
    who: ["cms", "payer", "member"],
    views: {
      payer: "Adds John to its members and starts receiving monthly funding from CMS for his care.",
      provider: "Not involved yet. John's doctor comes in once there is information to share.",
      member: "John picks a plan and signs up.",
    },
    tech: ["Enrollment records", "Show who is covered, by which plan and since when."],
    gap: "Not checked yet",
  },
  {
    title: "Data collection",
    summary: "John's medical information arrives from the places he gets care.",
    who: ["payer", "provider"],
    views: {
      payer: "Gathers claims, lab results, pharmacy data and records from hospitals and specialists.",
      provider: "Sends claims and clinical records from past visits.",
      member: "Nothing to do. John's past visits and prescriptions already left a record.",
    },
    tech: ["EHR, claims, lab and pharmacy systems", "Hold clinical records, billed services, test results and medications."],
    gap: "Not checked yet",
  },
  {
    title: "Data analytics",
    summary: "The records are combined and checked against the HEDIS measures that apply to John.",
    who: ["payer"],
    views: {
      payer: "Brings everything into one place and works out which quality measures apply to John.",
      provider: "Not involved in this step.",
      member: "Not involved in this step.",
    },
    tech: ["HL7, FHIR and a data warehouse", "Standards that move health data between systems, and one place to combine it."],
    gap: "Not checked yet",
  },
  {
    title: "Care gap found",
    summary: "No diabetes blood sugar test (HbA1c) is on record for this year. A blood pressure check may be missing too.",
    who: ["payer", "provider"],
    views: {
      payer: "Flags the missing test as an open care gap.",
      provider: "Will be asked to look into it.",
      member: "John may not know yet that a test is overdue.",
    },
    tech: ["HEDIS analytics engine", "Applies the measure rules, works out who is eligible and finds possible gaps."],
    gap: "Open",
  },
  {
    title: "Provider told",
    summary: "John's doctor gets a notice about the open gap.",
    who: ["payer", "provider"],
    views: {
      payer: "Sends the gap to the doctor's group.",
      provider: "Sees John in a work queue, report or portal.",
      member: "John may get a reminder to book a visit.",
    },
    tech: ["Provider portal", "Lets the care team see and manage open gaps."],
    gap: "Open",
  },
  {
    title: "Chart review",
    summary: "The doctor's team checks whether the test was already done.",
    who: ["provider", "member"],
    views: {
      payer: "Waits for proof of the test, or for the test to be done.",
      provider: "Reads John's chart, checks older records and decides what he still needs.",
      member: "John gets a call to schedule the test.",
    },
    tech: ["Chart review tools", "Help the team find proof of care in a patient's record."],
    gap: "Open",
  },
  {
    title: "Care delivered",
    summary: "John visits the clinic and completes his tests.",
    who: ["provider", "member"],
    views: {
      payer: "Not in the room. The payer covers the visit under John's plan.",
      provider: "Runs the tests, checks John's blood pressure and talks through next steps.",
      member: "John gets his results and advice on managing his diabetes.",
    },
    tech: ["EHR and lab systems", "Record the visit and the test result."],
    gap: "Test done, not confirmed",
  },
  {
    title: "Results shared",
    summary: "The visit is documented and sent to the health plan.",
    who: ["provider", "payer"],
    views: {
      payer: "Receives the result and matches it to John's record.",
      provider: "Documents the test and sends the claim and clinical data.",
      member: "Nothing more to do.",
    },
    tech: ["APIs and claims processing", "Connect the clinic's systems to the plan and record the billed service."],
    gap: "Test done, not confirmed",
  },
  {
    title: "Quality check",
    summary: "The engine checks John's completed test against the measure rules, and the gap closes.",
    who: ["payer"],
    views: {
      payer: "Confirms the test counts and closes the gap.",
      provider: "Sees John drop off the open gap list.",
      member: "John is up to date on this test.",
    },
    tech: ["HEDIS analytics engine", "Runs the same rules again, now with the new result."],
    gap: "Closed",
  },
  {
    title: "Reporting",
    summary: "John's care counts toward the plan's overall quality results.",
    who: ["payer", "cms"],
    views: {
      payer: "Reports its HEDIS results to NCQA and CMS. Some feed its Star Ratings.",
      provider: "May earn a quality bonus, depending on the contract.",
      member: "John can compare plans by their ratings when he next chooses one.",
    },
    tech: ["Analytics and reporting", "Show quality performance and trends across all members."],
    gap: "Closed",
  },
];

export const ELIGIBLE = 1000;
export const hedisRate = (completed: number) => Math.round((completed / ELIGIBLE) * 100);

export const STARS = ["Poor", "Below average", "Average", "Above average", "Excellent"] as const;

export const GLOSSARY: [string, string][] = [
  ["Accountable care organization (ACO)", "Doctors and hospitals that team up to care for the same patients."],
  ["CAHPS", "Surveys that ask members about their care experience."],
  ["Care gap", "A recommended service that is missing or not on record."],
  ["CMS", "Centers for Medicare & Medicaid Services, the federal agency that runs Medicare."],
  ["Denominator", "Everyone a measure applies to."],
  ["EHR or EMR", "Electronic health record or electronic medical record."],
  ["Fee-for-service (FFS)", "Paying for each visit, test or procedure."],
  ["HEDIS", "Healthcare Effectiveness Data and Information Set, a standard set of quality measures."],
  ["Measurement year", "The period in which care is counted."],
  ["Medicare", "Federal health insurance, mainly for people 65 and older."],
  ["Medicare Advantage (MA)", "Medicare coverage from a private health plan."],
  ["NCQA", "National Committee for Quality Assurance, which maintains HEDIS."],
  ["Numerator", "People in the denominator who got the care."],
  ["PHI", "Protected health information."],
  ["Provider group", "An organization that manages a group of doctors and clinics."],
  ["Quality rate", "The numerator divided by the denominator."],
  ["Risk adjustment", "Accounting for how sick patients are when comparing results."],
  ["Star Ratings", "CMS quality ratings for Medicare health and drug plans."],
  ["Value-based care (VBC)", "Paying for quality and results, not the number of services."],
];

/** What the narrator says in the video, scene by scene. */
export const TRANSCRIPT = [
  {
    title: "The evolution of healthcare payment",
    text: "For many years, healthcare in the United States has largely operated under a Fee-for-Service model, where providers are paid for individual services delivered. But the healthcare industry is changing. The focus is increasingly shifting from the volume of services to the value and quality of care."
  },
  {
    title: "Fee-for-Service and Value-Based Care",
    text: "In a traditional Fee-for-Service model, reimbursement is primarily tied to the number and type of services provided. In Value-Based Care, payment arrangements increasingly consider quality, efficiency, care coordination, and patient outcomes."
  },
  {
    title: "The three key participants",
    text: "Value-Based Care brings together three important participants: health plans, healthcare providers, and members or patients. Each plays a different role in supporting quality care and achieving shared healthcare objectives."
  },
  {
    title: "How value-based payment models work",
    text: "Value-Based Care is supported by different payment arrangements that connect reimbursement to healthcare performance and financial accountability. These arrangements can range from quality incentives and shared savings to models that include greater financial risk."
  },
  {
    title: "Medicare Advantage, ACOs and MSSP",
    text: "Value-Based Care operates through different programs and arrangements across the healthcare system. Medicare Advantage plans work with provider networks and quality programs. Accountable Care Organizations, or ACOs, bring healthcare providers together to coordinate care and take responsibility for the quality and cost of care for assigned populations."
  },
  {
    title: "Population health, attribution and risk adjustment",
    text: "To manage populations effectively, healthcare organizations need to understand which patients they are responsible for and the healthcare needs of those populations. Patient attribution helps connect members to providers or organizations for performance measurement. Risk adjustment helps account for differences in patient health status and expected healthcare needs."
  },
  {
    title: "HEDIS and quality measurement",
    text: "Measuring quality is essential to Value-Based Care. HEDIS, the Healthcare Effectiveness Data and Information Set, is one widely used framework for evaluating healthcare quality. Measures examine areas such as preventive care, screenings, chronic disease management, and appropriate healthcare services."
  },
  {
    title: "Care gaps, Star Ratings and outcomes",
    text: "Identifying and addressing care gaps helps providers focus on opportunities for preventive care and improved care coordination. In Medicare Advantage, quality performance is also evaluated through the Medicare Star Ratings program, which measures several dimensions of plan performance and member experience."
  },
  {
    title: "The bigger picture",
    text: "Ultimately, Value-Based Care is about aligning healthcare delivery and payment around what matters most: delivering appropriate, high-quality care, improving patient outcomes, and building a more sustainable healthcare system."
  }
];
