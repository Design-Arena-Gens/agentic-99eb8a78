import OpenAI from "openai";
import { ToneOption } from "@/lib/types";

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

function buildToneStyle(tone: ToneOption): string {
  switch (tone) {
    case "funny":
      return "Use playful humor, keep it light and witty.";
    case "professional":
      return "Use a concise and authoritative tone, suitable for business audiences.";
    case "informative":
      return "Be clear, factual, and educational.";
    case "casual":
      return "Sound friendly and conversational, like talking to a friend.";
    default:
      return "Be clear and engaging.";
  }
}

export async function generatePostText(params: {
  topic: string;
  platform: string;
  language: string;
  tone: ToneOption;
  hashtags?: string[];
  maxLength?: number;
}): Promise<string> {
  const maxLength = params.maxLength ?? 240;
  const system = `You write short, original social posts. ${buildToneStyle(params.tone)} Always write in ${params.language}. Include 2-5 relevant hashtags. Keep it under ${maxLength} characters.`;
  const user = `Create a post for ${params.platform} about: ${params.topic}.`;

  if (!openai) {
    // Fallback template
    const base = `${params.topic} ? quick take: stay tuned!`;
    const tags = (params.hashtags?.length ? params.hashtags : ["trending", "news", "update"]).map((t) => `#${t}`);
    let text = `${base} ${tags.join(" ")}`;
    return text.slice(0, maxLength);
  }

  const chat = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    temperature: 0.7,
    max_tokens: 200,
  });
  const content = chat.choices?.[0]?.message?.content?.trim() || "";
  return content.slice(0, maxLength);
}

export async function generateImageUrl(params: { topic: string; aspect?: "square" | "landscape" | "portrait" }): Promise<string> {
  const aspect = params.aspect ?? "square";
  if (!openai) {
    const seed = encodeURIComponent(params.topic);
    // picsum fallback with predictable seed
    return `https://picsum.photos/seed/${seed}/${aspect === "square" ? "1024" : aspect === "landscape" ? "1280/720" : "720/1280"}`;
  }

  // Use OpenAI Images if available
  try {
    const size = aspect === "square" ? "1024x1024" : aspect === "landscape" ? "1792x1024" : "1024x1792";
    const prompt = `High-quality social media image about: ${params.topic}. Clean, modern, eye-catching.`;
    const res = await openai.images.generate({
      model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1",
      prompt,
      size,
    });
    const url = res.data?.[0]?.url;
    if (url) return url;
  } catch (e) {
    // ignore
  }
  const seed = encodeURIComponent(params.topic);
  return `https://picsum.photos/seed/${seed}/${aspect === "square" ? "1024" : aspect === "landscape" ? "1280/720" : "720/1280"}`;
}
