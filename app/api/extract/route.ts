import { NextRequest, NextResponse } from "next/server";
import { getAnthropicClient, MODEL } from "@/lib/anthropic";
import { parseFileToText } from "@/lib/parsers";
import { extractionPrompt } from "@/lib/prompts";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Convert File → Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Parse to raw text
    const { text: rawText, fileType } = await parseFileToText(
      buffer,
      file.name,
      file.type
    );

    if (!rawText || rawText.trim().length === 0) {
      return NextResponse.json(
        { error: "Could not extract text from the uploaded file" },
        { status: 422 }
      );
    }

    // Ask Claude to extract structured fields
    const client = getAnthropicClient();
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: extractionPrompt(rawText),
        },
      ],
    });

    const responseText =
      message.content[0].type === "text" ? message.content[0].text : "";

    // Parse Claude's JSON response
    let extractedFields: Record<string, string> = {};
    try {
      // Strip any accidental markdown fences just in case
      const cleaned = responseText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      extractedFields = JSON.parse(cleaned);
    } catch {
      return NextResponse.json(
        {
          error: "Claude returned invalid JSON",
          raw: responseText,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      extractedFields,
      rawText,
      fileType,
      confidence: "high",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[extract] error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
