import { NextRequest, NextResponse } from "next/server";
import { withDb, log } from "@/lib/storage";
import { postToPlatform } from "@/lib/connectors";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { contentId, platform } = body || {};
  if (!contentId || !platform) return NextResponse.json({ ok: false, error: "Missing contentId or platform" }, { status: 400 });

  let text = "";
  let imageUrl: string | undefined;
  let settings: any = {};

  await withDb((db) => {
    const c = db.contents.find((x) => x.id === contentId);
    if (!c) throw new Error("Content not found");
    text = c.text;
    imageUrl = c.imageUrl;
    // Select platform-specific settings
    settings = (db.settings as any)?.[platform] || {};
  });

  try {
    const res = await postToPlatform({ platform, text, imageUrl, settings });
    if ((res as any).ok) {
      await log("info", "Posted content", { platform, contentId });
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ ok: false, skipped: true, reason: (res as any).reason || "Not posted" });
  } catch (e: any) {
    await log("error", "Failed to post", { platform, contentId, error: String(e?.message || e) });
    return NextResponse.json({ ok: false, error: "Failed to post" }, { status: 500 });
  }
}
