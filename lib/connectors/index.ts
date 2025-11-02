import { PlatformKey } from "@/lib/types";
import { postToBluesky } from "@/lib/connectors/bluesky";
import { postToMastodon } from "@/lib/connectors/mastodon";

export interface PostParams {
  platform: PlatformKey;
  text: string;
  imageUrl?: string;
  settings: any;
}

export async function postToPlatform({ platform, text, imageUrl, settings }: PostParams) {
  switch (platform) {
    case "bluesky": {
      if (!settings?.identifier || !settings?.password) return { ok: false, skipped: true, reason: "Missing Bluesky credentials" } as const;
      const res = await postToBluesky({ identifier: settings.identifier, password: settings.password, text, imageUrl });
      return res;
    }
    case "mastodon": {
      if (!settings?.instanceUrl || !settings?.accessToken) return { ok: false, skipped: true, reason: "Missing Mastodon credentials" } as const;
      const res = await postToMastodon({ instanceUrl: settings.instanceUrl, accessToken: settings.accessToken, text, imageUrl });
      return res;
    }
    default:
      return { ok: false, skipped: true, reason: `Connector for ${platform} not configured` } as const;
  }
}
