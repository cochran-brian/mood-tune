"use server";

import {
  STEP1_FEWSHOTS,
  STEP1_SCHEMA,
  STEP1_SYSTEM,
  STEP2_SCHEMA,
  STEP2_SYSTEM,
  Step1Signals,
  Step2Params,
  buildStep2UserMessage,
  makeStep1UserMessage,
} from "./prompts";

type JsonValue = string | number | boolean | JsonValue[] | { [key: string]: JsonValue } | null;

interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
}

const OPENAI_CHAT_URL = "https://api.openai.com/v1/chat/completions";

const DEFAULT_GENRE_ALLOWLIST = [
  "pop",
  "rock",
  "hip-hop",
  "r-n-b",
  "edm",
  "indie",
  "ambient",
  "classical",
  "jazz",
  "house",
  "lofi",
  "country",
  "metal",
  "latin",
  "blues",
] as const;

type GeneratePlaylistResult = {
  signals: Step1Signals;
  params: Step2Params;
};

function assertEnv(name: string, value: string | undefined): asserts value {
  if (!value) {
    throw new Error(`${name} is not configured`);
  }
}

function ensureContent(data: ChatCompletionResponse, step: string): string {
  const content = data?.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error(`OpenAI returned no content for ${step}`);
  }

  return content;
}

function parseJson<T>(raw: string, step: string): T {
  try {
    return JSON.parse(raw) as T;
  } catch (error) {
    throw new Error(`Failed to parse JSON for ${step}: ${(error as Error).message}`);
  }
}

async function callOpenAI(payload: object) {
  assertEnv("OPENAI_API_KEY", process.env.OPENAI_API_KEY);

  const response = await fetch(OPENAI_CHAT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI request failed with status ${response.status}: ${errorText}`);
  }

  return (await response.json()) as ChatCompletionResponse;
}

export async function generatePlaylistParameters(
  moodInput: string,
  options?: { allowlist?: string[]; topTracks?: any[] },
): Promise<GeneratePlaylistResult> {
  const trimmedMood = moodInput.trim();

  if (!trimmedMood) {
    throw new Error("Mood input is required");
  }

  const step1Messages = [
    { role: "system", content: STEP1_SYSTEM },
    ...STEP1_FEWSHOTS.flatMap((example) => [
      { role: "user", content: example.user },
      { role: "assistant", content: JSON.stringify(example.json) },
    ]),
    { role: "user", content: makeStep1UserMessage(trimmedMood, options?.topTracks) },
  ];

  const step1Response = await callOpenAI({
    model: process.env.OPENAI_STEP1_MODEL ?? "gpt-4o-mini",
    messages: step1Messages,
    temperature: 0.2,
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "step1_mood_signals",
        schema: STEP1_SCHEMA,
        strict: true,
      },
    },
  });

  const step1Content = ensureContent(step1Response, "step 1");
  const signals = parseJson<Step1Signals>(step1Content, "step 1");

  const genreAllowlist = options?.allowlist?.length
    ? options.allowlist
    : [...DEFAULT_GENRE_ALLOWLIST];

  const step2Messages = [
    { role: "system", content: STEP2_SYSTEM },
    {
      role: "user",
      content: buildStep2UserMessage(signals, genreAllowlist),
    },
  ];

  const step2Response = await callOpenAI({
    model: process.env.OPENAI_STEP2_MODEL ?? "gpt-4o-mini",
    messages: step2Messages,
    temperature: 0.3,
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "step2_playlist_params",
        schema: STEP2_SCHEMA,
        strict: true,
      },
    },
  });

  const step2Content = ensureContent(step2Response, "step 2");
  const params = parseJson<Step2Params>(step2Content, "step 2");

  return { signals, params };
}
