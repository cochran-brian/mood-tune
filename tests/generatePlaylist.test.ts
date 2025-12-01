import { generatePlaylistParameters } from "src/lib/llm/generatePlaylist";

type ChatCompletion = {
  choices?: Array<{ message?: { content?: string | null } }>;
};

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

const mockResponse = (data: ChatCompletion, init?: Partial<Response>): Response => {
  const base = {
    ok: init?.ok ?? true,
    status: init?.status ?? 200,
    json: async () => data,
    text: async () => JSON.stringify(data),
  };

  return { ...base, ...init } as Response;
};

describe("generatePlaylistParameters", () => {
  const originalEnv = process.env;
  const fetchMock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv, OPENAI_API_KEY: "test-key" };
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("throws when mood input is missing", async () => {
    await expect(generatePlaylistParameters("   ")).rejects.toThrow("Mood input is required");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends two OpenAI chat requests and returns parsed data", async () => {
    const signals = {
      keywords: ["happy", "bright"],
      context: "casual listening",
      genres: ["pop", "lofi"],
      targets: {
        valence: 0.9,
        energy: 0.6,
        danceability: 0.7,
        acousticness: 0.2,
        tempo_bpm: 110,
      },
      confidence: 0.8,
      notes: "optimistic",
    };

    const params = {
      limit: 30,
      seed_genres: ["pop", "lofi"],
      target_valence: 0.9,
      target_energy: 0.6,
      target_danceability: 0.7,
      target_acousticness: 0.2,
      min_tempo: 100,
      max_tempo: 120,
    };

    fetchMock
      .mockResolvedValueOnce(
        mockResponse({
          choices: [{ message: { content: JSON.stringify(signals) } }],
        }),
      )
      .mockResolvedValueOnce(
        mockResponse({
          choices: [{ message: { content: JSON.stringify(params) } }],
        }),
      );

    const result = await generatePlaylistParameters("  sunny vibes  ");

    expect(result).toEqual({ signals, params });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const [firstUrl, firstOptions] = fetchMock.mock.calls[0];
    expect(firstUrl).toBe(OPENAI_URL);
    expect(firstOptions).toMatchObject({
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer test-key",
      },
    });

    const firstPayload = JSON.parse(firstOptions.body);
    expect(firstPayload.messages.at(-1).content).toBe("sunny vibes");
  });

  it("respects a custom genre allowlist when provided", async () => {
    const signals = {
      keywords: ["calm"],
      context: "focus",
      genres: ["ambient"],
      targets: {
        valence: 0.5,
        energy: 0.3,
        danceability: 0.4,
        acousticness: 0.7,
        tempo_bpm: 80,
      },
      confidence: 0.7,
      notes: "focus",
    };

    const params = {
      limit: 20,
      seed_genres: ["custom-genre"],
      target_valence: 0.5,
      target_energy: 0.3,
      target_danceability: 0.4,
      target_acousticness: 0.7,
      min_tempo: 70,
      max_tempo: 90,
    };

    fetchMock
      .mockResolvedValueOnce(
        mockResponse({
          choices: [{ message: { content: JSON.stringify(signals) } }],
        }),
      )
      .mockResolvedValueOnce(
        mockResponse({
          choices: [{ message: { content: JSON.stringify(params) } }],
        }),
      );

    await generatePlaylistParameters("deep work", { allowlist: ["custom-genre"] });

    const [, secondOptions] = fetchMock.mock.calls[1];
    const secondPayload = JSON.parse(secondOptions.body);
    expect(secondPayload.messages[1].content).toContain('"custom-genre"');
  });

  it("throws when OpenAI responds with an error", async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse(
        { choices: [] },
        {
          ok: false,
          status: 500,
          text: async () => "boom",
        },
      ),
    );

    await expect(generatePlaylistParameters("fail case")).rejects.toThrow(
      "OpenAI request failed with status 500: boom",
    );
  });

  it("throws when OPENAI_API_KEY is missing", async () => {
    process.env = { ...originalEnv };
    delete process.env.OPENAI_API_KEY;

    await expect(generatePlaylistParameters("missing env")).rejects.toThrow(
      "OPENAI_API_KEY is not configured",
    );
  });

  it("throws when OpenAI returns no content for step 1", async () => {
    process.env = { ...originalEnv, OPENAI_API_KEY: "test-key" };
    fetchMock.mockResolvedValueOnce(
      mockResponse({
        choices: [{ message: { content: null } }],
      }),
    );

    await expect(generatePlaylistParameters("blank content")).rejects.toThrow(
      "OpenAI returned no content for step 1",
    );
  });

  it("throws when step 2 returns invalid JSON", async () => {
    const signals = {
      keywords: ["calm"],
      context: "focus",
      genres: ["ambient"],
      targets: {
        valence: 0.5,
        energy: 0.3,
        danceability: 0.4,
        acousticness: 0.7,
        tempo_bpm: 80,
      },
      confidence: 0.7,
      notes: "focus",
    };

    fetchMock
      .mockResolvedValueOnce(
        mockResponse({
          choices: [{ message: { content: JSON.stringify(signals) } }],
        }),
      )
      .mockResolvedValueOnce(
        mockResponse({
          choices: [{ message: { content: "{invalid-json" } }],
        }),
      );

    await expect(generatePlaylistParameters("bad json")).rejects.toThrow(
      /Failed to parse JSON for step 2/i,
    );
  });
});
