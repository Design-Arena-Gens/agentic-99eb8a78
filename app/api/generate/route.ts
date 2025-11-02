import { NextRequest, NextResponse } from "next/server";
import { generatePostText, generateImageUrl } from "@/lib/ai";
import { withDb, genId, log } from "@/lib/storage";
import { GeneratedContent } from "@/lib/types";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { topic, platform, language, tone, includeImage } = body || {};
  if (!topic || !platform) return NextResponse.json({ ok: false, error: "Missing topic or platform" }, { status: 400 });

  const text = await generatePostText({ topic, platform, language: language || "en", tone: tone || "informative" });
  const imageUrl = includeImage ? await generateImageUrl({ topic }) : undefined;

  const content: GeneratedContent = {
    id: genId("content"),
    trendId: body?.trendId || genId("trendRef"),
    platform,
    tone: tone || "informative",
    language: language || "en",
    text,
    imageUrl,
    createdAt: new Date().toISOString(),
  };

  await withDb((db) => {
    db.contents.unshift(content);
    db.contents = db.contents.slice(0, 500);
  });

  await log("info", "Generated content", { platform, hasImage: Boolean(imageUrl) });
  return NextResponse.json({ ok: true, content });
}
