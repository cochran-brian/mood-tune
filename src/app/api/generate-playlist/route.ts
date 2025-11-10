import { NextRequest, NextResponse } from "next/server";

import { generatePlaylistParameters } from "@/lib/llm/generatePlaylist";

export async function POST(request: NextRequest) {
  try {
    const { prompt, allowlist, topTracks } = (await request.json()) as {
      prompt?: string;
      allowlist?: string[];
      topTracks?: any[];
    };

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "A mood prompt is required" },
        { status: 400 },
      );
    }

    const result = await generatePlaylistParameters(prompt, {
      allowlist: Array.isArray(allowlist) ? allowlist : undefined,
      topTracks: Array.isArray(topTracks) ? topTracks : undefined,
    });

    console.log("Generated playlist parameters", result);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to generate playlist parameters", error);

    const message =
      error instanceof Error ? error.message : "Unknown server error";

    const status = message.includes("not configured")
      ? 503
      : message.includes("OpenAI request failed")
        ? 502
        : 500;

    return NextResponse.json({ error: message }, { status });
  }
}
