export interface SpotifySearchTrack {
  id: string;
  name: string;
  uri: string;
  explicit: boolean;
  artists: Array<{
    id: string;
    name: string;
  }>;
  album: {
    id: string;
    name: string;
    images: Array<{
      url: string;
      height: number | null;
      width: number | null;
    }>;
  };
  external_urls: {
    spotify?: string;
  };
  duration_ms: number;
  popularity: number;
}

export interface SpotifySearchResult {
  tracks: {
    items: SpotifySearchTrack[];
  };
}

export async function searchSpotifyTrack(
  trackName: string,
  artistName: string,
  accessToken: string
): Promise<SpotifySearchTrack | null> {
  const query = `track:${trackName} artist:${artistName}`;
  const url = `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=1`;

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      console.warn(`Failed to search for "${trackName}" by ${artistName}: ${response.status}`);
      return null;
    }

    const data = (await response.json()) as SpotifySearchResult;
    
    if (data.tracks.items.length === 0) {
      console.warn(`No results found for "${trackName}" by ${artistName}`);
      return null;
    }

    return data.tracks.items[0];
  } catch (error) {
    console.error(`Error searching for "${trackName}" by ${artistName}:`, error);
    return null;
  }
}

export async function searchMultipleTracks(
  recommendations: Array<{ track_name: string; artist_name: string }>,
  accessToken: string
): Promise<SpotifySearchTrack[]> {
  const foundTracks: SpotifySearchTrack[] = [];

  // Search for tracks in batches to avoid overwhelming the API
  for (const rec of recommendations) {
    const track = await searchSpotifyTrack(rec.track_name, rec.artist_name, accessToken);
    if (track) {
      foundTracks.push(track);
    }
    
    // Small delay to be respectful to the API
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  return foundTracks;
}

