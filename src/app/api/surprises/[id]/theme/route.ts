import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getSurpriseByPublicId } from "@/features/surprise-creator/queries";
import { isOwner } from "@/features/surprise-creator/ownership";
import { PREMIUM_THEME_IDS } from "@/features/surprise-creator/themes";

const themeSchema = z.object({ theme: z.enum(PREMIUM_THEME_IDS) });

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!rateLimit(`theme:${clientIp(req)}`, 30, 60_000)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const lookup = await getSurpriseByPublicId(id);
  if (lookup.status !== "found") return NextResponse.json({ error: "Surprise not found." }, { status: 404 });
  if (!(await isOwner(id, lookup.manageTokenHash))) {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }
  // The database tier decides, never the browser.
  if (lookup.surprise.tier !== "premium") {
    return NextResponse.json({ error: "Themes are part of Premium." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = themeSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Unknown theme." }, { status: 400 });

  const { error } = await createAdminClient()
    .from("surprises")
    .update({ theme: parsed.data.theme })
    .eq("public_id", id);
  if (error) {
    console.error("theme update failed", error.code);
    return NextResponse.json({ error: "Couldn't change the theme. Try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}