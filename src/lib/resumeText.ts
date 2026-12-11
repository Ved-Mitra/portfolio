import fs from "fs";
import path from "path";

interface PdfTextItem {
  str: string;
  transform: number[];
  hasEOL?: boolean;
}

export async function extractResumePlainText(): Promise<{
  text: string;
  numPages: number;
}> {
  const pdfPath = path.join(process.cwd(), "public", "resume-main.pdf");
  if (!fs.existsSync(pdfPath)) {
    return { text: "Resume PDF (/public/resume-main.pdf) not found.", numPages: 0 };
  }

  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const buffer = fs.readFileSync(pdfPath);
  const data = new Uint8Array(buffer);

  const loadingTask = pdfjs.getDocument({
    data,
    useSystemFonts: true,
    isEvalSupported: false,
  });

  const doc = await loadingTask.promise;
  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
    const page = await doc.getPage(pageNum);
    const content = await page.getTextContent();

    const lines: string[] = [];
    let currentY: number | null = null;
    let currentLine = "";

    for (const rawItem of content.items) {
      if (!("str" in rawItem)) continue;
      const item = rawItem as PdfTextItem;
      const str = item.str;
      if (!str && !item.hasEOL) continue;

      const y = Math.round(item.transform[5]);
      // Ignore tiny superscript vertical offsets (<4pt) while breaking on new lines
      if (currentY !== null && Math.abs(y - currentY) > 4) {
        if (currentLine.trim()) {
          lines.push(currentLine.trim().replace(/\s+/g, " "));
        }
        currentLine = "";
      }

      currentY = y;
      currentLine += str + (item.hasEOL ? "\n" : " ");
    }

    if (currentLine.trim()) {
      lines.push(currentLine.trim().replace(/\s+/g, " "));
    }

    pageTexts.push(lines.join("\n"));
  }

  await doc.destroy();

  return {
    text: pageTexts.join("\n\n--- Page Break ---\n\n"),
    numPages: doc.numPages,
  };
}
