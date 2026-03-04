import { NextRequest, NextResponse } from "next/server";
import { getAnthropicClient, MODEL } from "@/lib/anthropic";
import { templateGenerationPrompt } from "@/lib/prompts";

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();

    if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
      return NextResponse.json(
        { error: "prompt must be a non-empty string" },
        { status: 400 }
      );
    }

    const client = getAnthropicClient();
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: templateGenerationPrompt(prompt.trim()),
        },
      ],
    });

    const templateText =
      message.content[0].type === "text" ? message.content[0].text.trim() : "";

    if (!templateText) {
      return NextResponse.json(
        { error: "Claude returned an empty template" },
        { status: 500 }
      );
    }

    return NextResponse.json({ templateText });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[generate-template] error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
