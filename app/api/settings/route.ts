import { NextRequest, NextResponse } from "next/server";
import { readDb, withDb } from "@/lib/storage";

export async function GET() {
  const db = await readDb();
  const merged = {
    ...db.settings,
    bluesky: {
      identifier: db.settings?.bluesky?.identifier ?? process.env.BLUESKY_IDENTIFIER ?? "",
      password: db.settings?.bluesky?.password ?? process.env.BLUESKY_PASSWORD ?? "",
    },
    mastodon: {
      instanceUrl: db.settings?.mastodon?.instanceUrl ?? process.env.MASTODON_INSTANCE_URL ?? "",
      accessToken: db.settings?.mastodon?.accessToken ?? process.env.MASTODON_ACCESS_TOKEN ?? "",
    },
  } as any;
  return NextResponse.json({ ok: true, settings: merged, config: db.config });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  await withDb((db) => {
    if (body?.settings && typeof body.settings === "object") {
      db.settings = { ...db.settings, ...body.settings } as any;
    }
    if (body?.config && typeof body.config === "object") {
      db.config = { ...db.config, ...body.config } as any;
    }
  });
  return NextResponse.json({ ok: true });
}
