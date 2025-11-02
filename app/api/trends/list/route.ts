import { NextResponse } from "next/server";
import { readDb } from "@/lib/storage";

export async function GET() {
  const db = await readDb();
  return NextResponse.json({ ok: true, trends: db.trends });
}
