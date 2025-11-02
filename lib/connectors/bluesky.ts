import { BskyAgent } from "@atproto/api";

export async function postToBluesky(params: { identifier: string; password: string; text: string; imageUrl?: string }) {
  const agent = new BskyAgent({ service: "https://bsky.social" });
  await agent.login({ identifier: params.identifier, password: params.password });

  if (!params.imageUrl) {
    await agent.post({ text: params.text });
    return { ok: true } as const;
  }

  // Bluesky requires image bytes for embeds; fetch and upload
  const imgRes = await fetch(params.imageUrl);
  const buf = Buffer.from(await imgRes.arrayBuffer());
  const upload = await agent.uploadBlob(buf, { encoding: "image/jpeg" });
  await agent.post({
    text: params.text,
    embed: {
      $type: "app.bsky.embed.images",
      images: [
        {
          alt: "",
          image: upload.data.blob,
        },
      ],
    },
  });
  return { ok: true } as const;
}
