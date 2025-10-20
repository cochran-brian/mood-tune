import LoginButton from "@components/LoginButton"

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

              <div className="relative flex flex-wrap items-center gap-4">
                {/* Floating CTA */}
                <motion.button
                  className="rounded-full bg-[#FAAB33] px-6 py-3 text-sm font-semibold text-[#0b1020]
                             shadow-xl shadow-[#FAAB33]/20 transition hover:bg-[#F99244]"
                  animate={{ x: [0, 4, 0, -4, 0], y: [0, -3, 0, 2, 0], rotate: [0, 0.6, 0, -0.6, 0] }}
                  transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut" }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Generate a playlist
                </motion.button>

                <button className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold transition hover:border-[#FAAB33]">
                  View sample mix
                </button>
                <p className="text-xs uppercase text-white/65">
                  Plain text prompts – Spotify magic
                </p>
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
                    &quot;Low-key R&amp;B tracks for a rainy Sunday afternoon.&quot;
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
