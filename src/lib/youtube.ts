export type Video = {
  id: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
};

type CacheEntry = {
  expiresAt: number;
  results: Video[];
};

const searchCache = new Map<string, CacheEntry>();

export async function searchVideos(
  query: string,
  maxResults = 12,
): Promise<Video[]> {
  const cleanQuery = query.trim();
  if (!cleanQuery) {
    return [];
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey || apiKey === "REPLACE_ME") {
    throw new Error("Missing YOUTUBE_API_KEY");
  }

  const normalizedQuery = cleanQuery.toLowerCase();
  const cacheKey = `${normalizedQuery}::${maxResults}`;
  const now = Date.now();
  const cached = searchCache.get(cacheKey);

  if (cached && cached.expiresAt > now) {
    return cached.results;
  }

  const url = new URL("https://www.googleapis.com/youtube/v3/search");
  url.searchParams.set("part", "snippet");
  url.searchParams.set("type", "video");
  url.searchParams.set("videoCategoryId", "10");
  url.searchParams.set("maxResults", String(Math.min(maxResults, 12)));
  url.searchParams.set("q", cleanQuery);
  url.searchParams.set("key", apiKey);

  const response = await fetch(url.toString(), { next: { revalidate: 3600 } });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`YouTube API error: ${response.status} ${errorText}`);
  }

  const data = (await response.json()) as {
    items?: Array<{
      id?: { videoId?: string };
      snippet?: {
        title?: string;
        channelTitle?: string;
        thumbnails?: Record<string, { url?: string }>;
      };
    }>;
  };

  const videos = (data.items ?? [])
    .filter(
      (item) =>
        Boolean(item?.id?.videoId) &&
        Boolean(item?.snippet?.title) &&
        Boolean(item?.snippet?.channelTitle),
    )
    .map((item) => {
      const thumb =
        item.snippet?.thumbnails?.high?.url ??
        item.snippet?.thumbnails?.medium?.url ??
        item.snippet?.thumbnails?.default?.url ??
        "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=800&q=80";

      return {
        id: item.id?.videoId ?? "",
        title: item.snippet?.title ?? "Untitled",
        channelTitle: item.snippet?.channelTitle ?? "Unknown artist",
        thumbnail: thumb,
      };
    })
    .slice(0, maxResults);

  searchCache.set(cacheKey, {
    expiresAt: Date.now() + 1000 * 60 * 60,
    results: videos,
  });

  return videos;
}
