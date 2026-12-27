import { GEMINI_RESPONSE_SCHEMA, type UploadFile } from "./schema";
import { SYSTEM_PROMPT, USER_PROMPT } from "./prompt";

export class AiConfigError extends Error {}
export class AiCallError extends Error {}

/** A model caller returns the raw parsed JSON. Swappable so tests need no network. */
export type ModelCaller = (files: UploadFile[]) => Promise<unknown>;

export const callGemini: ModelCaller = async (files) => {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new AiConfigError("GEMINI_API_KEY is not set");
  // Google retires models for new users without much notice, so keep a fallback.
  const models = [process.env.GEMINI_MODEL || "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"].filter(
    (m, i, all) => all.indexOf(m) === i,
  );

  const body = {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [
      {
        role: "user",
        parts: [
          { text: USER_PROMPT },
          ...files.map((f) => ({ inline_data: { mime_type: f.mime, data: f.data } })),
        ],
      },
    ],
    generationConfig: {
      temperature: 0,
      responseMimeType: "application/json",
      responseSchema: GEMINI_RESPONSE_SCHEMA,
    },
  };

  let res: Response | null = null;
  let lastStatus = 0;
  for (const model of models) {
    try {
      res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(40_000),
        },
      );
    } catch {
      lastStatus = 0; // timeout or network error: try the next model
      res = null;
      continue;
    }
    if (res.ok) break;
    lastStatus = res.status;
    res = null;
    // Only fall through to the next model for "gone", "busy" or "server" errors.
    if (![404, 429, 500, 502, 503, 504].includes(lastStatus)) break;
  }
  if (!res) throw new AiCallError(`Gemini failed (status ${lastStatus})`);

  const json = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  if (!text) throw new AiCallError("Empty model response");
  try {
    return JSON.parse(text);
  } catch {
    throw new AiCallError("Model did not return valid JSON");
  }
};
