import { GET } from "@/app/api/top-tracks/route";
import { getServerSession } from "next-auth";

jest.mock("next-auth", () => ({
  __esModule: true,
  getServerSession: jest.fn(),
  default: jest.fn(() => ({})),
}));

const mockGetServerSession = getServerSession as jest.MockedFunction<typeof getServerSession>;

type FetchResponse = {
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
};

const mockFetchResponse = (data: unknown, init?: Partial<FetchResponse>): FetchResponse =>
  ({
    ok: init?.ok ?? true,
    status: init?.status ?? 200,
    json: async () => data,
  }) as FetchResponse;

describe("/api/top-tracks GET", () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetServerSession.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it("returns 401 when session is missing", async () => {
    mockGetServerSession.mockResolvedValueOnce(null as any);

    const response = await GET();
    expect(response.status).toBe(401);
  });

  it("returns 401 when access token is missing", async () => {
    mockGetServerSession.mockResolvedValueOnce({ token: {} } as any);

    const response = await GET();
    expect(response.status).toBe(401);
  });

  it("returns formatted track data and aggregates artist genres", async () => {
    mockGetServerSession.mockResolvedValueOnce({ token: { access_token: "abc" } } as any);

    const topTrack = {
      name: "Track Name",
      artists: [{ id: "artist-1", name: "Artist One" }],
      album: {
        name: "Album",
        release_date: "2020-01-01",
      },
      id: "track-1",
      uri: "spotify:track:track-1",
      popularity: 42,
      duration_ms: 200000,
      explicit: false,
      preview_url: null,
      external_urls: { spotify: "track-url" },
    };

    fetchMock
      // First batch of top tracks
      .mockResolvedValueOnce(
        mockFetchResponse({
          items: [topTrack],
        }),
      )
      // Second batch of top tracks
      .mockResolvedValueOnce(
        mockFetchResponse({
          items: [],
        }),
      )
      // Artist genres lookup
      .mockResolvedValueOnce(
        mockFetchResponse({
          artists: [{ id: "artist-1", genres: ["pop", "dance"], name: "Artist One" }],
        }),
      );

    const response = await GET();
    expect(response.status).toBe(200);

    const body = (await response.json()) as any;
    expect(body.tracks).toHaveLength(1);
    expect(body.tracks[0]).toMatchObject({
      name: "Track Name",
      artist: "Artist One",
      genres: ["pop", "dance"],
      rank: 1,
      external_url: "track-url",
    });
  });

  it("falls back to empty genres when Spotify omits them", async () => {
    mockGetServerSession.mockResolvedValueOnce({ token: { access_token: "abc" } } as any);

    const topTrack = {
      name: "Track Name",
      artists: [{ id: "artist-1", name: "Artist One" }],
      album: { name: "Album", release_date: "2020-01-01" },
      id: "track-1",
      uri: "uri",
      popularity: 10,
      duration_ms: 1000,
      explicit: false,
      preview_url: null,
      external_urls: { spotify: "url" },
    };

    fetchMock
      .mockResolvedValueOnce(mockFetchResponse({ items: [topTrack] }))
      .mockResolvedValueOnce(mockFetchResponse({ items: [] }))
      .mockResolvedValueOnce(
        mockFetchResponse({
          artists: [{ id: "artist-1", genres: [], name: "Artist One" }],
        }),
      );

    const response = await GET();
    expect(response.status).toBe(200);

    const body = (await response.json()) as any;
    expect(body.tracks[0].genres).toEqual([]);
  });

  it("returns an error when Spotify top-tracks call fails", async () => {
    mockGetServerSession.mockResolvedValueOnce({ token: { access_token: "abc" } } as any);

    fetchMock.mockResolvedValueOnce(
      mockFetchResponse(
        { message: "boom" },
        {
          ok: false,
          status: 502,
        },
      ),
    );

    const response = await GET();
    expect(response.status).toBe(502);
    const body = (await response.json()) as any;
    expect(body.error).toBe("Failed to fetch top tracks");
  });

  it("returns 500 when a network error occurs", async () => {
    mockGetServerSession.mockResolvedValueOnce({ token: { access_token: "abc" } } as any);
    fetchMock.mockRejectedValueOnce(new Error("network down"));

    const response = await GET();
    expect(response.status).toBe(500);
    const body = (await response.json()) as any;
    expect(body.error).toBe("Internal server error");
  });
});
