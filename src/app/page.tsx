"use client";

import { useState } from "react";
import { Fredoka } from "next/font/google";
import { motion } from "framer-motion";
import LoginButton from "@components/LoginButton";
import type { Step1Signals, Step2Params } from "@/lib/llm/prompts";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const playlistPreview = [
  "1. Best Part (feat. H.E.R.)",
  "2. PRIDE.",
  "3. Open Arms (feat. Travis Scott)",
];

type PlaylistResult = {
  signals: Step1Signals;
  params: Step2Params;
};

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [lastPrompt, setLastPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PlaylistResult | null>(null);

  async function handleGenerate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedPrompt = prompt.trim();

    if (!trimmedPrompt) {
      setError("Please describe your mood before generating.");
      return;
    }

    setError(null);
    setIsLoading(true);
    setLastPrompt(trimmedPrompt);

    try {
      const response = await fetch("/api/generate-playlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: trimmedPrompt }),
      });

      const data = (await response.json()) as
        | PlaylistResult
        | { error?: string };

      if (!response.ok) {
        throw new Error(data?.error ?? "Failed to generate playlist.");
      }

      setResult(data as PlaylistResult);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unexpected error from the server.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={`${fredoka.className} relative min-h-screen overflow-hidden bg-[#2D55CC] text-white`}>
      {/* ======= TOP GLOWS ======= */}
      {/* Big warm orb at top-left */}
      <div
        className="pointer-events-none absolute -top-40 -left-40 h-[760px] w-[760px] rounded-full
                   bg-gradient-to-br from-[#FAAB33]/40 via-[#F99244]/30 to-transparent
                   blur-[160px]"
      />
      {/* Cool vertical wash from the top */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[-140px] h-[520px]
                   bg-gradient-to-b from-[#487BE3]/70 via-[#2D55CC]/50 to-transparent
                   blur-[200px]"
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-8 sm:px-10">
          <div className="flex items-center gap-3">
        
            <div>
              <p className="text-sm uppercase text-white/70">Mood Tune</p>
              <p className="text-base font-semibold">AI-crafted Spotify playlists</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <LoginButton />
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-16 px-6 pb-20 pt-12 sm:px-10">
          <section className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="space-y-8">
              {/* Wiggly title */}
              <motion.h1
                className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl"
                animate={{ rotate: [0, -3, 0, 3, 0], y: [0, -4, 0, 4, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                whileHover={{ rotate: 0, y: 0, scale: 1.02 }}
              >
                Mood Tune
              </motion.h1>

              <p className="max-w-xl text-lg text-white/85">
                Describe your vibe in plain text and let ChatGPT translate your mood into a fresh
                Spotify playlist. From late-night focus to weekend hype, every mix starts with your
                words.
              </p>

              <div className="relative flex w-full flex-col gap-3">
                <form
                  onSubmit={handleGenerate}
                  className="flex w-full flex-col gap-3 sm:flex-row"
                >
                  <input
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    placeholder="Describe your mood..."
                    className="w-full rounded-md border border-white/25 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/60 focus:border-[#FAAB33] focus:outline-none focus:ring-2 focus:ring-[#FAAB33]"
                    aria-label="Mood description"
                    disabled={isLoading}
                  />
                  <button
                    type="submit"
                    className="rounded-md bg-[#FAAB33] px-6 py-3 text-sm font-semibold text-[#0b1020] transition hover:bg-[#F99244] disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={isLoading}
                  >
                    {isLoading ? "Generating..." : "Generate"}
                  </button>
                </form>
                {error ? (
                  <p className="text-sm text-[#FA7080]">{error}</p>
                ) : (
                  <p className="text-xs uppercase text-white/65">
                    Temporary input – powered by OpenAI
                  </p>
                )}
              </div>
            </div>

            <div className="relative">
              {/* soft orange/red glow behind the card */}
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-[#FAAB33]/25 via-[#F99244]/20 to-transparent blur-3xl" />
              <div className="relative flex flex-col gap-5 rounded-3xl border border-white/15 bg-white/10 p-8 backdrop-blur shadow-2xl shadow-[#487BE3]/30">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#FAAB33]/40 bg-[#FAAB33]/15 px-3 py-1 text-xs font-semibold text-[#FAAB33]">
                    User prompt
                  </span>
                  <p className="mt-3 text-sm text-white/90">
                    {lastPrompt
                      ? `“${lastPrompt}”`
                      : "Waiting for a mood description..."}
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
                      <p className="text-xs text-white/70">
                        {isLoading
                          ? "Talking to OpenAI..."
                          : result
                            ? "Parameters ready"
                            : "Awaiting input"}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#487BE3]/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-[#487BE3]">
                      {isLoading ? "In progress" : result ? "Complete" : "Idle"}
                    </span>
                  </div>
                  {result ? (
                    <div className="mt-4 space-y-5 text-xs text-white/90">
                      <div>
                        <p className="font-semibold uppercase tracking-[0.3em] text-[#FAAB33]">
                          Step 1 Signals
                        </p>
                        <pre className="mt-2 max-h-40 overflow-auto rounded-xl border border-white/10 bg-[#0b1020]/50 p-3 font-mono text-[11px] leading-relaxed text-white/80">
                          {JSON.stringify(result.signals, null, 2)}
                        </pre>
                      </div>
                      <div>
                        <p className="font-semibold uppercase tracking-[0.3em] text-[#FAAB33]">
                          Step 2 Parameters
                        </p>
                        <pre className="mt-2 max-h-40 overflow-auto rounded-xl border border-white/10 bg-[#0b1020]/50 p-3 font-mono text-[11px] leading-relaxed text-white/80">
                          {JSON.stringify(result.params, null, 2)}
                        </pre>
                      </div>
                    </div>
                  ) : (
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
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* palette strip (optional) */}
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
