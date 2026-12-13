import { z } from "zod";

const GEMINI_MODEL = "gemini-3.5-flash-lite";
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

export interface GeminiResult<T> {
  data: T;
  source: "gemini" | "fallback";
  notice?: string;
}

function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    const match = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (match && match[1]) {
      return match[1].trim();
    }
  }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

async function requestGeminiRaw(prompt: string, apiKey: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.25,
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      throw new Error(`Gemini API HTTP ${response.status}: ${errText.slice(0, 200)}`);
    }

    const payload = await response.json();
    const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof text !== "string" || !text.trim()) {
      throw new Error("Gemini returned an empty response.");
    }
    return text;
  } finally {
    clearTimeout(timeout);
  }
}

function parseAndValidate<T>(rawText: string, schema: z.ZodType<T>): T {
  const jsonText = extractJsonText(rawText);
  const parsed = JSON.parse(jsonText);
  return schema.parse(parsed);
}

/**
 * Calls Gemini 2.5 Flash server-side, parses strict JSON validated by Zod,
 * retries once on malformed JSON/schema mismatch, and falls back gracefully
 * if GEMINI_API_KEY is missing or the API fails.
 */
export async function generateStructuredJson<T>(options: {
  prompt: string;
  schema: z.ZodType<T>;
  fallback: T;
  schemaHint: string;
}): Promise<GeminiResult<T>> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return {
      data: options.fallback,
      source: "fallback",
      notice:
        "GEMINI_API_KEY is not set in .env.local — showing smart fallback data so the demo works seamlessly.",
    };
  }

  let lastError: unknown = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const promptToSend =
        attempt === 0
          ? options.prompt
          : `${options.prompt}\n\nIMPORTANT RETRY: Your previous output was malformed or missed required fields. Return ONLY valid raw JSON matching this exact shape:\n${options.schemaHint}\nPrevious error: ${lastError instanceof Error ? lastError.message : "Invalid JSON"}`;

      const rawText = await requestGeminiRaw(promptToSend, apiKey);
      const validated = parseAndValidate(rawText, options.schema);
      return {
        data: validated,
        source: "gemini",
      };
    } catch (err) {
      lastError = err;
    }
  }

  console.warn("Gemini structured JSON failed after retry, using fallback:", lastError);
  return {
    data: options.fallback,
    source: "fallback",
    notice:
      "Live Gemini call could not be completed right now — loaded verified fallback data instead.",
  };
}
