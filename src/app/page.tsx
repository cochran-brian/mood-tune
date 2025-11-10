"use client";

import { useState } from "react";
import { Fredoka } from "next/font/google";
import { motion } from "framer-motion";
import LoginButton from "@components/LoginButton";
import type { Step1Signals, Step2Params } from "@/lib/llm/prompts";
import { useRouter } from "next/navigation";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function Home() {
  const playlistPreview = [
    "1. Best Part (feat. H.E.R.)",
    "2. PRIDE.",
    "3. Open Arms (feat. Travis Scott)",
  ];
const router = useRouter();

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-x-0 top-[-120px] h-[480px] bg-gradient-to-b from-emerald-500/20 via-slate-900/40 to-transparent blur-[160px]" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-8 sm:px-10">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-500/20 text-lg font-semibold text-emerald-300">
              MT
            </span>
            <div>
              <p className="text-sm uppercase text-slate-400">Mood Tune</p>
              <p className="text-base font-semibold">AI-crafted Spotify playlists</p>
            </div>
          </div>
          {/* <nav className="hidden items-center gap-8 text-sm font-medium text-slate-300 md:flex">
            <a className="transition hover:text-white" href="#features">
              Features
            </a>
            <a className="transition hover:text-white" href="#how-it-works">
              How it works
            </a>
            <a className="transition hover:text-white" href="#contact">
              Contact
            </a> */}
          {/* </nav> */}
          <div className="flex items-center gap-3">
            <LoginButton />
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-16 px-6 pb-20 pt-12 sm:px-10">
          <section className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="space-y-8">
              <h1 className="text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Mood Tune
              </h1>
              <p className="max-w-xl text-lg text-slate-300">
                Describe your vibe in plain text and let ChatGPT translate your mood into a fresh Spotify playlist. From late-night focus to weekend hype, every mix starts with your words.
              </p>

              <div className="relative flex flex-wrap items-center gap-4">
                {/* Floating CTA */}
                <motion.button
                  className="rounded-full bg-[#FAAB33] px-6 py-3 text-sm font-semibold text-[#0b1020]
                            shadow-xl shadow-[#FAAB33]/20 transition hover:bg-[#F99244]"
                  animate={{ x: [0, 4, 0, -4, 0], y: [0, -3, 0, 2, 0], rotate: [0, 0.6, 0, -0.6, 0] }}
                  transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut" }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => router.push("/create-playlist")}
                >
                  Generate a playlist
                </button>
                <button className="rounded-full border border-slate-700 px-6 py-3 text-sm font-semibold text-slate-100 transition hover:border-emerald-400">
                  View sample mix
                </button>
                <p className="text-xs uppercase text-slate-500">
                  Plain text prompts - Spotify magic
                </p>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 rounded-3xl bg-emerald-500/20 blur-3xl" />
              <div className="relative flex flex-col gap-5 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-emerald-500/20">
                <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-200">
                    User prompt
                  </span>
                  <p className="mt-3 text-sm text-slate-200">
                    &quot;Low-key R&B tracks for a rainy Sunday afternoon.&quot;
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-300">
                  <span className="hidden h-px flex-1 bg-emerald-400/60 sm:block" />
                  <span>ChatGPT processing</span>
                  <span className="hidden h-px flex-1 bg-emerald-400/60 sm:block" />
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white">Spotify playlist</p>
                      <p className="text-xs text-slate-400">Generating playlist...</p>
                    </div>
                    <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-200">
                      In progress
                    </span>
                  </div>
                  <ol className="mt-4 space-y-3 text-sm text-slate-200">
                    {playlistPreview.map((track, index) => (
                      <li
                        key={track}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/70 px-4 py-3"
                      >
                        <span>{track}</span>
                        <span className="text-xs font-semibold text-emerald-300">
                          {"Selecting"}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
