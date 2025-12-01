"use client";

import { Fredoka } from "next/font/google";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const samplePlaylist = {
  title: "Rainy Sunday Soul",
  mood: "Low-key R&B tracks for a rainy Sunday afternoon.",
  moodSummary:
    "Smooth vocals, gentle grooves, and warm chords to keep things calm while still feeling cozy.",
  spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DX2V97Uc0YxkK",
};

const sampleTracks = [
  { title: "Best Part (feat. H.E.R.)", artist: "Daniel Caesar", album: "Freudian" },
  { title: "After Dark", artist: "Drake, Static Major, Ty Dolla $ign", album: "Scorpion" },
  { title: "Get You (feat. Kali Uchis)", artist: "Daniel Caesar", album: "Freudian" },
  { title: "Open Arms (feat. Travis Scott)", artist: "SZA", album: "SOS" },
  { title: "Pink + White", artist: "Frank Ocean", album: "Blonde" },
  { title: "Location", artist: "Khalid", album: "American Teen" },
  { title: "PRIDE.", artist: "Kendrick Lamar", album: "DAMN." },
  { title: "Good Days", artist: "SZA", album: "Good Days" },
  { title: "Too Fast", artist: "Sonder", album: "Too Fast" },
  { title: "Thinkin Bout You", artist: "Frank Ocean", album: "channel ORANGE" },
];

export default function SamplePlaylistPage() {
  const router = useRouter();

  return (
    <div className={`${fredoka.className} relative min-h-screen overflow-hidden bg-[#2D55CC] text-white`}>
      <div className="pointer-events-none absolute -top-40 -left-40 h-[760px] w-[760px] rounded-full bg-gradient-to-br from-[#FAAB33]/40 via-[#F99244]/30 to-transparent blur-[160px]" />
      <div className="pointer-events-none absolute inset-x-0 top-[-140px] h-[520px] bg-gradient-to-b from-[#487BE3]/70 via-[#2D55CC]/50 to-transparent blur-[200px]" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-8 sm:px-10">
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-3 transition hover:opacity-80"
          >
            <span className="flex size-11 items-center justify-center rounded-2xl bg-white/15 text-lg font-semibold text-white">
              MT
            </span>
            <div className="text-left">
              <p className="text-sm uppercase text-white/70">Mood Tune</p>
              <p className="text-base font-semibold">Sample mix preview</p>
            </div>
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/")}
              className="rounded-full border border-white/30 px-4 py-2 text-sm font-semibold transition hover:border-white"
            >
              Back home
            </button>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-12 px-6 pb-20 pt-6 sm:px-10">
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-white/80">
                From generate playlist
              </div>
              <motion.h1
                className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl"
                animate={{ rotate: [0, -1, 0, 1, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              >
                Take a peek at a finished mix
              </motion.h1>
              <p className="max-w-2xl text-lg text-white/85">
                This is the kind of playlist Mood Tune assembles after you click &ldquo;Generate a playlist.&rdquo;
              </p>

              <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur shadow-2xl shadow-[#487BE3]/30">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm uppercase text-white/60 tracking-[0.25em]">Mood</p>
                    <p className="mt-1 text-xl font-semibold">{samplePlaylist.title}</p>
                  </div>
                  <span className="rounded-full bg-[#FAAB33]/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-[#FAAB33]">
                    R&amp;B + Chill
                  </span>
                </div>
                <p className="mt-4 text-sm text-white/80">{samplePlaylist.mood}</p>
                <p className="mt-2 text-sm text-white/60 italic">{samplePlaylist.moodSummary}</p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase text-white/60 tracking-[0.2em]">Feels like</p>
                    <p className="mt-2 text-sm text-white/85">Warm, mellow, steady grooves</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase text-white/60 tracking-[0.2em]">Best for</p>
                    <p className="mt-2 text-sm text-white/85">Rainy afternoons, relaxed studying, unwinding</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="relative"
            >
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-[#FAAB33]/25 via-[#F99244]/20 to-transparent blur-3xl" />
              <div className="relative rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur shadow-2xl shadow-[#487BE3]/30">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm font-semibold">Playlist preview</p>
                    <p className="text-xs text-white/70">{sampleTracks.length} tracks total</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {sampleTracks.map((track, index) => (
                    <div
                      key={`${track.title}-${track.artist}`}
                      className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3"
                    >
                      <span className="w-6 text-sm text-white/60">{index + 1}.</span>
                      <div className="flex-1">
                        <p className="font-medium">{track.title}</p>
                        <p className="text-xs text-white/70">{track.artist}</p>
                        <p className="text-[11px] text-white/50">{track.album}</p>
                      </div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FAF082]">
                        AI Selection
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    onClick={() => router.push("/create-playlist")}
                    className="flex-1 rounded-full border border-white/30 px-4 py-3 text-sm font-semibold transition hover:border-[#FAAB33]"
                  >
                    Generate your own
                  </button>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="mx-auto mt-6 grid w-full max-w-6xl grid-cols-6 overflow-hidden rounded-full">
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
