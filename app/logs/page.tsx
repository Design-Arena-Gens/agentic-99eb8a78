"use client";
import Nav from "@/components/Nav";
import { useEffect, useState } from "react";

type Log = { id: string; level: string; message: string; meta?: any; createdAt: string };

export default function LogsPage() {
  const [logs, setLogs] = useState<Log[]>([]);

  async function load() {
    const r = await fetch("/api/logs", { cache: "no-store" });
    const j = await r.json();
    setLogs(j?.logs || []);
  }

  useEffect(() => { load(); }, []);

  return (
    <main>
      <Nav />
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold">Logs</h2>
        <button onClick={load} className="px-3 py-2 rounded border">Refresh</button>
      </div>
      <div className="space-y-2">
        {logs.map((l) => (
          <div key={l.id} className="bg-white border rounded p-2">
            <div className="text-xs text-gray-600">{new Date(l.createdAt).toLocaleString()} ? {l.level.toUpperCase()}</div>
            <div className="text-sm">{l.message}</div>
            {l.meta && <pre className="mt-1 text-xs text-gray-700 overflow-auto max-h-40 bg-gray-50 p-2 rounded">{JSON.stringify(l.meta, null, 2)}</pre>}
          </div>
        ))}
      </div>
    </main>
  );
}
