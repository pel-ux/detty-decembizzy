import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { isOwner } from "@/features/surprise-creator/ownership";
import { getGroupByPublicId } from "@/features/secret-santa/queries";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!rateLimit(`santa-draw:${clientIp(req)}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const lookup = await getGroupByPublicId(id);
  if (lookup.status !== "found") return NextResponse.json({ error: "Group not found." }, { status: 404 });
  if (!(await isOwner(id, lookup.manageTokenHash))) {
    return NextResponse.json({ error: "Only the organizer can draw." }, { status: 403 });
  }

  const { error } = await createAdminClient().rpc("draw_secret_santa", { p_group: lookup.group.internalId });
  if (error) {
    if (error.message.includes("need_three_members")) {
      return NextResponse.json({ error: "You need at least 3 people to draw." }, { status: 400 });
    }
    if (error.message.includes("group_closed")) {
      return NextResponse.json({ error: "The draw has already happened." }, { status: 409 });
    }
    console.error("draw failed", error.code);
    return NextResponse.json({ error: "Couldn't run the draw. Nothing was changed. Try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}