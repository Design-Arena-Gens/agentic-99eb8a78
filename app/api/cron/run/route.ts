import { NextResponse } from "next/server";
import { withDb, log } from "@/lib/storage";
import { postToPlatform } from "@/lib/connectors";

export const dynamic = "force-dynamic";

export async function GET() {
  const now = Date.now();
  let processed = 0;
  let posted = 0;
  let failed = 0;
  let skipped = 0;

  await withDb(async (db) => {
    for (const item of db.scheduled) {
      if (item.status !== "scheduled") continue;
      if (new Date(item.scheduledFor).getTime() > now) continue;

      const content = db.contents.find((c) => c.id === item.contentId);
      if (!content) {
        item.status = "failed";
        item.lastError = "Content not found";
        failed++;
        continue;
      }

      const settings = (db.settings as any)?.[item.platform] || {};
      try {
        const res = await postToPlatform({ platform: item.platform, text: content.text, imageUrl: content.imageUrl, settings });
        if ((res as any).ok) {
          item.status = "posted";
          item.postedAt = new Date().toISOString();
          posted++;
        } else {
          item.status = "skipped";
          item.lastError = (res as any).reason || "Skipped";
          skipped++;
        }
      } catch (e: any) {
        item.status = "failed";
        item.lastError = String(e?.message || e);
        failed++;
      }
      processed++;
    }
  });

  await log("info", "Cron run", { processed, posted, failed, skipped });
  return NextResponse.json({ ok: true, processed, posted, failed, skipped });
}
