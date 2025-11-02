import { NextRequest, NextResponse } from "next/server";
import { withDb, genId, log } from "@/lib/storage";
import { ScheduledPost } from "@/lib/types";

export async function GET() {
  let scheduled: ScheduledPost[] = [];
  await withDb((db) => {
    scheduled = db.scheduled;
  });
  return NextResponse.json({ ok: true, scheduled });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { contentId, platform, scheduledFor } = body || {};
  if (!contentId || !platform || !scheduledFor) return NextResponse.json({ ok: false, error: "Missing fields" }, { status: 400 });

  const post: ScheduledPost = {
    id: genId("sched"),
    contentId,
    platform,
    scheduledFor,
    status: "scheduled",
  };

  await withDb((db) => {
    db.scheduled.unshift(post);
    db.scheduled = db.scheduled.slice(0, 500);
  });
  await log("info", "Scheduled post", { platform, contentId, scheduledFor });
  return NextResponse.json({ ok: true, post });
}
