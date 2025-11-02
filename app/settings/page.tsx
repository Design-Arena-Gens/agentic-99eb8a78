"use client";
import Nav from "@/components/Nav";
import { useEffect, useState } from "react";

export default function SettingsPage() {
  const [settings, setSettings] = useState<any>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const r = await fetch("/api/settings");
      const j = await r.json();
      setSettings(j?.settings || {});
    })();
  }, []);

  function set(path: string, value: string) {
    setSettings((prev: any) => {
      const next = { ...prev };
      const parts = path.split(".");
      let o: any = next;
      for (let i = 0; i < parts.length - 1; i++) {
        o[parts[i]] = o[parts[i]] || {};
        o = o[parts[i]];
      }
      o[parts[parts.length - 1]] = value;
      return next;
    });
  }

  async function save() {
    setSaving(true);
    try {
      await fetch("/api/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ settings }) });
      alert("Saved");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <Nav />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border rounded p-4">
          <h2 className="font-semibold mb-3">Bluesky</h2>
          <div className="space-y-2">
            <input placeholder="Identifier (email or handle)" value={settings?.bluesky?.identifier || ""} onChange={(e) => set("bluesky.identifier", e.target.value)} className="w-full border rounded px-2 py-1" />
            <input placeholder="Password" type="password" value={settings?.bluesky?.password || ""} onChange={(e) => set("bluesky.password", e.target.value)} className="w-full border rounded px-2 py-1" />
          </div>
        </div>
        <div className="bg-white border rounded p-4">
          <h2 className="font-semibold mb-3">Mastodon</h2>
          <div className="space-y-2">
            <input placeholder="Instance URL (https://your.instance)" value={settings?.mastodon?.instanceUrl || ""} onChange={(e) => set("mastodon.instanceUrl", e.target.value)} className="w-full border rounded px-2 py-1" />
            <input placeholder="Access Token" value={settings?.mastodon?.accessToken || ""} onChange={(e) => set("mastodon.accessToken", e.target.value)} className="w-full border rounded px-2 py-1" />
          </div>
        </div>
        <div className="bg-white border rounded p-4">
          <h2 className="font-semibold mb-3">Other Platforms</h2>
          <p className="text-sm text-gray-600">Facebook, Instagram, X, YouTube, Pinterest, Threads are placeholders here. Posting requires tokens and app setup. This app will skip posting if not configured.</p>
        </div>
      </div>
      <div className="mt-4">
        <button onClick={save} disabled={saving} className="px-3 py-2 rounded bg-black text-white disabled:opacity-50">{saving ? "Saving..." : "Save Settings"}</button>
      </div>
    </main>
  );
}
