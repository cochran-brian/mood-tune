import type { Step2Params } from "@/lib/llm/prompts";

const SPOTIFY_RECOMMENDATIONS_URL = "https://api.spotify.com/v1/recommendations";

export interface SpotifyRecommendationSeed {
  afterFilteringSize: number;
  afterRelinkingSize: number;
  initialPoolSize: number;
  href: string | null;
  id: string;
  type: string;
}

export interface SpotifyImage {
  url: string;
  height: number | null;
  width: number | null;
}

export interface SpotifyArtist {
  id: string;
  name: string;
  uri: string;
  external_urls?: {
    spotify?: string;
  };
}

export interface SpotifyAlbum {
  id: string;
  name: string;
  uri: string;
  images: SpotifyImage[];
  external_urls?: {
    spotify?: string;
  };
}

export interface SpotifyTrack {
  id: string;
  name: string;
  uri: string;
  preview_url: string | null;
  duration_ms: number;
  explicit: boolean;
  external_urls: {
    spotify?: string;
  };
  artists: SpotifyArtist[];
  album: SpotifyAlbum;
}

export interface SpotifyRecommendationsResponse {
  tracks: SpotifyTrack[];
  seeds: SpotifyRecommendationSeed[];
}

export async function fetchSpotifyRecommendations(
  params: Step2Params,
  options: { accessToken: string; market?: string },
): Promise<SpotifyRecommendationsResponse> {
  const { accessToken, market } = options;

  if (!accessToken) {
    throw new Error("Spotify access token is required");
  }

  if (!params.seed_genres.length) {
    throw new Error("At least one seed genre is required to request recommendations");
  }

  const query = new URLSearchParams({
    limit: String(params.limit),
    seed_genres: params.seed_genres.join(","),
    target_valence: String(params.target_valence),
    target_energy: String(params.target_energy),
    target_danceability: String(params.target_danceability),
    target_acousticness: String(params.target_acousticness),
    min_tempo: String(params.min_tempo),
    max_tempo: String(params.max_tempo),
  });

  if (market) {
    query.set("market", market);
  }

  const response = await fetch(`${SPOTIFY_RECOMMENDATIONS_URL}?${query.toString()}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Spotify recommendations failed with status ${response.status}: ${errorBody}`);
  }

  return (await response.json()) as SpotifyRecommendationsResponse;
}
