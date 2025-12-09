import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { recommendSongs } from "@/lib/llm/recommendSongs";
import { searchMultipleTracks } from "@/lib/spotify/searchTracks";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;

    if (!session || !session.token) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    const accessToken = session.token.access_token as string;

    if (!accessToken) {
      return NextResponse.json(
        { error: "No access token available" },
        { status: 401 }
      );
    }

    const { prompt, topTracks, nonExplicitOnly } = (await request.json()) as {
      prompt?: string;
      topTracks?: any[];
      nonExplicitOnly?: boolean;
    };

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "A mood prompt is required" },
        { status: 400 },
      );
    }

    // Step 1: Get song recommendations from OpenAI
    const recommendations = await recommendSongs(prompt, {
      topTracks: Array.isArray(topTracks) ? topTracks : undefined,
    });

    console.log("OpenAI recommended songs:", recommendations);

    // Step 2: Search for those tracks on Spotify
    const foundTracks = await searchMultipleTracks(
      recommendations.songs,
      accessToken
    );

    console.log(`Found ${foundTracks.length} out of ${recommendations.songs.length} recommended tracks on Spotify`);

    // Filter out explicit tracks if requested
    let filteredTracks = foundTracks;
    if (nonExplicitOnly) {
      filteredTracks = foundTracks.filter((track) => !track.explicit);
      console.log(`Filtered to ${filteredTracks.length} non-explicit tracks (removed ${foundTracks.length - filteredTracks.length} explicit tracks)`);
    }

    // Format the tracks for the frontend
    const formattedTracks = filteredTracks.map((track) => ({
      id: track.id,
      name: track.name,
      artist: track.artists.map((artist) => artist.name).join(", "),
      uri: track.uri,
      album: track.album.name,
      albumArt: track.album.images[0]?.url,
      external_url: track.external_urls.spotify,
    }));

    return NextResponse.json({
      tracks: formattedTracks,
      mood_summary: recommendations.mood_summary,
    });
  } catch (error) {
    console.error("Failed to generate playlist", error);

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
