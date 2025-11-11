"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";

export default function TestTopTracks() {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(false);
  const [tracks, setTracks] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function fetchTopTracks() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/top-tracks");
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch tracks");
      }

      const data = await response.json();
      setTracks(data.tracks);
      console.log("Top 100 tracks received:", data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  }

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900 text-white">
        <p>Loading session...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900 text-white">
        <div className="text-center">
          <p className="mb-4">You need to be logged in to test this.</p>
          <a
            href="/"
            className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold transition hover:bg-emerald-600"
          >
            Go to Home & Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 p-8 text-white">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-6 text-3xl font-bold">Test: Fetch Top 100 Tracks</h1>
        
        <div className="mb-6 rounded-lg bg-slate-800 p-4">
          <p className="text-sm text-slate-400">
            Logged in as: <span className="text-white">{session.user?.email}</span>
          </p>
        </div>

        <button
          onClick={fetchTopTracks}
          disabled={loading}
          className="mb-6 rounded-md bg-emerald-500 px-6 py-3 font-semibold transition hover:bg-emerald-600 disabled:opacity-50"
        >
          {loading ? "Fetching..." : "Fetch My Top 100 Tracks"}
        </button>

        {error && (
          <div className="mb-6 rounded-lg bg-red-500/20 border border-red-500 p-4">
            <p className="text-red-200">Error: {error}</p>
          </div>
        )}

        {tracks.length > 0 && (
          <div className="rounded-lg bg-slate-800 p-6">
            <h2 className="mb-4 text-xl font-semibold">
              Your Top {tracks.length} Tracks
            </h2>
            <p className="mb-4 text-sm text-slate-400">
              (Check your terminal for the full JSON output)
            </p>
            
            <div className="space-y-2">
              {tracks.slice(0, 20).map((track) => (
                <div
                  key={track.id}
                  className="rounded-md bg-slate-700 p-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 text-right text-slate-400">
                      {track.rank}.
                    </span>
                    <div className="flex-1">
                      <p className="font-medium">{track.name}</p>
                      <p className="text-sm text-slate-400">{track.artist}</p>
                      {track.genres && track.genres.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {track.genres.slice(0, 3).map((genre: string) => (
                            <span
                              key={genre}
                              className="rounded bg-slate-600 px-2 py-0.5 text-xs text-slate-300"
                            >
                              {genre}
                            </span>
                          ))}
                          {track.genres.length > 3 && (
                            <span className="text-xs text-slate-500">
                              +{track.genres.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <span className="text-xs text-slate-500">
                      Pop: {track.popularity}
                    </span>
                  </div>
                </div>
              ))}
              {tracks.length > 20 && (
                <p className="pt-2 text-center text-sm text-slate-400">
                  ... and {tracks.length - 20} more tracks (see terminal for full list)
                </p>
              )}
            </div>
          </div>
        )}

        <div className="mt-8">
          <a
            href="/"
            className="text-sm text-slate-400 hover:text-white"
          >
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  );
}

