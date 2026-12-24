import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { isOwner } from "@/features/surprise-creator/ownership";
import { getWishlistByPublicId } from "@/features/wishlists/queries";
import { wishlistSettingsSchema } from "@/features/wishlists/schemas";

const DAY_MS = 86_400_000;

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!rateLimit(`wl-settings:${clientIp(req)}`, 30, 60_000)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const lookup = await getWishlistByPublicId(id);
  if (lookup.status !== "found") return NextResponse.json({ error: "Wishlist not found." }, { status: 404 });
  if (!(await isOwner(id, lookup.manageTokenHash))) {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = wishlistSettingsSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const changes: { tree_theme?: string; unwrap_at?: string } = {};
  if (parsed.data.theme) changes.tree_theme = parsed.data.theme;

  if (parsed.data.unwrapAt) {
    if (lookup.wishlist.unwrapped) {
      return NextResponse.json({ error: "This list is already unwrapped." }, { status: 409 });
    }
    const target = Date.parse(parsed.data.unwrapAt);
    const now = Date.now();
    if (!(target > now + 60_000) || target > now + 400 * DAY_MS) {
      return NextResponse.json({ error: "Pick a date in the future, within a year." }, { status: 400 });
    }
    const current = lookup.wishlist.unwrapAt ? Date.parse(lookup.wishlist.unwrapAt) : null;
    // Only ever later, so the owner can't peek by pulling the date forward.
    if (current !== null && target < current) {
      return NextResponse.json(
        { error: "You can only move the date later, so the surprise stays a surprise." },
        { status: 409 },
      );
    }
    changes.unwrap_at = new Date(target).toISOString();
  }

  const { error } = await createAdminClient()
    .from("wishlists")
    .update(changes)
    .eq("public_id", id);
  if (error) {
    console.error("wishlist settings failed", error.code);
    return NextResponse.json({ error: "Couldn't save that. Try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}