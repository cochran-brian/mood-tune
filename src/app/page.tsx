'use client';
import LoginButton from "@components/LoginButton"
import LogoutButton from "@components/LogoutButton"
import YouTubeMusicAuthButton from "@components/YouTubeMusicAuthButton"
import { motion } from "framer-motion"
import { Fredoka } from 'next/font/google'
import { signIn, useSession } from "next-auth/react"
const fredoka = Fredoka({
   subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap"
})

import { useRouter } from "next/navigation";

const playlistPreview = [
  "1. Best Part (feat. H.E.R.)",
  "2. PRIDE.",
  "3. Open Arms (feat. Travis Scott)",
];

export default function Home() {
  const router = useRouter();
  const { status } = useSession();

  const handleGenerateClick = () => {
    if (status !== "authenticated") {
      return signIn("spotify");
    }
    router.push("/create-playlist");
  };

  return (
    <div className={`${fredoka.className} relative min-h-screen overflow-hidden bg-[#2D55CC] text-white`}>
      <div className="pointer-events-none absolute -top-40 -left-40 h-[760px] w-[760px] rounded-full bg-gradient-to-br from-[#FAAB33]/40 via-[#F99244]/30 to-transparent blur-[160px]" />
      <div className="pointer-events-none absolute inset-x-0 top-[-140px] h-[520px] bg-gradient-to-b from-[#487BE3]/70 via-[#2D55CC]/50 to-transparent blur-[200px]" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-8 sm:px-10">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-white/15 text-lg font-semibold text-white">
              MT
            </span>
            <div>
              <p className="text-sm uppercase text-white/70">Mood Tune</p>
              <p className="text-base font-semibold">AI-crafted Spotify playlists</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {status === "authenticated" ? <LogoutButton /> : <LoginButton />}
            <YouTubeMusicAuthButton />
            </div>
        </header>

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-16 px-6 pb-20 pt-12 sm:px-10">
          <section className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="space-y-8">
              <motion.h1
                className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl"
                animate={{ rotate: [0, -2.5, 0, 2.5, 0], y: [0, -3, 0, 3, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                whileHover={{ rotate: 0, y: 0, scale: 1.02 }}
              >
                Mood Tune
              </motion.h1>
              <p className="max-w-xl text-lg text-white/85">
                Describe your vibe in plain text and let ChatGPT translate your mood into a fresh Spotify
                playlist. From late-night focus to weekend hype, every mix starts with your words.
              </p>

              <div className="relative flex flex-wrap items-center gap-4">
                <motion.button
                  className="rounded-full bg-[#FAAB33] px-6 py-3 text-sm font-semibold text-[#0b1020] shadow-xl shadow-[#FAAB33]/20 transition hover:bg-[#F99244]"
                  animate={{ x: [0, 4, 0, -4, 0], y: [0, -3, 0, 2, 0], rotate: [0, 0.6, 0, -0.6, 0] }}
                  transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut" }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleGenerateClick}
                >
                  Generate a playlist
                </motion.button>
                <button
                  className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:border-white"
                  onClick={() => router.push("/sample-playlist")}
                >
                  View sample mix
                </button>
                <p className="text-xs uppercase text-white/65">Plain text prompts · Spotify magic</p>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-[#FAAB33]/25 via-[#F99244]/20 to-transparent blur-3xl" />
              <div className="relative flex flex-col gap-5 rounded-3xl border border-white/15 bg-white/10 p-8 backdrop-blur shadow-2xl shadow-[#487BE3]/30">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#FAAB33]/40 bg-[#FAAB33]/15 px-3 py-1 text-xs font-semibold text-[#FAAB33]">
                    User prompt
                  </span>
                  <p className="mt-3 text-sm text-white/90">
                    &ldquo;Low-key R&amp;B tracks for a rainy Sunday afternoon.&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#FAAB33]">
                  <span className="hidden h-px flex-1 bg-[#FAAB33]/60 sm:block" />
                  <span>ChatGPT processing</span>
                  <span className="hidden h-px flex-1 bg-[#FAAB33]/60 sm:block" />
                </div>

                <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">Spotify playlist</p>
                      <p className="text-xs text-white/70">Generating playlist...</p>
                    </div>
                    <span className="rounded-full bg-[#487BE3]/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-[#487BE3]">
                      In progress
                    </span>
                  </div>
                  <ol className="mt-4 space-y-3 text-sm text-white/90">
                    {playlistPreview.map((track) => (
                      <li
                        key={track}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3"
                      >
                        <span>{track}</span>
                        <span className="text-xs font-semibold text-[#FAF082]">Selecting</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </section>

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
