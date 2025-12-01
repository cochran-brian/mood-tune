import { recommendSongs } from "@/lib/llm/recommendSongs";

type ChatCompletion = {
  choices?: Array<{ message?: { content?: string | null } }>;
};

const mockResponse = (data: ChatCompletion, init?: Partial<Response>): Response => {
  const base = {
    ok: init?.ok ?? true,
    status: init?.status ?? 200,
    json: async () => data,
    text: async () => JSON.stringify(data),
  };

  return { ...base, ...init } as Response;
};

describe("recommendSongs", () => {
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

  it("throws when input is empty", async () => {
    await expect(recommendSongs("   ")).rejects.toThrow("Mood input is required");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns recommendations from OpenAI", async () => {
    const mockResult = {
      songs: [
        { track_name: "Song A", artist_name: "Artist A" },
        { track_name: "Song B", artist_name: "Artist B" },
      ],
      mood_summary: "Test summary",
    };

    fetchMock.mockResolvedValueOnce(
      mockResponse({
        choices: [{ message: { content: JSON.stringify(mockResult) } }],
      }),
    );

    const result = await recommendSongs("happy vibes");

    expect(result).toEqual(mockResult);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [, requestInit] = fetchMock.mock.calls[0];
    expect(requestInit.headers.Authorization).toBe("Bearer test-key");
  });

  it("includes data in user message when top tracks are provided", async () => {
    const mockResult = {
      songs: [{ track_name: "Only Song", artist_name: "Only Artist" }],
      mood_summary: "Personalized summary",
    };

    fetchMock.mockResolvedValueOnce(
      mockResponse({
        choices: [{ message: { content: JSON.stringify(mockResult) } }],
      }),
    );

    const topTracks = [
      {
        name: "Track One",
        artist: "Artist One",
        genres: ["pop", "dance"],
      },
      {
        name: "Track Two",
        artist: "Artist Two",
        genres: ["pop"],
      },
    ];

    await recommendSongs("party mix", { topTracks });

    const [, requestInit] = fetchMock.mock.calls[0];
    const payload = JSON.parse(requestInit.body as string);
    const userMessage = payload.messages.at(-1).content as string;

    expect(userMessage).toContain("Favorite genres: pop, dance");
    expect(userMessage).toContain("Top artists: Artist One, Artist Two");
    expect(userMessage).toContain("Track One by Artist One");
  });

  it("throws when OpenAI returns an error response", async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse(
        { choices: [] },
        {
          ok: false,
          status: 500,
          text: async () => "server error",
        },
      ),
    );

    await expect(recommendSongs("bad gateway")).rejects.toThrow(
      "OpenAI request failed with status 500: server error",
    );
  });
});
