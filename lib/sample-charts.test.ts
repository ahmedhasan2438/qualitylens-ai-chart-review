import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import { describe, expect, it } from "vitest";
import { simulatedReview } from "./ai/review";
import { pdfBytesToText } from "./pdf-text";
import { SAMPLE_CHARTS, fillSample, sampleFileBase } from "./sample-charts";
import { fullName, memberById, SEED_GAPS } from "./seed";
import { formatDate } from "./utils";

const dir = join(process.cwd(), "public", "sample-charts");

describe("sample chart files", () => {
  for (const s of SAMPLE_CHARTS) {
    const m = memberById(s.suggestedMemberId)!;

    it(`${s.id} is written for an open ${s.measure} gap at ABC Health Care`, () => {
      expect(m.providerGroupId).toBe("pg-abc");
      const gap = SEED_GAPS.find((g) => g.memberId === m.id && g.measure === s.measure);
      expect(gap?.manageable).toBe(true);
    });

    it(`${s.id} PDF round-trips through text extraction → ${s.expected}`, async () => {
      const pdf = readFileSync(join(dir, `${sampleFileBase(s)}.pdf`));
      const text = await pdfBytesToText(pdfjs as unknown as typeof import("pdfjs-dist"), new Uint8Array(pdf));
      expect(text).toContain(fullName(m));
      expect(text).toContain("SYNTHETIC SAMPLE");
      const review = simulatedReview(s.measure, text, 2026);
      expect(review.status).toBe(s.expected);
      for (const e of review.evidence) expect(text).toContain(e.quote);
    });

    it(`${s.id} TXT matches the in-app sample text`, () => {
      const txt = readFileSync(join(dir, `${sampleFileBase(s)}.txt`), "utf8");
      expect(txt).toContain(fillSample(s, fullName(m), formatDate(m.dob), m.memberId));
    });
  }
});
