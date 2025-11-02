"use client";
import Nav from "@/components/Nav";
import { useEffect, useState } from "react";

interface Trend {
  id: string;
  title: string;
  source: string;
  url?: string;
  popularityScore?: number;
  fetchedAt: string;
  approved?: boolean;
}

export default function TrendsPage() {
  const [trends, setTrends] = useState<Trend[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const r = await fetch("/api/trends/list", { cache: "no-store" });
      const j = await r.json();
      setTrends(j?.trends || []);
    } finally {
      setLoading(false);
    }
  }

  async function fetchLatest() {
    setFetching(true);
    try {
      await fetch("/api/trends");
      await load();
    } finally {
      setFetching(false);
    }
  }

  async function setApproved(id: string, approved: boolean) {
    await fetch("/api/trends", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, approved }) });
    await load();
  }

  useEffect(() => { load(); }, []);

  return (
    <main>
      <Nav />
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Trends</h2>
        <button onClick={fetchLatest} disabled={fetching} className="px-3 py-2 rounded bg-black text-white disabled:opacity-50">{fetching ? "Fetching..." : "Fetch Latest"}</button>
      </div>
      {loading ? (
        <p className="text-sm text-gray-600">Loading?</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {trends.map((t) => (
            <div key={t.id} className="bg-white border rounded p-3">
              <div className="flex justify-between gap-3">
                <div>
                  <a href={t.url} target="_blank" className="font-medium hover:underline">{t.title}</a>
                  <div className="text-xs text-gray-600">{t.source} ? {new Date(t.fetchedAt).toLocaleString()} {t.popularityScore ? `? ${t.popularityScore}` : ""}</div>
                </div>
                <div>
                  <label className="text-xs mr-2">Approved</label>
                  <input type="checkbox" checked={Boolean(t.approved)} onChange={(e) => setApproved(t.id, e.target.checked)} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
