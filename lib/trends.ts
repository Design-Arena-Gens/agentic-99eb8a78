import googleTrends from "google-trends-api";
import { TrendItem, TrendSource } from "@/lib/types";
import { genId } from "@/lib/storage";

async function fetchRedditHot(limit: number = 15): Promise<TrendItem[]> {
  const res = await fetch(`https://www.reddit.com/r/all/hot.json?limit=${limit}`, {
    headers: { "User-Agent": "agentic-social/1.0" },
    cache: "no-store",
  });
  const json = await res.json();
  const items = (json?.data?.children ?? []).map((c: any) => c.data);
  return items.map((p: any) => ({
    id: genId("trend"),
    source: "reddit" as TrendSource,
    title: p.title,
    url: `https://reddit.com${p.permalink}`,
    popularityScore: p.ups ?? 0,
    fetchedAt: new Date().toISOString(),
    language: "en",
    region: "global",
    category: p.subreddit,
  }));
}

async function fetchGoogleTrends(region: string = "US", lang: string = "en-US"): Promise<TrendItem[]> {
  try {
    const results = await googleTrends.dailyTrends({ geo: region, hl: lang });
    const parsed = JSON.parse(results);
    const days = parsed?.default?.trendingSearchesDays ?? [];
    const entries = days.flatMap((d: any) => d.trendingSearches ?? []);
    return entries.map((e: any) => ({
      id: genId("trend"),
      source: "google_trends" as TrendSource,
      title: e.title?.query ?? "",
      url: e?.articles?.[0]?.url ?? e?.image?.newsUrl,
      popularityScore: e?.traffic ? Number(String(e.traffic).replace(/[^\d]/g, "")) : undefined,
      fetchedAt: new Date().toISOString(),
      language: lang,
      region,
      category: e?.title?.exploreLink,
    }));
  } catch {
    return [];
  }
}

async function fetchYouTubeTrending(region: string = "US"): Promise<TrendItem[]> {
  try {
    const res = await fetch(`https://piped.video/trending?region=${encodeURIComponent(region)}`, { cache: "no-store" });
    const json = await res.json();
    return (json ?? []).slice(0, 20).map((v: any) => ({
      id: genId("trend"),
      source: "youtube_trending" as TrendSource,
      title: v.title,
      url: `https://youtube.com/watch?v=${v.url?.split("v=")?.[1] ?? v.url}`,
      popularityScore: v.views ?? 0,
      fetchedAt: new Date().toISOString(),
      language: "en",
      region,
      category: v.uploaderName,
    }));
  } catch {
    return [];
  }
}

export async function aggregateTrends(options: { region?: string; lang?: string; category?: string }) {
  const region = options.region ?? "US";
  const lang = options.lang ?? "en-US";

  const [g, r, y] = await Promise.all([
    fetchGoogleTrends(region, lang),
    fetchRedditHot(15),
    fetchYouTubeTrending(region),
  ]);

  const byTitle = new Map<string, TrendItem>();
  // de-duplicate by title
  for (const list of [g, r, y]) {
    for (const t of list) {
      const key = t.title.trim().toLowerCase();
      if (!key) continue;
      if (!byTitle.has(key)) byTitle.set(key, t);
    }
  }

  return Array.from(byTitle.values());
}
