const playlistPreview = [
  "1. Best Part (feat. H.E.R.)",
  "2. PRIDE.",
  "3. Open Arms (feat. Travis Scott)",
];

const SAMPLE_PROMPT = "Low-key R&B tracks for a rainy Sunday afternoon.";

async function logSamplePlaylist() {
  if (process.env.NODE_ENV === "production") {
    return;
  }

  if (!process.env.OPENAI_API_KEY) {
    console.warn(
      "OPENAI_API_KEY is not configured; skipping sample playlist logging.",
    );
    return;
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "You are a helpful assistant that turns a short mood description into a concise numbered playlist of 5 songs including artist names. Respond with only the numbered list.",
          },
          {
            role: "user",
            content: SAMPLE_PROMPT,
          },
        ],
        temperature: 0.7,
        max_tokens: 300,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        "Failed to fetch sample playlist from OpenAI:",
        response.status,
        errorText,
      );
      return;
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content?.trim();

    if (content) {
      console.log("Sample playlist for prompt:", SAMPLE_PROMPT);
      console.log(content);
    } else {
      console.log("OpenAI returned no content for the sample playlist prompt.");
    }
  } catch (error) {
    console.error("Error while requesting sample playlist from OpenAI:", error);
  }
}

export default async function Home() {
  await logSamplePlaylist();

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
            <button className="rounded-md border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-emerald-400">
              Log in
            </button>
            <button className="rounded-md bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950 shadow-md transition hover:bg-emerald-300">
              Sign up
            </button>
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
              <div className="flex flex-wrap items-center gap-4">
                <button className="rounded-full bg-emerald-400 px-6 py-3 text-sm font-semibold text-slate-950 shadow-xl shadow-emerald-500/20 transition hover:bg-emerald-300">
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
                    &quot;Low-key R&amp;B tracks for a rainy Sunday afternoon.&quot;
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
                      <p className="text-xs text-slate-400">
                        Preview playlist generated by mood heuristic
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-200">
                      Demo
                    </span>
                  </div>
                  <ol className="mt-4 space-y-3 text-sm text-slate-200">
                    {playlistPreview.map((track) => (
                      <li
                        key={track}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/70 px-4 py-3"
                      >
                        <span>{track}</span>
                        <span className="text-xs font-semibold text-emerald-300">
                          Selecting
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
