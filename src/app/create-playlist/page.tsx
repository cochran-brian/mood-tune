"use client";

import { useState, useEffect } from "react";
import { Fredoka } from "next/font/google";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import LogoutButton from "@components/LogoutButton";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function CreatePlaylistPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [mood, setMood] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [topTracks, setTopTracks] = useState<any[]>([]);
  const [fetchingTracks, setFetchingTracks] = useState(true);
  const [nonExplicitOnly, setNonExplicitOnly] = useState(false);
  type PlaylistTrack = {
    id: string;
    name?: string;
    artist?: string;
    uri: string;
    album?: string;
    albumArt?: string;
    external_url?: string;
  };

  type PlaylistResponse = {
    tracks?: PlaylistTrack[];
    mood_summary?: string;
  };

  const [result, setResult] = useState<PlaylistResponse | null>(null);
  const [playlistUrl, setPlaylistUrl] = useState<string | null>(null);
  const [creatingPlaylist, setCreatingPlaylist] = useState(false);

  const moodSuggestions = [
    "Energetic morning workout",
    "Chill evening vibes",
    "Focus and productivity",
    "Sad and reflective",
    "Party and celebration",
    "Late night studying",
  ];

  const emojiChips = ["😊", "🎉", "😴", "😢", "😌", "💪", "🌧️", "☀️"];

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/");
    }
  }, [status, router]);

  // Fetch user's top tracks when the page loads
  useEffect(() => {
    async function loadTopTracks() {
      if (!session) {
        setFetchingTracks(false);
        return;
      }

      try {
        const response = await fetch("/api/top-tracks");
        if (response.ok) {
          const data = await response.json();
          setTopTracks(data.tracks || []);
          console.log(`Loaded ${data.tracks?.length || 0} top tracks for personalization`);
        }
      } catch (err) {
        console.error("Failed to load top tracks:", err);
      } finally {
        setFetchingTracks(false);
      }
    }

    loadTopTracks();
  }, [session]);

  async function handleGeneratePlaylist() {
    if (!mood.trim()) {
      setError("Please describe your mood first!");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setPlaylistUrl(null);
    
    try {
      // Generate playlist: OpenAI recommends songs, then we search for them on Spotify
      const response = await fetch("/api/generate-playlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          prompt: mood.trim(),
          topTracks: topTracks.slice(0, 100), // Send top 100 tracks for personalization
          nonExplicitOnly: nonExplicitOnly
        }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data?.error ?? "Failed to generate playlist");
      }

      const data: PlaylistResponse = await response.json();
      console.log("Generated playlist with tracks:", data);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function handleOpenInSpotify() {
    if (!result || !result.tracks || result.tracks.length === 0) {
      setError("No tracks available to create playlist");
      return;
    }

    setCreatingPlaylist(true);
    setError(null);

    try {
      const response = await fetch("/api/create-spotify-playlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: `Mood Tune: ${mood.slice(0, 50)}`,
          description: `Playlist created from mood: "${mood}"`,
          tracks: result.tracks.map(track => ({ uri: track.uri })),
        }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data?.error ?? "Failed to create playlist");
      }

      const data = await response.json();
      setPlaylistUrl(data.playlistUrl);
      
      // Open the playlist in a new tab
      if (data.playlistUrl) {
        window.open(data.playlistUrl, "_blank");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create playlist in Spotify");
    } finally {
      setCreatingPlaylist(false);
    }
  }

  return (
    <div className={`${fredoka.className} relative min-h-screen overflow-hidden bg-[#2D55CC] text-white`}>
      {/* ======= BACKGROUND GLOWS ======= */}
      <div
        className="pointer-events-none absolute -top-40 -left-40 h-[760px] w-[760px] rounded-full
                   bg-gradient-to-br from-[#FAAB33]/40 via-[#F99244]/30 to-transparent
                   blur-[160px]"
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-[-140px] h-[520px]
                   bg-gradient-to-b from-[#487BE3]/70 via-[#2D55CC]/50 to-transparent
                   blur-[200px]"
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* ======= HEADER ======= */}
        <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-8 sm:px-10">
          <button 
            onClick={() => router.push("/")}
            className="flex items-center gap-3 transition hover:opacity-80"
          >
            <div>
              <p className="text-sm uppercase text-white/70">Mood Tune</p>
              <p className="text-base font-semibold">AI-crafted Spotify playlists</p>
            </div>
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/")}
              className="rounded-full border border-white/30 px-4 py-2 text-sm font-semibold transition hover:border-[#FAAB33]"
            >
              ← Back to Home
            </button>
            {status === "authenticated" && <LogoutButton />}
          </div>
        </header>

        {/* ======= MAIN CONTENT ======= */}
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center gap-12 px-6 pb-20 pt-12 sm:px-10">
          
          {/* Title Section */}
          <div className="text-center space-y-4">
            <motion.h1
              className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              Create Your Playlist
            </motion.h1>
            <p className="text-lg text-white/85 max-w-2xl mx-auto">
              Describe your mood, vibe, or the perfect moment, and let AI craft a personalized Spotify playlist just for you.
            </p>
          </div>

          {/* Main Input Card */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {/* Glow behind card */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-[#FAAB33]/25 via-[#F99244]/20 to-transparent blur-3xl" />
            
            <div className="relative rounded-3xl border border-white/15 bg-white/10 p-8 backdrop-blur shadow-2xl shadow-[#487BE3]/30">
              
              {/* Mood Input Section */}
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-white/90 mb-3">
                    Describe your mood or vibe
                  </label>
                  <textarea
                    value={mood}
                    onChange={(e) => setMood(e.target.value)}
                    placeholder="e.g., 'Upbeat songs for a road trip' or 'Mellow indie for a rainy afternoon'"
                    className="w-full h-32 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-white/50 resize-none focus:outline-none focus:ring-2 focus:ring-[#FAAB33]/50 focus:border-[#FAAB33]/50 transition"
                  />
                </div>

                {/* Non-Explicit Toggle */}
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={nonExplicitOnly}
                      onChange={(e) => setNonExplicitOnly(e.target.checked)}
                      className="w-5 h-5 rounded border-white/30 bg-white/10 text-[#FAAB33] focus:ring-2 focus:ring-[#FAAB33]/50 focus:ring-offset-0 cursor-pointer"
                    />
                    <span className="text-sm font-semibold text-white/90">
                      Only include non-explicit songs
                    </span>
                  </label>
                </div>

                {/* Emoji Quick Add */}
                <div>
                  <p className="text-sm text-white/70 mb-3">Quick mood emojis:</p>
                  <div className="flex flex-wrap gap-2">
                    {emojiChips.map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => setMood(prev => prev ? `${prev} ${emoji}` : emoji)}
                        className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-lg transition hover:bg-white/10 hover:border-[#FAAB33]/50"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mood Suggestions */}
                <div>
                  <p className="text-sm text-white/70 mb-3">Or try these suggestions:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {moodSuggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() => setMood(suggestion)}
                        className="text-left rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white/90 transition hover:bg-white/10 hover:border-[#FAAB33]/50"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Generate Button */}
                <div className="flex justify-center pt-4">
                  <motion.button
                    onClick={handleGeneratePlaylist}
                    disabled={loading || !mood.trim()}
                    className="rounded-full bg-[#FAAB33] px-8 py-4 text-base font-semibold text-[#0b1020]
                              shadow-xl shadow-[#FAAB33]/20 transition hover:bg-[#F99244] disabled:opacity-50 disabled:cursor-not-allowed"
                    whileHover={{ scale: loading ? 1 : 1.02 }}
                    whileTap={{ scale: loading ? 1 : 0.98 }}
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-[#0b1020]/30 border-t-[#0b1020] rounded-full animate-spin"></div>
                        Generating...
                      </span>
                    ) : (
                      "Generate My Playlist"
                    )}
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Error Display */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-red-400/30 bg-red-400/10 p-4 text-center"
            >
              <p className="text-red-200">
                <span className="font-semibold">Error:</span> {error}
              </p>
            </motion.div>
          )}

          {/* Results Display */}
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              {/* Playlist Header */}
              <div className="text-center">
                <h2 className="text-2xl font-semibold mb-2">Your Playlist is Ready! 🎵</h2>
                <p className="text-white/70">Based on your mood: &ldquo;{mood}&rdquo;</p>
                {result.mood_summary && (
                  <p className="text-sm text-white/60 mt-1 italic">{result.mood_summary}</p>
                )}
              </div>

              {/* Playlist Preview Card */}
              <div className="relative">
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-[#487BE3]/25 via-[#2D55CC]/20 to-transparent blur-3xl" />
                <div className="relative rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur">
                  
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold">Your Custom Playlist</h3>
                      <p className="text-sm text-white/70">{result.tracks?.length || 0} tracks</p>
                    </div>
                    <span className="rounded-full bg-[#FAAB33]/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-[#FAAB33]">
                      Ready
                    </span>
                  </div>

                  {/* Track List */}
                  {result.tracks && (
                    <div className="space-y-3">
                      {result.tracks.slice(0, 5).map((track: PlaylistTrack, index: number) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3"
                        >
                          <span className="text-sm text-white/60 w-6">{index + 1}.</span>
                          <div className="flex-1">
                            <p className="font-medium">{track.name || `Track ${index + 1}`}</p>
                            <p className="text-xs text-white/70">{track.artist || "Artist"}</p>
                          </div>
                          <span className="text-xs font-semibold text-[#FAF082]">♪</span>
                        </div>
                      ))}
                      {result.tracks.length > 5 && (
                        <p className="text-center text-sm text-white/60 pt-2">
                          +{result.tracks.length - 5} more tracks
                        </p>
                      )}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 mt-6">
                    <button 
                      onClick={handleOpenInSpotify}
                      disabled={creatingPlaylist}
                      className="flex-1 rounded-full bg-[#1DB954] px-4 py-3 text-sm font-semibold transition hover:bg-[#1ed760] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {creatingPlaylist ? (
                        <span className="flex items-center justify-center gap-2">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          Creating...
                        </span>
                      ) : playlistUrl ? (
                        "Open in Spotify ✓"
                      ) : (
                        "Save to Spotify"
                      )}
                    </button>
                    <button 
                      onClick={() => {
                        setMood("");
                        setResult(null);
                        setError(null);
                        setPlaylistUrl(null);
                      }}
                      className="rounded-full border border-white/30 px-4 py-3 text-sm font-semibold transition hover:border-[#FAAB33]"
                    >
                      Create Another
                    </button>
                  </div>
                  
                  {playlistUrl && (
                    <p className="text-center text-sm text-green-300 mt-2">
                      ✓ Playlist saved to your Spotify account!
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Color Palette Strip */}
          <div className="mx-auto mt-12 grid w-full max-w-4xl grid-cols-6 overflow-hidden rounded-full">
            <div className="h-1 bg-[#FAF082]" />
            <div className="h-1 bg-[#FAAB33]" />
            <div className="h-1 bg-[#F99244]" />
            <div className="h-1 bg-[#FAAB33]" />
            <div className="h-1 bg-[#487BE3]" />
            <div className="h-1 bg-[#2D55CC]" />
          </div>
        </main>
      </div>
    </div>
  );
}
