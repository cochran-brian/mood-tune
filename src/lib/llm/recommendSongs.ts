"use server";

const OPENAI_CHAT_URL = "https://api.openai.com/v1/chat/completions";

export interface SongRecommendation {
  track_name: string;
  artist_name: string;
  reasoning?: string;
}

export interface RecommendationResult {
  songs: SongRecommendation[];
  mood_summary: string;
}

function assertEnv(name: string, value: string | undefined): asserts value {
  if (!value) {
    throw new Error(`${name} is not configured`);
  }
}

async function callOpenAI(payload: object) {
  const apiKey = process.env.OPENAI_API_KEY;
  assertEnv("OPENAI_API_KEY", apiKey);

  const response = await fetch(OPENAI_CHAT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `OpenAI request failed with status ${response.status}: ${errorBody}`
    );
  }

  return (await response.json()) as {
    choices?: Array<{
      message?: {
        content?: string | null;
      };
    }>;
  };
}

function ensureContent(response: any, step: string): string {
  const content = response?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error(`${step} returned empty content from OpenAI`);
  }
  return content;
}

function parseJson<T>(raw: string, step: string): T {
  try {
    return JSON.parse(raw) as T;
  } catch (error) {
    throw new Error(
      `${step} returned invalid JSON: ${error instanceof Error ? error.message : "unknown error"}`
    );
  }
}

const SONG_RECOMMENDATION_SYSTEM = `
You are an expert music curator who recommends specific songs based on user moods and preferences.

Your task:
1. Understand the user's mood, context, and musical preferences
2. Recommend REAL, POPULAR songs that match their vibe
3. Provide 20-30 diverse songs that fit the mood
4. Include a mix of well-known hits and quality deep cuts
5. Consider the user's listening history if provided

IMPORTANT RULES:
- Only recommend REAL songs that exist on Spotify
- Include both the exact track name and artist name
- Prioritize popular and recognizable songs
- Ensure variety in your recommendations (different artists, eras, styles within the mood)
- If user provides their top tracks/artists, blend recommendations that match both their mood AND their taste

Output strict JSON matching this schema:
{
  "songs": [
    {
      "track_name": "Song Name",
      "artist_name": "Artist Name"
    }
  ],
  "mood_summary": "Brief description of the playlist vibe"
}
`.trim();

const SONG_RECOMMENDATION_SCHEMA = {
  type: "object",
  properties: {
    songs: {
      type: "array",
      items: {
        type: "object",
        properties: {
          track_name: { type: "string" },
          artist_name: { type: "string" },
        },
        required: ["track_name", "artist_name"],
        additionalProperties: false,
      },
      minItems: 20,
      maxItems: 30,
    },
    mood_summary: { type: "string" },
  },
  required: ["songs", "mood_summary"],
  additionalProperties: false,
} as const;

const FEW_SHOT_EXAMPLES = [
  {
    user: "Upbeat workout energy",
    json: {
      songs: [
        { track_name: "Stronger", artist_name: "Kanye West" },
        { track_name: "Eye of the Tiger", artist_name: "Survivor" },
        { track_name: "Till I Collapse", artist_name: "Eminem" },
      ],
      mood_summary: "High-energy workout anthems to keep you motivated",
    },
  },
  {
    user: "Sad and reflective 😢",
    json: {
      songs: [
        { track_name: "Someone Like You", artist_name: "Adele" },
        { track_name: "The Night We Met", artist_name: "Lord Huron" },
        { track_name: "Skinny Love", artist_name: "Bon Iver" },
      ],
      mood_summary: "Melancholic songs for introspective moments",
    },
  },
];

function buildUserMessage(moodInput: string, topTracks?: any[]): string {
  if (!topTracks || topTracks.length === 0) {
    return `User's mood: ${moodInput}

Please recommend 20-30 songs that match this mood.`;
  }

  // Extract personalization data
  const topArtists = new Map<string, number>();
  const allGenres = new Map<string, number>();

  topTracks.forEach((track) => {
    if (track.artist) {
      topArtists.set(track.artist, (topArtists.get(track.artist) || 0) + 1);
    }
    if (track.genres && Array.isArray(track.genres)) {
      track.genres.forEach((genre: string) => {
        allGenres.set(genre, (allGenres.get(genre) || 0) + 1);
      });
    }
  });

  const topArtistsList = Array.from(topArtists.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([artist]) => artist);

  const topGenresList = Array.from(allGenres.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([genre]) => genre);

  const topTracksList = topTracks
    .slice(0, 15)
    .map((t) => `${t.name} by ${t.artist}`)
    .filter(Boolean);

  return `User's mood: ${moodInput}

USER'S LISTENING HISTORY (use this to personalize recommendations):
- Favorite genres: ${topGenresList.join(", ")}
- Top artists: ${topArtistsList.join(", ")}
- Recent top tracks: ${topTracksList.join(", ")}

Please recommend 20-30 songs that match BOTH the mood AND the user's musical taste.`;
}

export async function recommendSongs(
  moodInput: string,
  options?: { topTracks?: any[] }
): Promise<RecommendationResult> {
  const trimmedMood = moodInput.trim();

  if (!trimmedMood) {
    throw new Error("Mood input is required");
  }

  const messages = [
    { role: "system", content: SONG_RECOMMENDATION_SYSTEM },
    ...FEW_SHOT_EXAMPLES.flatMap((example) => [
      { role: "user", content: example.user },
      { role: "assistant", content: JSON.stringify(example.json) },
    ]),
    {
      role: "user",
      content: buildUserMessage(trimmedMood, options?.topTracks),
    },
  ];

  const response = await callOpenAI({
    model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
    messages,
    temperature: 0.7,
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "song_recommendations",
        schema: SONG_RECOMMENDATION_SCHEMA,
        strict: true,
      },
    },
  });

  const content = ensureContent(response, "song recommendation");
  const result = parseJson<RecommendationResult>(content, "song recommendation");

  return result;
}

