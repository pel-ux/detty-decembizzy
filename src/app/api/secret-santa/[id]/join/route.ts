import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { SANTA_LIMITS } from "@/features/payments/pricing";
import { getGroupByPublicId } from "@/features/secret-santa/queries";
import { joinSchema, extractWishlistId } from "@/features/secret-santa/schemas";
import { cookieOptions, findMember, memberCookieName } from "@/features/secret-santa/membership";
import { joinGroup } from "@/features/secret-santa/join";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!rateLimit(`santa-join:${clientIp(req)}`, 10, 60_000)) {
    return NextResponse.json({ error: "Too many requests. Wait a minute." }, { status: 429 });
  }

  const lookup = await getGroupByPublicId(id);
  if (lookup.status !== "found") return NextResponse.json({ error: "Group not found." }, { status: 404 });
  if (lookup.group.state !== "open") {
    return NextResponse.json({ error: "The draw has already happened." }, { status: 409 });
  }
  if (await findMember(id, lookup.members)) {
    return NextResponse.json({ error: "You've already joined this draw." }, { status: 409 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = joinSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  let wishlistId: string | undefined;
  if (parsed.data.wishlist) {
    const wid = extractWishlistId(parsed.data.wishlist);
    if (!wid) return NextResponse.json({ error: "That doesn't look like a wishlist link." }, { status: 400 });
    wishlistId = wid;
  }

  const result = await joinGroup({
    groupId: lookup.group.internalId,
    cap: SANTA_LIMITS[lookup.group.tier],
    name: parsed.data.name,
    hint: parsed.data.hint,
    wishlistId,
  });
  if (!result.ok) return NextResponse.json({ error: result.message }, { status: result.status });

  const res = NextResponse.json({ ok: true }, { status: 201 });
  res.cookies.set(memberCookieName(id), result.token, cookieOptions(60));
  return res;
}