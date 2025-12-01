import { buildStep2UserMessage, makeStep1UserMessage } from "@/lib/llm/prompts";

describe("prompts utilities", () => {
  it("returns the raw mood input when no personalization data exists", () => {
    const message = makeStep1UserMessage("chill afternoon");
    expect(message).toBe("chill afternoon");
  });

  it("embeds personalization details when top tracks are provided", () => {
    const message = makeStep1UserMessage("party time", [
      {
        name: "Song A",
        artist: "Artist A",
        genres: ["pop", "dance"],
      },
      {
        name: "Song B",
        artist: "Artist B",
        genres: ["pop"],
      },
    ]);

    expect(message).toContain("User's favorite genres: pop, dance");
    expect(message).toContain("User's top artists: Artist A, Artist B");
    expect(message).toContain("Song A");
  });

  it("builds the step 2 user message with signals and allowlist", () => {
    const step1Signals = {
      keywords: ["happy"],
      context: "test",
      genres: ["pop"],
      targets: {
        valence: 0.8,
        energy: 0.7,
        danceability: 0.6,
        acousticness: 0.2,
        tempo_bpm: 110,
      },
      confidence: 0.9,
      notes: "fun",
    };

    const message = buildStep2UserMessage(step1Signals, ["pop", "dance"]);
    expect(message).toContain('"keywords":');
    expect(message).toContain('["pop","dance"]');
  });
});

