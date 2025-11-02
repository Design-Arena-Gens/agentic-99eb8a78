"use client";
import Nav from "@/components/Nav";
import { useEffect, useState } from "react";

const platforms = ["bluesky", "mastodon", "facebook", "instagram", "x", "youtube", "pinterest", "threads"] as const;
const tones = ["funny", "professional", "informative", "casual"] as const;

type Platform = typeof platforms[number];

type Trend = { id: string; title: string };

type Content = { id: string; text: string; imageUrl?: string };

export default function GeneratorPage() {
  const [trends, setTrends] = useState<Trend[]>([]);
  const [selectedTrendId, setSelectedTrendId] = useState<string>("");
  const [customTopic, setCustomTopic] = useState("");
  const [platform, setPlatform] = useState<Platform>("bluesky");
  const [tone, setTone] = useState<typeof tones[number]>("informative");
  const [language, setLanguage] = useState("en");
  const [includeImage, setIncludeImage] = useState(true);

  const [generating, setGenerating] = useState(false);
  const [content, setContent] = useState<Content | null>(null);

  useEffect(() => {
    (async () => {
      const r = await fetch("/api/trends/list", { cache: "no-store" });
      const j = await r.json();
      const approved = (j?.trends || []).filter((t: any) => t.approved);
      setTrends(approved);
      if (approved[0]) setSelectedTrendId(approved[0].id);
    })();
  }, []);

  async function generate() {
    setGenerating(true);
    try {
      const topic = customTopic || trends.find((t) => t.id === selectedTrendId)?.title || "";
      const r = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic, platform, tone, language, includeImage, trendId: selectedTrendId }) });
      const j = await r.json();
      setContent(j?.content || null);
    } finally {
      setGenerating(false);
    }
  }

  async function postNow() {
    if (!content) return;
    await fetch("/api/post", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contentId: content.id, platform }) });
    alert("Posted (or skipped if not configured). Check Logs.");
  }

  return (
    <main>
      <Nav />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border rounded p-4">
          <h2 className="font-semibold mb-3">Generate Content</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium">Approved Trend</label>
              <select value={selectedTrendId} onChange={(e) => setSelectedTrendId(e.target.value)} className="mt-1 w-full border rounded px-2 py-1">
                <option value="">-- Select an approved trend --</option>
                {trends.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium">Or Custom Topic</label>
              <input value={customTopic} onChange={(e) => setCustomTopic(e.target.value)} placeholder="e.g., AI in social media" className="mt-1 w-full border rounded px-2 py-1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium">Platform</label>
                <select value={platform} onChange={(e) => setPlatform(e.target.value as Platform)} className="mt-1 w-full border rounded px-2 py-1">
                  {platforms.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium">Tone</label>
                <select value={tone} onChange={(e) => setTone(e.target.value as any)} className="mt-1 w-full border rounded px-2 py-1">
                  {tones.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium">Language</label>
                <input value={language} onChange={(e) => setLanguage(e.target.value)} className="mt-1 w-full border rounded px-2 py-1" />
              </div>
              <div className="flex items-end gap-2">
                <input id="img" type="checkbox" checked={includeImage} onChange={(e) => setIncludeImage(e.target.checked)} />
                <label htmlFor="img" className="text-sm">Include image</label>
              </div>
            </div>
            <button onClick={generate} disabled={generating} className="px-3 py-2 rounded bg-black text-white disabled:opacity-50">{generating ? "Generating..." : "Generate"}</button>
          </div>
        </div>
        <div className="bg-white border rounded p-4">
          <h2 className="font-semibold mb-3">Preview</h2>
          {content ? (
            <div>
              <p className="whitespace-pre-wrap text-sm">{content.text}</p>
              {content.imageUrl && <img src={content.imageUrl} alt="generated" className="mt-3 rounded border" />}
              <div className="mt-3">
                <button onClick={postNow} className="px-3 py-2 rounded bg-black text-white">Post Now</button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-600">No content yet.</p>
          )}
        </div>
      </div>
    </main>
  );
}
