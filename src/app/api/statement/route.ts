import { NextResponse } from "next/server";
import { z } from "zod";
import { toFacts } from "@/lib/facts";
import { aiStatement } from "@/lib/ai/writer";
import { allow } from "@/lib/ratelimit";
import { clientIp } from "@/lib/http";

export const maxDuration = 60;

const Body = z.object({
  lang: z.enum(["en", "hi"]),
  notes: z.string().trim().min(10).max(1200),
  fields: z.object({
    bank: z.string().max(80),
    last4: z.string().max(4),
    balance: z.string().max(20),
    disputed: z.string().max(20),
    freezeDate: z.string().max(10),
  }),
});

const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "bad_request" }, 400);
  const facts = toFacts(parsed.data.fields);
  if (!facts) return json({ error: "bad_request" }, 400);
  const { lang, notes } = parsed.data;

  // On any problem, hand back the person's own notes unchanged.
  const fallback = () => json({ statement: notes, source: "notes" });
  if (!allow("statement:" + clientIp(req), 30)) return fallback();

  try {
    const s = await aiStatement(notes, facts, lang);
    return s ? json({ statement: s, source: "ai" }) : fallback();
  } catch (e) {
    console.error("statement failed:", e instanceof Error ? e.message : "unknown");
    return fallback();
  }
}
