import { NextResponse } from "next/server";
import { z } from "zod";
import { toFacts } from "@/lib/facts";
import { templateExplanation } from "@/lib/content";
import { aiExplain } from "@/lib/ai/writer";
import { allow } from "@/lib/ratelimit";
import { clientIp } from "@/lib/http";

export const maxDuration = 60;

const Body = z.object({
  lang: z.enum(["en", "hi"]),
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
  const { lang } = parsed.data;

  // The fixed template is always available, so a limit, a missing key or a model failure never blocks the user.
  const fallback = () => json({ ...templateExplanation(facts, lang), source: "template" });
  if (!allow("explain:" + clientIp(req), 40)) return fallback();

  try {
    const ai = await aiExplain(facts, lang);
    return ai ? json({ ...ai, source: "ai" }) : fallback();
  } catch (e) {
    console.error("explain failed:", e instanceof Error ? e.message : "unknown");
    return fallback();
  }
}
