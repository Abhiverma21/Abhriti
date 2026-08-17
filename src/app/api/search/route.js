import { NextRequest, NextResponse } from "next/server";
import { searchVideos } from "@/lib/youtube";

/**
 * @typedef {Object} CacheEntry
 * @property {number} expiresAt
 * @property {any[]} results
 */

/** @type {Map<string, CacheEntry>} */
const responseCache = new Map();

/** @type {Map<string, number[]>} */
const rateLimitMap = new Map();

const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 30; // Max 30 requests per minute per IP

function getRateLimit(ip) {
  const now = Date.now();
  const timestamps = rateLimitMap.get(ip) || [];
  
  // Remove old timestamps outside the window
  const recentTimestamps = timestamps.filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW
  );
  
  if (recentTimestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    return false; // Rate limit exceeded
  }
  
  recentTimestamps.push(now);
  rateLimitMap.set(ip, recentTimestamps);
  return true;
}

export async function GET(request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (!getRateLimit(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 },
    );
  }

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
  }  catch (error) {
  console.error("SEARCH API ERROR:", error);

  const message =
    process.env.YOUTUBE_API_KEY &&
    process.env.YOUTUBE_API_KEY !== "REPLACE_ME"
      ? "Unable to fetch videos right now."
      : "Add your YouTube API key to enable live music results.";

  return NextResponse.json(
    {
      error: message,
      details: error instanceof Error ? error.message : String(error),
    },
    { status: 500 }
  );
}
}
