"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import LogoutButton from "@components/LogoutButton";

export default function CreatePlaylistPage() {
  const { data: session, status } = useSession();

  const [mood, setMood] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any | null>(null);

  const emojiChips = ["😊", "🎉", "😴", "😢", "😌", "💪"];
  const categoryChips = ["Relaxed", "Energetic", "Focused", "Moody", "Party"];

  const spotifyAccessToken = (session as any)?.spotify?.accessToken ?? null;

  function toggleGenre(g: string) {
    setSelectedGenres((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  }

  async function handleGenerate(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setError(null);
    setResult(null);

    if (!mood || mood.trim().length === 0) {
      setError("Please type a mood or short prompt (e.g. \"sad and nostalgic\" or \"study focus\").");
      return;
    }

    setLoading(true);
    try {
      const payload: any = { mood: mood.trim() };
      if (selectedGenres.length) payload.preferred_genres = selectedGenres.slice(0, 3);
      if (spotifyAccessToken) payload.spotifyAccessToken = spotifyAccessToken;

      const res = await fetch("/api/mood-to-spotify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || `API error: ${res.status}`);
      }

      const data = await res.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err?.message ?? String(err));
    } finally {
      setLoading(false);
    }
  }

  if (status === "loading") {
    return (
      <div className="p-6">
        <p className="text-white font-normal text-xl mt-5 mb-2">Loading session…</p>
      </div>
    );
  }

  if (status !== "authenticated") {
    return (
      <div className="p-10 text-white">
        <h1 className="text-3xl font-bold mb-4">Create a playlist</h1>
        <p className="opacity-70 mb-8">Please sign in with Spotify to create playlists.</p>
      </div>
    );
  }

  return (
    <div className="p-10 text-white">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-1">Create a playlist</h1>
          <p className="opacity-70">Type your mood and let the AI craft a playlist.</p>
        </div>
        <LogoutButton />
      </div>

      <form onSubmit={handleGenerate} className="space-y-6">
        {/* Mood input */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <label className="text-sm text-white/80 mb-2 block">Describe your mood</label>
          <textarea
            value={mood}
            onChange={(e) => setMood(e.target.value)}
            rows={3}
            placeholder='e.g. "sad & reflective, late night, acoustic"'
            className="w-full resize-none rounded-xl border border-white/8 bg-transparent px-4 py-3 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-[#FAAB33]/30"
          />

          {/* Emoji chips */}
          <div className="mt-4 flex flex-wrap gap-2">
            {emojiChips.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setMood((m) => (m ? `${m} ${em}` : em))}
                className="rounded-lg border border-white/10 px-3 py-2 text-lg transition hover:bg-white/5"
                aria-label={`add ${em}`}
              >
                {em}
              </button>
            ))}
          </div>

          {/* Category chips */}
          <div className="mt-4 flex flex-wrap gap-2">
            {categoryChips.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setMood((m) => (m ? `${m} ${c.toLowerCase()}` : c.toLowerCase()))}
                className="rounded-full border border-white/10 px-4 py-2 text-sm font-semibold transition hover:bg-white/5"
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Optional genre selectors (in-line chips) */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <label className="text-sm text-white/80 mb-2 block">Preferred seed genres (optional)</label>
          <div className="flex flex-wrap gap-2">
            {["pop", "indie", "r-n-b", "edm", "ambient", "lofi", "rock"].map((g) => {
              const active = selectedGenres.includes(g);
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleGenre(g)}
                  className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                    active ? "bg-[#FAAB33] text-[#0b1020]" : "border border-white/10 text-white/90"
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>
        </div>

        {/* Action row */}
        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-[#FAAB33] px-6 py-3 text-sm font-semibold text-[#0b1020] shadow-xl shadow-[#FAAB33]/20 transition hover:bg-[#F99244] disabled:opacity-60"
          >
            {loading ? "Generating…" : "Generate playlist"}
          </button>

          <button
            type="button"
            onClick={() => {
              setMood("");
              setSelectedGenres([]);
              setResult(null);
              setError(null);
            }}
            className="rounded-full border border-white/10 px-5 py-2 text-sm text-white/90 transition hover:border-[#FAAB33]"
          >
            Clear
          </button>

          <p className="text-sm text-white/60 ml-auto">Signed in as {session.user?.name}</p>
        </div>
      </form>

      {/* Error */}
      {error && (
        <div className="mt-6 rounded-lg border border-red-600/30 bg-red-600/10 p-4 text-red-200">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Result preview */}
      {result && (
        <div className="mt-8 space-y-6">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <h3 className="text-lg font-semibold mb-2">LLM signals</h3>
            <pre className="max-w-full overflow-auto text-sm text-white/80">
              {JSON.stringify(result.signals ?? result.signals, null, 2)}
            </pre>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <h3 className="text-lg font-semibold mb-2">Spotify params</h3>
            <pre className="max-w-full overflow-auto text-sm text-white/80">
              {JSON.stringify(result.params ?? result.spotifyParams ?? {}, null, 2)}
            </pre>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <h3 className="text-lg font-semibold mb-2">Playlist preview</h3>

            {Array.isArray(result?.recommendations?.tracks) ? (
              <ol className="space-y-3 text-sm">
                {result.recommendations.tracks.map((t: any, i: number) => (
                  <li
                    key={t?.id ?? i}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-white/3 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      {t?.album?.images?.[2]?.url ? (
                        // small album art if present
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={t.album.images[2].url} alt="" className="h-10 w-10 rounded-sm" />
                      ) : (
                        <div className="h-10 w-10 rounded-sm bg-white/8" />
                      )}
                      <div>
                        <div className="font-semibold">{t?.name}</div>
                        <div className="text-xs text-white/70">
                          {(t?.artists ?? []).map((a: any) => a.name).join(", ")}
                        </div>
                      </div>
                    </div>

                    <div className="text-xs font-semibold text-[#FAF082]">Preview</div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-white/70">No preview tracks returned.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
