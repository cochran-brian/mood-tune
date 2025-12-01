import { POST } from "@/app/api/generate-playlist/route";
import { getServerSession } from "next-auth";
import { recommendSongs } from "@/lib/llm/recommendSongs";
import { searchMultipleTracks } from "@/lib/spotify/searchTracks";

jest.mock("next-auth", () => ({
  __esModule: true,
  getServerSession: jest.fn(),
  default: jest.fn(() => ({})),
}));

jest.mock("@/lib/llm/recommendSongs", () => ({
  recommendSongs: jest.fn(),
}));

jest.mock("@/lib/spotify/searchTracks", () => ({
  searchMultipleTracks: jest.fn(),
}));

const mockGetServerSession = getServerSession as jest.MockedFunction<typeof getServerSession>;
const mockRecommendSongs = recommendSongs as jest.MockedFunction<typeof recommendSongs>;
const mockSearchMultipleTracks = searchMultipleTracks as jest.MockedFunction<typeof searchMultipleTracks>;

const createRequest = (body: unknown) =>
  ({
    json: async () => body,
  }) as Request;

describe("/api/generate-playlist POST", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns 401 when the user is not authenticated", async () => {
    mockGetServerSession.mockResolvedValueOnce(null as any);

    const response = await POST(createRequest({ prompt: "hi" }));
    expect(response.status).toBe(401);
  });

  it("returns 400 when prompt is missing", async () => {
    mockGetServerSession.mockResolvedValueOnce({ token: { access_token: "abc" } } as any);

    const response = await POST(createRequest({}));
    expect(response.status).toBe(400);
  });

  it("returns 401 when access token is missing", async () => {
    mockGetServerSession.mockResolvedValueOnce({ token: {} } as any);

    const response = await POST(createRequest({ prompt: "vibe" }));
    expect(response.status).toBe(401);
  });

  it("returns formatted tracks when recommendation and search succeed", async () => {
    mockGetServerSession.mockResolvedValueOnce({ token: { access_token: "abc" } } as any);
    mockRecommendSongs.mockResolvedValueOnce({
      songs: [{ track_name: "Song", artist_name: "Artist" }],
      mood_summary: "summary",
    });
    mockSearchMultipleTracks.mockResolvedValueOnce([
      {
        id: "1",
        name: "Song",
        uri: "spotify:track:1",
        artists: [{ id: "a", name: "Artist" }],
        album: {
          id: "album",
          name: "Album",
          images: [{ url: "cover", height: 10, width: 10 }],
        },
        external_urls: { spotify: "url" },
      },
    ] as any);

    const response = await POST(createRequest({ prompt: "hello" }));
    expect(response.status).toBe(200);

    const body = (await response.json()) as any;
    expect(body.tracks).toHaveLength(1);
    expect(body.tracks[0]).toMatchObject({
      id: "1",
      name: "Song",
      artist: "Artist",
      uri: "spotify:track:1",
      album: "Album",
      albumArt: "cover",
      external_url: "url",
    });
    expect(body.mood_summary).toBe("summary");
    expect(mockSearchMultipleTracks).toHaveBeenCalledWith(
      [{ track_name: "Song", artist_name: "Artist" }],
      "abc",
    );
  });

  it("sends errors from downstream calls", async () => {
    mockGetServerSession.mockResolvedValueOnce({ token: { access_token: "abc" } } as any);
    mockRecommendSongs.mockRejectedValueOnce(new Error("boom"));

    const response = await POST(createRequest({ prompt: "hi" }));
    expect(response.status).toBe(500);

    const body = (await response.json()) as any;
    expect(body.error).toContain("boom");
  });

  it("returns 503 when error indicates missing configuration", async () => {
    mockGetServerSession.mockResolvedValueOnce({ token: { access_token: "abc" } } as any);
    mockRecommendSongs.mockRejectedValueOnce(new Error("service not configured yet"));

    const response = await POST(createRequest({ prompt: "hi" }));
    expect(response.status).toBe(503);
  });

  it("returns 502 when error indicates OpenAI failure", async () => {
    mockGetServerSession.mockResolvedValueOnce({ token: { access_token: "abc" } } as any);
    mockRecommendSongs.mockRejectedValueOnce(new Error("OpenAI request failed unexpectedly"));

    const response = await POST(createRequest({ prompt: "hi" }));
    expect(response.status).toBe(502);
  });
});
