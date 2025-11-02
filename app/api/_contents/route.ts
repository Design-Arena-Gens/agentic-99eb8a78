import { NextResponse } from "next/server";
import { readDb } from "@/lib/storage";

export async function GET() {
  const db = await readDb();
  const contents = db.contents.map((c) => ({ id: c.id, text: c.text, imageUrl: c.imageUrl }));
  return NextResponse.json({ ok: true, contents });
}
