/**
 * File parsing utilities.
 * Converts uploaded files (PDF, CSV, TXT) to raw text for Claude.
 */

import Papa from "papaparse";

/** Detect file type from MIME type or filename extension */
export function detectFileType(
  filename: string,
  mimeType: string
): "pdf" | "csv" | "txt" | "unknown" {
  if (mimeType === "application/pdf" || filename.endsWith(".pdf")) return "pdf";
  if (mimeType === "text/csv" || filename.endsWith(".csv")) return "csv";
  if (
    mimeType === "text/plain" ||
    filename.endsWith(".txt") ||
    filename.endsWith(".text")
  )
    return "txt";
  return "unknown";
}

/** Parse PDF buffer → raw text */
export async function parsePdf(buffer: Buffer): Promise<string> {
  // Dynamic import to avoid issues with Next.js server bundling
  const pdfParse = (await import("pdf-parse")).default;
  const data = await pdfParse(buffer);
  return data.text;
}

/** Parse CSV buffer → human-readable key-value text */
export function parseCsv(buffer: Buffer): string {
  const text = buffer.toString("utf-8");
  const result = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  if (result.errors.length > 0 && result.data.length === 0) {
    // Fall back to raw text if parsing completely fails
    return text;
  }

  // Convert to readable key-value lines
  const lines: string[] = [];
  result.data.forEach((row, i) => {
    lines.push(`Row ${i + 1}:`);
    Object.entries(row).forEach(([key, value]) => {
      if (key && value !== undefined && value !== "") {
        lines.push(`  ${key}: ${value}`);
      }
    });
  });
  return lines.join("\n");
}

/** Parse TXT buffer → raw text */
export function parseTxt(buffer: Buffer): string {
  return buffer.toString("utf-8");
}

/** Route to the right parser based on file type */
export async function parseFileToText(
  buffer: Buffer,
  filename: string,
  mimeType: string
): Promise<{ text: string; fileType: string }> {
  const fileType = detectFileType(filename, mimeType);

  switch (fileType) {
    case "pdf":
      return { text: await parsePdf(buffer), fileType: "pdf" };
    case "csv":
      return { text: parseCsv(buffer), fileType: "csv" };
    case "txt":
      return { text: parseTxt(buffer), fileType: "txt" };
    default:
      // Try treating it as plain text
      return { text: buffer.toString("utf-8"), fileType: "unknown" };
  }
}

/** Extract {{placeholder}} names from a template string */
export function extractPlaceholders(template: string): string[] {
  const matches = template.match(/\{\{([^}]+)\}\}/g) || [];
  return [...new Set(matches.map((m) => m.replace(/\{\{|\}\}/g, "").trim()))];
}
