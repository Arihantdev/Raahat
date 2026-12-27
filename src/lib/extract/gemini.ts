import { GEMINI_RESPONSE_SCHEMA, type UploadFile } from "./schema";
import { SYSTEM_PROMPT, USER_PROMPT } from "./prompt";
import { geminiJson, AiConfigError, AiCallError } from "@/lib/ai/gemini-json";

export { AiConfigError, AiCallError };

/** A model caller returns the raw parsed JSON. Swappable so tests need no network. */
export type ModelCaller = (files: UploadFile[]) => Promise<unknown>;

export const callGemini: ModelCaller = (files) =>
  geminiJson({
    system: SYSTEM_PROMPT,
    parts: [{ text: USER_PROMPT }, ...files.map((f) => ({ inline_data: { mime_type: f.mime, data: f.data } }))],
    schema: GEMINI_RESPONSE_SCHEMA,
  });
