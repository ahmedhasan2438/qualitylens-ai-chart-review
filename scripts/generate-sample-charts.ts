/**
 * Generates the downloadable synthetic sample charts (PDF + TXT) in
 * public/sample-charts from lib/sample-charts.ts.  Run: npm run samples
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { SAMPLE_CHARTS, fillSample, sampleFileBase } from "../lib/sample-charts";
import { fullName, memberById } from "../lib/seed";
import { formatDate } from "../lib/utils";

export const SYNTHETIC_NOTICE =
  "SYNTHETIC SAMPLE: fictional patient and clinic created for the QualityLens demo. Not a real medical record.";

const OUT = join(process.cwd(), "public", "sample-charts");
const PAGE = { w: 612, h: 792, margin: 54 };
const isHeading = (l: string) => /^[A-Z][A-Z0-9 /:().-]+$/.test(l) && l.length > 3;

async function renderPdf(title: string, text: string) {
  const doc = await PDFDocument.create();
  doc.setTitle(title);
  doc.setAuthor("QualityLens demo (synthetic data)");
  doc.setSubject(SYNTHETIC_NOTICE);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const italic = await doc.embedFont(StandardFonts.HelveticaOblique);
  const page = doc.addPage([PAGE.w, PAGE.h]);
  const maxW = PAGE.w - PAGE.margin * 2;
  const ink = rgb(0.1, 0.12, 0.16);
  const gray = rgb(0.4, 0.43, 0.48);
  const teal = rgb(0.06, 0.37, 0.36);

  // Top accent bar.
  page.drawRectangle({ x: 0, y: PAGE.h - 10, width: PAGE.w, height: 10, color: teal });

  let y = PAGE.h - PAGE.margin;
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    if (!line.trim()) {
      y -= 8;
      return;
    }
    let font = regular;
    let size = 10;
    let color = ink;
    if (i === 0) {
      font = bold;
      size = 14;
      color = teal;
    } else if (i === 1) {
      size = 8.5;
      color = gray;
    } else if (line.startsWith("Patient:")) {
      font = bold;
      page.drawRectangle({ x: PAGE.margin - 6, y: y - 5, width: maxW + 12, height: 18, color: rgb(0.94, 0.95, 0.96) });
    } else if (isHeading(line)) {
      font = bold;
      size = 10.5;
      y -= 2;
    } else if (line.startsWith("Electronically signed")) {
      font = italic;
      color = gray;
    }
    const width = font.widthOfTextAtSize(line, size);
    if (width > maxW) throw new Error(`Line too wide for one PDF line (${Math.round(width)}pt): ${line}`);
    page.drawText(line, { x: PAGE.margin, y, size, font, color });
    y -= i === 0 ? 16 : i === 1 ? 16 : 14;
    if (i === 1) {
      page.drawLine({ start: { x: PAGE.margin, y: y + 6 }, end: { x: PAGE.w - PAGE.margin, y: y + 6 }, thickness: 0.75, color: gray });
      y -= 6;
    }
  });

  page.drawLine({ start: { x: PAGE.margin, y: 46 }, end: { x: PAGE.w - PAGE.margin, y: 46 }, thickness: 0.5, color: gray });
  page.drawText(SYNTHETIC_NOTICE, { x: PAGE.margin, y: 34, size: 7.5, font: italic, color: rgb(0.7, 0.1, 0.1) });
  page.drawText("Page 1 of 1", { x: PAGE.w - PAGE.margin - 40, y: 22, size: 7.5, font: regular, color: gray });
  return doc.save();
}

export function filledText(id: string) {
  const s = SAMPLE_CHARTS.find((x) => x.id === id)!;
  const m = memberById(s.suggestedMemberId)!;
  return fillSample(s, fullName(m), formatDate(m.dob), m.memberId);
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  for (const s of SAMPLE_CHARTS) {
    const m = memberById(s.suggestedMemberId);
    if (!m) throw new Error(`${s.id}: unknown member ${s.suggestedMemberId}`);
    const text = filledText(s.id);
    const base = sampleFileBase(s);
    writeFileSync(join(OUT, `${base}.pdf`), await renderPdf(`${s.id} ${s.title}: ${fullName(m)}`, text));
    writeFileSync(join(OUT, `${base}.txt`), `${text}\n\n${SYNTHETIC_NOTICE}\n`);
    console.log(`${base}.pdf / .txt  (${fullName(m)}, ${s.measure}, expected ${s.expected})`);
  }
}

if (process.argv[1]?.endsWith("generate-sample-charts.ts")) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
