import { searchSpotifyTrack, searchMultipleTracks } from "@/lib/spotify/searchTracks";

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

describe("Spotify search helpers", () => {
  const fetchMock = jest.fn();
  const originalSetTimeout = global.setTimeout;

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = fetchMock as unknown as typeof fetch;
    jest.spyOn(global, "setTimeout").mockImplementation(((cb: (...args: any[]) => void) => {
      cb();
      return 0 as unknown as NodeJS.Timeout;
    }) as typeof setTimeout);
  });

  afterEach(() => {
    (global.setTimeout as jest.Mock).mockRestore();
  });

  afterAll(() => {
    global.setTimeout = originalSetTimeout;
  });

  it("searchSpotifyTrack returns first track when Spotify responds with results", async () => {
    const track = {
      id: "1",
      name: "Test Track",
      uri: "spotify:track:1",
      artists: [{ id: "a", name: "Artist" }],
      album: { id: "alb", name: "Album", images: [] },
      external_urls: { spotify: "url" },
      duration_ms: 1000,
      popularity: 50,
    };

    fetchMock.mockResolvedValueOnce(
      mockFetchResponse({
        tracks: { items: [track] },
      }),
    );

    const result = await searchSpotifyTrack("Test Track", "Artist", "token");
    expect(result).toEqual(track);

    const [url] = fetchMock.mock.calls[0];
    expect(decodeURIComponent(url)).toContain("track:Test Track artist:Artist");
  });

  it("searchSpotifyTrack returns null when Spotify returns a non-OK response", async () => {
    fetchMock.mockResolvedValueOnce(
      mockFetchResponse(
        {},
        {
          ok: false,
          status: 429,
        },
      ),
    );

    const result = await searchSpotifyTrack("Test", "Artist", "token");
    expect(result).toBeNull();
  });

  it("searchMultipleTracks searches sequentially and skips missing tracks", async () => {
    const track = {
      id: "1",
      name: "One",
      uri: "spotify:track:1",
      artists: [{ id: "artist-1", name: "Artist 1" }],
      album: { id: "album-1", name: "Album 1", images: [] },
      external_urls: { spotify: "url-1" },
      duration_ms: 1000,
      popularity: 50,
    };

    fetchMock
      .mockResolvedValueOnce(mockFetchResponse({ tracks: { items: [track] } }))
      .mockResolvedValueOnce(mockFetchResponse({ tracks: { items: [] } }, { status: 200 }))
      .mockResolvedValueOnce(mockFetchResponse({ tracks: { items: [track] } }));

    const result = await searchMultipleTracks(
      [
        { track_name: "One", artist_name: "Artist 1" },
        { track_name: "Two", artist_name: "Artist 2" },
        { track_name: "One", artist_name: "Artist 1" },
      ],
      "token",
    );

    expect(result).toHaveLength(2);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("searchSpotifyTrack returns null when fetch throws", async () => {
    fetchMock.mockRejectedValueOnce(new Error("network down"));

    const result = await searchSpotifyTrack("Err", "Artist", "token");
    expect(result).toBeNull();
  });
});
