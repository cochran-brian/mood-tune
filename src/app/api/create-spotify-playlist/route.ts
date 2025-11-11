import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

interface Track {
  uri: string;
}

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

    const { name, description, tracks } = (await request.json()) as {
      name: string;
      description?: string;
      tracks: Track[];
    };

    if (!name || !tracks || tracks.length === 0) {
      return NextResponse.json(
        { error: "Playlist name and tracks are required" },
        { status: 400 }
      );
    }

    // Get user ID
    const userResponse = await fetch("https://api.spotify.com/v1/me", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!userResponse.ok) {
      throw new Error("Failed to fetch user profile");
    }

    const userData = await userResponse.json();
    const userId = userData.id;

    // Create the playlist
    const createPlaylistResponse = await fetch(
      `https://api.spotify.com/v1/users/${userId}/playlists`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          description: description || "Created with Mood Tune 🎵",
          public: false,
        }),
      }
    );

    if (!createPlaylistResponse.ok) {
      const errorData = await createPlaylistResponse.json();
      throw new Error(`Failed to create playlist: ${JSON.stringify(errorData)}`);
    }

    const playlistData = await createPlaylistResponse.json();
    const playlistId = playlistData.id;
    const playlistUrl = playlistData.external_urls.spotify;

    // Add tracks to the playlist
    const trackUris = tracks.map((track) => track.uri);
    const addTracksResponse = await fetch(
      `https://api.spotify.com/v1/playlists/${playlistId}/tracks`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          uris: trackUris,
        }),
      }
    );

    if (!addTracksResponse.ok) {
      const errorData = await addTracksResponse.json();
      throw new Error(`Failed to add tracks to playlist: ${JSON.stringify(errorData)}`);
    }

    return NextResponse.json({
      playlistId,
      playlistUrl,
      message: "Playlist created successfully",
    });
  } catch (error) {
    console.error("Failed to create Spotify playlist", error);

    const message =
      error instanceof Error ? error.message : "Unknown server error";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

