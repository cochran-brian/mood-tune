export type Step1Targets = {
  valence: number;      
  energy: number;       
  danceability: number;  
  acousticness: number;  
  tempo_bpm: number;   
};

export interface Step1Signals {
  keywords: string[];
  context: string;
  genres: string[];      
  targets: Step1Targets;
  confidence: number;   
  notes: string;        
}

export interface Step2Params {
  limit: number;            
  seed_genres: string[];      
  target_valence: number;   
  target_energy: number;     
  target_danceability: number; 
  target_acousticness: number; 
  min_tempo: number;         
  max_tempo: number;        
}

export const STEP1_SYSTEM = `
You are a music mood mapper for a web app. 
Goal: Convert ANY short user input (text, emojis, slang, any language) into normalized musical intent.

Instructions:
- Interpret emotion, intensity, and context (activity, time of day, social vs solo) from the user's input.
- Handle emojis and non-English text. Translate concepts internally, but do not return translations.
- Produce compact, practical targets for music search: 
  - valence (0–1, sad→happy), energy (0–1), danceability (0–1), acousticness (0–1), tempo_bpm (50–200).
- Suggest broad genres only (not niche micro-genres). 
- If the user implies constraints (e.g., "no vocals"), reflect that in keywords and targets (e.g., high acousticness, low energy).
- PERSONALIZATION: If the user input includes personalization data (favorite genres, artists, top tracks), use it to inform genre selection and audio targets. Blend the user's mood with their established taste preferences.
- Be conservative; avoid extreme values unless strongly implied.
- If input is unclear, infer the most likely vibe and add a short rationale.
- Output MUST be strict JSON matching the schema. No extra text.

Schema:
{
  "keywords": string[<=8],
  "context": string,
  "genres": string[<=5],
  "targets": {
    "valence": number [0,1],
    "energy": number [0,1],
    "danceability": number [0,1],
    "acousticness": number [0,1],
    "tempo_bpm": integer [50,200]
  },
  "confidence": number [0,1],
  "notes": string
}
`.trim();

export const STEP1_SCHEMA = {
  type: "object",
  properties: {
    keywords: { type: "array", items: { type: "string" }, maxItems: 8 },
    context: { type: "string" },
    genres: { type: "array", items: { type: "string" }, maxItems: 5 },
    targets: {
      type: "object",
      properties: {
        valence: { type: "number", minimum: 0, maximum: 1 },
        energy: { type: "number", minimum: 0, maximum: 1 },
        danceability: { type: "number", minimum: 0, maximum: 1 },
        acousticness: { type: "number", minimum: 0, maximum: 1 },
        tempo_bpm: { type: "integer", minimum: 50, maximum: 200 }
      },
      required: ["valence","energy","danceability","acousticness","tempo_bpm"],
      additionalProperties: false
    },
    confidence: { type: "number", minimum: 0, maximum: 1 },
    notes: { type: "string" }
  },
  required: ["keywords","context","genres","targets","confidence","notes"],
  additionalProperties: false
} as const;

export const STEP1_FEWSHOTS = [
  {
    user: "sad moody",
    json: {
      keywords: ["sad","moody","solo"],
      context: "quiet, reflective listening",
      genres: ["indie","r-n-b","ambient"],
      targets: { valence: 0.25, energy: 0.35, danceability: 0.45, acousticness: 0.6, tempo_bpm: 78 },
      confidence: 0.8,
      notes: "Low valence, moderate-low energy for melancholy vibe."
    }
  },
  {
    user: "need chill focus music no vocals pls",
    json: {
      keywords: ["chill","focus","instrumental","no vocals","study"],
      context: "study session, low distraction",
      genres: ["ambient","lofi","classical"],
      targets: { valence: 0.5, energy: 0.3, danceability: 0.3, acousticness: 0.8, tempo_bpm: 70 },
      confidence: 0.9,
      notes: "Instrumental, low energy helps concentration."
    }
  },
  {
    user: "let’s celebrate!!! 🎉 friday night pregame",
    json: {
      keywords: ["party","celebration","friday night","pregame"],
      context: "social, upbeat party",
      genres: ["pop","hip-hop","edm"],
      targets: { valence: 0.85, energy: 0.85, danceability: 0.9, acousticness: 0.1, tempo_bpm: 122 },
      confidence: 0.9,
      notes: "High energy, danceable party mix."
    }
  }
] as const;

