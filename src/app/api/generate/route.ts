import { NextRequest, NextResponse } from "next/server";

const OPENAI_CHAT_COMPLETIONS_URL =
  "https://api.openai.com/v1/chat/completions";

type GenerateRequest = {
  prompt?: unknown;
};

export async function POST(request: NextRequest) {
  let requestBody: GenerateRequest;

  try {
    requestBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body in request." },
      { status: 400 },
    );
  }

  const prompt =
    typeof requestBody.prompt === "string" ? requestBody.prompt.trim() : "";

  if (!prompt) {
    return NextResponse.json(
      { error: "The prompt field is required." },
      { status: 400 },
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not configured on the server." },
      { status: 500 },
    );
  }

  const payload = {
    model: "gpt-5-nano",
    messages: [
      {
        role: "system",
        content:
          "You are a helpful assistant that turns a short mood description into a concise numbered playlist of 5 songs including artist names. Respond with only the numbered list.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    temperature: 0.7,
    max_tokens: 300,
  };

  const response = await fetch(OPENAI_CHAT_COMPLETIONS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorDetail: unknown;
    try {
      errorDetail = await response.json();
    } catch {
      errorDetail = await response.text();
    }

    return NextResponse.json(
      {
        error: "Failed to generate a playlist suggestion.",
        detail: errorDetail,
      },
      { status: response.status },
    );
  }

  const data = await response.json();
  const message =
    data?.choices?.[0]?.message?.content?.trim() ??
    "No response received from OpenAI.";

  return NextResponse.json({ result: message });
}
