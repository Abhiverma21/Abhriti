import { NextRequest, NextResponse } from "next/server";
import { searchVideos, type Video } from "@/lib/youtube";

type CacheEntry = {
  expiresAt: number;
  results: Video[];
};

const responseCache = new Map<string, CacheEntry>();

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").trim();
  const count = Number(searchParams.get("count") ?? "12");
  const safeCount = Number.isFinite(count) ? Math.min(Math.max(count, 1), 12) : 12;

  if (!query) {
    return NextResponse.json(
      { error: "Please provide a search query." },
      { status: 400 },
    );
  }

  const cacheKey = `${query.toLowerCase()}::${safeCount}`;
  const now = Date.now();
  const cached = responseCache.get(cacheKey);

  if (cached && cached.expiresAt > now) {
    return NextResponse.json(cached.results);
  }

  try {
    const videos = await searchVideos(query, safeCount);
    responseCache.set(cacheKey, {
      expiresAt: now + 1000 * 60 * 60,
      results: videos,
    });

    return NextResponse.json(videos);
  } catch {
    const message =
      process.env.YOUTUBE_API_KEY && process.env.YOUTUBE_API_KEY !== "REPLACE_ME"
        ? "Unable to fetch videos right now."
        : "Add your YouTube API key in .env.local to enable live music results.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