export const makeStep1UserMessage = (moodInput: string, topTracks?: any[]) => {
  if (!topTracks || topTracks.length === 0) {
    return moodInput;
  }

  // Extract key insights from user's top tracks
  const topArtists = new Map<string, number>();
  const allGenres = new Map<string, number>();
  
  topTracks.forEach((track) => {
    // Count artist occurrences
    if (track.artist) {
      topArtists.set(track.artist, (topArtists.get(track.artist) || 0) + 1);
    }
    
    // Count genre occurrences
    if (track.genres && Array.isArray(track.genres)) {
      track.genres.forEach((genre: string) => {
        allGenres.set(genre, (allGenres.get(genre) || 0) + 1);
      });
    }
  });

  // Get top 10 artists
  const sortedArtists = Array.from(topArtists.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([artist]) => artist);

  // Get top 8 genres
  const sortedGenres = Array.from(allGenres.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([genre]) => genre);

  // Get some example track names from top 20
  const topTrackNames = topTracks
    .slice(0, 20)
    .map((t) => t.name)
    .filter(Boolean);

  // Build personalized context
  const contextParts: string[] = [];
  
  if (sortedGenres.length > 0) {
    contextParts.push(`User's favorite genres: ${sortedGenres.join(", ")}`);
  }
  
  if (sortedArtists.length > 0) {
    contextParts.push(`User's top artists: ${sortedArtists.join(", ")}`);
  }
  
  if (topTrackNames.length > 0) {
    contextParts.push(`User's top tracks include: ${topTrackNames.slice(0, 10).join(", ")}`);
  }

  const personalizedContext = contextParts.join("\n");

  // Combine mood input with personalized context
  return `${moodInput}

---
PERSONALIZATION DATA (use this to tailor recommendations to the user's taste):
${personalizedContext}`;
};

export const STEP2_SYSTEM = `
You convert normalized mood targets into playlist-generation parameters for a streaming API.

Constraints:
- Return ONLY fields relevant to recommendations. 
- Use target_* fields for audio features in [0,1]. Tempo in BPM; prefer a small min/max band around the target.
- Choose at least 1 and at most 3 seed_genres from an allowlist the server will provide.
- If a genre in the input is not in the allowlist, map to the closest allowed genre.
- Do NOT invent real artist or track names. Parameters only.
- Output MUST be strict JSON matching the schema. No extra text.

Schema:
{
  "limit": integer [10,100],
  "seed_genres": string[1..3],
  "target_valence": number [0,1],
  "target_energy": number [0,1],
  "target_danceability": number [0,1],
  "target_acousticness": number [0,1],
  "min_tempo": integer,
  "max_tempo": integer
}
`.trim();

export const STEP2_SCHEMA = {
  type: "object",
  properties: {
    limit: { type: "integer", minimum: 10, maximum: 100 },
    seed_genres: { type: "array", items: { type: "string" }, minItems: 1, maxItems: 3 },
    target_valence: { type: "number", minimum: 0, maximum: 1 },
    target_energy: { type: "number", minimum: 0, maximum: 1 },
    target_danceability: { type: "number", minimum: 0, maximum: 1 },
    target_acousticness: { type: "number", minimum: 0, maximum: 1 },
    min_tempo: { type: "integer" },
    max_tempo: { type: "integer" }
  },
  required: [
    "limit",
    "seed_genres",
    "target_valence",
    "target_energy",
    "target_danceability",
    "target_acousticness",
    "min_tempo",
    "max_tempo",
  ],
  additionalProperties: false
} as const;

export function buildStep2UserMessage(signals: Step1Signals, allowlist: string[]) {
  return [
    "Given these mood signals:",
    JSON.stringify(signals, null, 2),
    "",
    "Allowed seed genres:",
    JSON.stringify(allowlist),
    "",
    "Convert to playlist parameters using the schema."
  ].join("\n");
}
