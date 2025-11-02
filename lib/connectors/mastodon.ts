import Mastodon from "mastodon";

export async function postToMastodon(params: { instanceUrl: string; accessToken: string; text: string; imageUrl?: string }) {
  const M = new Mastodon({
    access_token: params.accessToken,
    timeout_ms: 60_000,
    api_url: `${params.instanceUrl.replace(/\/$/, "")}/api/v1/`,
  });

  let mediaId: string | undefined;
  if (params.imageUrl) {
    const imgRes = await fetch(params.imageUrl);
    const buf = Buffer.from(await imgRes.arrayBuffer());
    const media = await M.post("media", { file: buf as any });
    mediaId = (media?.data as any)?.id;
  }

  await M.post("statuses", {
    status: params.text,
    media_ids: mediaId ? [mediaId] : undefined,
  } as any);

  return { ok: true } as const;
}
