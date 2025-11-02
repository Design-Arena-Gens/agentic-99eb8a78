"use client";
import Nav from "@/components/Nav";
import { useEffect, useState } from "react";

const platforms = ["bluesky", "mastodon", "facebook", "instagram", "x", "youtube", "pinterest", "threads"] as const;

type Content = { id: string; text: string };

type Scheduled = { id: string; platform: string; contentId: string; scheduledFor: string; status: string };

export default function SchedulerPage() {
  const [contents, setContents] = useState<Content[]>([]);
  const [scheduled, setScheduled] = useState<Scheduled[]>([]);

  const [contentId, setContentId] = useState("");
  const [platform, setPlatform] = useState<string>("bluesky");
  const [when, setWhen] = useState<string>("");

  async function load() {
    const [c, s] = await Promise.all([
      fetch("/api/_contents").then((r) => r.json()).catch(() => ({ contents: [] })),
      fetch("/api/schedule").then((r) => r.json()).catch(() => ({ scheduled: [] })),
    ]);
    setContents(c?.contents || []);
    setScheduled(s?.scheduled || []);
    if (c?.contents?.[0]) setContentId(c.contents[0].id);
  }

  useEffect(() => {
    load();
  }, []);

  async function create() {
    if (!when) {
      alert("Pick a date/time");
      return;
    }
    await fetch("/api/schedule", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contentId, platform, scheduledFor: when }) });
    await load();
  }

  async function runCron() {
    await fetch("/api/cron/run");
    await load();
    alert("Cron executed. Check statuses and Logs.");
  }

  return (
    <main>
      <Nav />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border rounded p-4">
          <h2 className="font-semibold mb-3">Schedule a Post</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium">Content</label>
              <select value={contentId} onChange={(e) => setContentId(e.target.value)} className="mt-1 w-full border rounded px-2 py-1">
                {contents.map((c) => <option key={c.id} value={c.id}>{c.text.slice(0, 60)}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium">Platform</label>
                <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="mt-1 w-full border rounded px-2 py-1">
                  {platforms.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium">When</label>
                <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} className="mt-1 w-full border rounded px-2 py-1" />
              </div>
            </div>
            <button onClick={create} className="px-3 py-2 rounded bg-black text-white">Schedule</button>
          </div>
        </div>
        <div className="bg-white border rounded p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Scheduled</h2>
            <button onClick={runCron} className="px-3 py-2 rounded border">Run Cron Now</button>
          </div>
          <div className="space-y-2">
            {scheduled.map((s) => (
              <div key={s.id} className="border rounded p-2">
                <div className="text-sm">{s.platform} ? {new Date(s.scheduledFor).toLocaleString()} ? <span className="uppercase text-xs">{s.status}</span></div>
                <div className="text-xs text-gray-600">{s.contentId}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
