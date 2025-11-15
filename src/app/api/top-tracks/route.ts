import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.token) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    // Access token from the session
    const accessToken = (session.token as { access_token?: string }).access_token;

    if (!accessToken) {
      return NextResponse.json(
        { error: "No access token available" },
        { status: 401 }
      );
    }

    // Fetch top tracks from Spotify (max 50 per request, so we'll fetch twice)
    const topTracks: any[] = [];

    // First batch: 0-49
    const response1 = await fetch(
      "https://api.spotify.com/v1/me/top/tracks?limit=50&offset=0&time_range=medium_term",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response1.ok) {
      const errorData = await response1.json();
      return NextResponse.json(
        { error: "Failed to fetch top tracks", details: errorData },
        { status: response1.status }
      );
    }

    const data1 = await response1.json();
    topTracks.push(...data1.items);

    // Second batch: 50-99
    const response2 = await fetch(
      "https://api.spotify.com/v1/me/top/tracks?limit=50&offset=50&time_range=medium_term",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (response2.ok) {
      const data2 = await response2.json();
      topTracks.push(...data2.items);
    }

    // Extract unique artist IDs to fetch their details (including genres)
    const artistIds = new Set<string>();
    topTracks.forEach((track) => {
      track.artists.forEach((artist: any) => {
        artistIds.add(artist.id);
      });
    });

    // Fetch artist details in batches (Spotify allows max 50 artists per request)
    const artistIdArray = Array.from(artistIds);
    const artistGenreMap = new Map<string, string[]>();

    for (let i = 0; i < artistIdArray.length; i += 50) {
      const batch = artistIdArray.slice(i, i + 50);
      const artistResponse = await fetch(
        `https://api.spotify.com/v1/artists?ids=${batch.join(",")}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (artistResponse.ok) {
        const artistData = await artistResponse.json();
        artistData.artists.forEach((artist: any) => {
          if (artist) {
            artistGenreMap.set(artist.id, artist.genres || []);
            // Debug: Log artists with no genres (to verify this is Spotify's data, not our bug)
            if (!artist.genres || artist.genres.length === 0) {
              console.log(`⚠️  Artist "${artist.name}" (ID: ${artist.id}) has NO genres in Spotify's database`);
            }
          }
        });
      }
    }

    // Format the tracks nicely with genre information
    const formattedTracks = topTracks.map((track, index) => {
      // Collect all genres from all artists on this track
      const allGenres = new Set<string>();
      track.artists.forEach((artist: any) => {
        const genres = artistGenreMap.get(artist.id) || [];
        genres.forEach((genre) => allGenres.add(genre));
      });

      return {
        rank: index + 1,
        name: track.name,
        artist: track.artists.map((artist: any) => artist.name).join(", "),
        artist_ids: track.artists.map((artist: any) => artist.id),
        album: track.album.name,
        album_release_date: track.album.release_date,
        id: track.id,
        uri: track.uri,
        popularity: track.popularity,
        duration_ms: track.duration_ms,
        explicit: track.explicit,
        preview_url: track.preview_url,
        genres: Array.from(allGenres),
        external_url: track.external_urls?.spotify,
      };
    });

    // Log to server terminal
    console.log("\n=== USER'S TOP 100 TRACKS ===\n");
    console.log(JSON.stringify(formattedTracks, null, 2));
    console.log("\n=== END OF TOP TRACKS ===\n");

    return NextResponse.json({
      total: formattedTracks.length,
      tracks: formattedTracks,
    });
  } catch (error) {
    console.error("Error fetching top tracks:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

