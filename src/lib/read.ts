import { toLines } from "./lines";
import type { Report } from "./review";

export class ReadError extends Error {}
export const MAX_MB = 100;

/** Reads a PDF or Word file inside the browser. Nothing is uploaded. */
export async function readReport(file: File, progress: (done: number, total: number) => void): Promise<Report> {
  if (file.size > MAX_MB * 1024 * 1024) throw new ReadError(`This file is larger than ${MAX_MB} MB. Split it and try the main volume.`);
  const kind = file.name.toLowerCase().split(".").pop();
  if (kind === "pdf") return readPdf(file, progress);
  if (kind === "docx") return readDocx(file);
  if (kind === "doc") throw new ReadError("Old .doc files can’t be read. Save the report as .docx or PDF and try again.");
  throw new ReadError("Choose a PDF or a Word (.docx) file.");
}

async function readPdf(file: File, progress: (done: number, total: number) => void): Promise<Report> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  const task = pdfjs.getDocument({ data: await file.arrayBuffer() });
  try {
    const doc = await task.promise.catch((e: Error) => {
      throw new ReadError(e.name === "PasswordException" ? "This PDF is locked with a password. Remove the password and try again." : "This PDF is damaged and can’t be opened. Export it again and retry.");
    });
    const pages: string[][] = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      pages.push(toLines((await page.getTextContent()).items as Parameters<typeof toLines>[0]));
      page.cleanup();
      progress(n, doc.numPages);
    }
    if (pages.flat().join("").length < pages.length * 40) throw new ReadError("This PDF is a scan, so it has no text to read. Run it through OCR first, then try again.");
    return { name: file.name, pages, unit: "page" };
  } finally {
    await task.destroy();
  }
}

async function readDocx(file: File): Promise<Report> {
  const mammoth = (await import("mammoth")).default;
  const text = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() }).then((r) => r.value, () => {
    throw new ReadError("This Word file can’t be opened. Save it again as .docx and retry.");
  });
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) throw new ReadError("This Word file has no text in it.");
  const pages: string[][] = [];
  for (let i = 0; i < lines.length; i += 40) pages.push(lines.slice(i, i + 40));
  return { name: file.name, pages, unit: "part" };
}
