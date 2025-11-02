"use client";
import Nav from "@/components/Nav";
import { useState } from "react";
import Link from "next/link";

export default function Home() {
  const [fetching, setFetching] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  async function fetchTrends() {
    setFetching(true);
    try {
      const r = await fetch("/api/trends");
      const j = await r.json();
      setCount(j?.items?.length ?? 0);
    } finally {
      setFetching(false);
    }
  }
  return (
    <main>
      <Nav />
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border rounded p-4">
          <h2 className="font-semibold mb-2">Quick Start</h2>
          <button onClick={fetchTrends} disabled={fetching} className="px-3 py-2 rounded bg-black text-white disabled:opacity-50">
            {fetching ? "Fetching..." : "Fetch Latest Trends"}
          </button>
          {count !== null && <p className="text-sm text-gray-600 mt-2">Fetched {count} items</p>}
          <div className="mt-3 text-sm">
            Continue to <Link href="/trends" className="underline">Trends</Link>
          </div>
        </div>
        <div className="bg-white border rounded p-4">
          <h2 className="font-semibold mb-2">Generator</h2>
          <p className="text-sm text-gray-600">Create AI captions and images.</p>
          <Link href="/generator" className="mt-2 inline-block px-3 py-2 rounded border">Open Generator</Link>
        </div>
        <div className="bg-white border rounded p-4">
          <h2 className="font-semibold mb-2">Scheduler</h2>
          <p className="text-sm text-gray-600">Schedule and automate posting.</p>
          <Link href="/scheduler" className="mt-2 inline-block px-3 py-2 rounded border">Open Scheduler</Link>
        </div>
      </section>
    </main>
  );
}
