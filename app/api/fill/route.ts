import { NextRequest, NextResponse } from "next/server";
import { getAnthropicClient, MODEL } from "@/lib/anthropic";
import { extractPlaceholders } from "@/lib/parsers";
import { fillingPrompt } from "@/lib/prompts";

export interface MappingEntry {
  field: string;
  value: string | null;
  status: "filled" | "not_found";
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { extractedFields, templateText } = body as {
      extractedFields: Record<string, string>;
      templateText: string;
    };

    if (!extractedFields || typeof extractedFields !== "object") {
      return NextResponse.json(
        { error: "extractedFields must be an object" },
        { status: 400 }
      );
    }
    if (!templateText || typeof templateText !== "string") {
      return NextResponse.json(
        { error: "templateText must be a string" },
        { status: 400 }
      );
    }

    // Ask Claude to fill the template
    const client = getAnthropicClient();
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: fillingPrompt(extractedFields, templateText),
        },
      ],
    });

    const filledTemplate =
      message.content[0].type === "text" ? message.content[0].text.trim() : "";

    // Build mapping summary by comparing placeholders in original vs filled
    const placeholders = extractPlaceholders(templateText);
    const mappingSummary: MappingEntry[] = placeholders.map((placeholder) => {
      // Check if this placeholder still exists in the filled result
      const stillMissing = filledTemplate.includes(`{{${placeholder}}}`);

      // Try to find the value that was used (look in extractedFields with fuzzy match)
      const matchedKey = findBestMatch(placeholder, extractedFields);
      const value = matchedKey ? extractedFields[matchedKey] : null;

      return {
        field: placeholder,
        value: stillMissing ? null : value,
        status: stillMissing ? "not_found" : "filled",
      };
    });

    return NextResponse.json({
      filledTemplate,
      mappingSummary,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[fill] error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * Simple fuzzy matching: find the extractedFields key that best matches a placeholder.
 * Normalizes both sides to lowercase and checks for substring overlap.
 */
function findBestMatch(
  placeholder: string,
  fields: Record<string, string>
): string | null {
  const norm = (s: string) => s.toLowerCase().replace(/[_\s-]+/g, "");
  const pNorm = norm(placeholder);

  // Exact match first
  if (fields[placeholder] !== undefined) return placeholder;

  // Normalized exact match
  for (const key of Object.keys(fields)) {
    if (norm(key) === pNorm) return key;
  }

  // Substring match
  for (const key of Object.keys(fields)) {
    const kNorm = norm(key);
    if (kNorm.includes(pNorm) || pNorm.includes(kNorm)) return key;
  }

  return null;
}
