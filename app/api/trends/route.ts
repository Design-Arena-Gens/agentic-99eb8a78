import { NextRequest, NextResponse } from "next/server";
import { aggregateTrends } from "@/lib/trends";
import { withDb, log } from "@/lib/storage";
import { TrendItem } from "@/lib/types";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const region = searchParams.get("region") || undefined;
  const lang = searchParams.get("lang") || undefined;
  const category = searchParams.get("category") || undefined;

  const items = await aggregateTrends({ region, lang, category });

  await withDb((db) => {
    const existingTitles = new Set(db.trends.map((t) => t.title.toLowerCase()));
    const fresh: TrendItem[] = [];
    for (const t of items) {
      if (!existingTitles.has(t.title.toLowerCase())) {
        fresh.push({ ...t, approved: false });
      }
    }
    db.trends = [...fresh, ...db.trends].slice(0, 200);
  });

  await log("info", "Fetched trends", { count: items.length, region, lang });
  return NextResponse.json({ ok: true, items });
}

export async function POST(req: NextRequest) {
  // Approve or toggle a trend
  const body = await req.json().catch(() => ({}));
  const { id, approved } = body || {};
  if (!id) return NextResponse.json({ ok: false, error: "Missing id" }, { status: 400 });
  await withDb((db) => {
    const t = db.trends.find((x) => x.id === id);
    if (t) t.approved = Boolean(approved);
  });
  return NextResponse.json({ ok: true });
}
