/**
 * Rebuilds reading-order lines from pdf.js text items, so evidence quotes
 * match whole chart lines just as they do for pasted text.
 */
export interface PdfTextItem {
  str: string;
  transform: number[];
}

export function itemsToLines(items: PdfTextItem[]): string[] {
  const rows = new Map<number, { x: number; s: string }[]>();
  for (const it of items) {
    if (!it.str?.trim()) continue;
    const y = Math.round(it.transform[5]);
    const key = [...rows.keys()].find((k) => Math.abs(k - y) <= 2) ?? y;
    rows.set(key, [...(rows.get(key) ?? []), { x: it.transform[4], s: it.str }]);
  }
  return [...rows.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([, parts]) =>
      parts
        .sort((a, b) => a.x - b.x)
        .map((p) => p.s)
        .join(" ")
        .replace(/[ \t]+$/, ""),
    );
}

type PdfJs = typeof import("pdfjs-dist");

export async function pdfBytesToText(pdfjs: PdfJs, data: ArrayBuffer | Uint8Array): Promise<string> {
  const doc = await pdfjs.getDocument({ data: data instanceof Uint8Array ? data : new Uint8Array(data) }).promise;
  const pages: string[] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const content = await (await doc.getPage(p)).getTextContent();
    pages.push(itemsToLines(content.items as PdfTextItem[]).join("\n"));
  }
  return pages.join("\n\n");
}

/** Browser-only: extract the text of an uploaded PDF. */
export async function pdfFileToText(file: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  return pdfBytesToText(pdfjs, await file.arrayBuffer());
}
