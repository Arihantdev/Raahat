import { NextResponse } from "next/server";
import {
  ALLOWED_MIME,
  MAX_FILES,
  MAX_FILE_BYTES,
  MAX_TOTAL_BYTES,
  type UploadFile,
} from "@/lib/extract/schema";
import { extractFields, AiConfigError } from "@/lib/extract";
import { allow } from "@/lib/ratelimit";

export const maxDuration = 60;

const err = (code: string, status: number) => NextResponse.json({ error: code }, { status });

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!allow(ip)) return err("rate_limited", 429);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return err("bad_request", 400);
  }

  const files = (body as { files?: unknown })?.files;
  if (!Array.isArray(files) || files.length === 0 || files.length > MAX_FILES) {
    return err("bad_request", 400);
  }

  const clean: UploadFile[] = [];
  let total = 0;
  for (const f of files) {
    const mime = (f as UploadFile)?.mime;
    const data = (f as UploadFile)?.data;
    if (typeof mime !== "string" || typeof data !== "string") return err("bad_request", 400);
    if (!(ALLOWED_MIME as readonly string[]).includes(mime)) return err("bad_type", 415);
    if (!/^[A-Za-z0-9+/=]+$/.test(data)) return err("bad_request", 400);
    const bytes = Math.floor((data.length * 3) / 4);
    total += bytes;
    if (bytes > MAX_FILE_BYTES || total > MAX_TOTAL_BYTES) return err("too_large", 413);
    clean.push({ mime, data });
  }

  try {
    const result = await extractFields(clean);
    return NextResponse.json(result, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    if (e instanceof AiConfigError) return err("not_configured", 503);
    // Log the reason only (no document content) so it shows in the hosting logs.
    console.error("extract failed:", e instanceof Error ? e.message : "unknown");
    return err("read_failed", 502);
  }
}
