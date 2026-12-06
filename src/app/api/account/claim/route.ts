import { NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getCurrentUser } from "@/lib/supabase/auth-server";
import { isOwner } from "@/features/surprise-creator/ownership";
import { claimItem, getOwnerInfo } from "@/features/account/queries";

const schema = z.object({
  kind: z.enum(["surprise", "wishlist", "group"]),
  publicId: z.string().regex(/^[A-Za-z0-9_-]{12}$/),
});

export async function POST(req: Request) {
  if (!rateLimit(`claim:${clientIp(req)}`, 30, 60_000)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const { kind, publicId } = parsed.data;

  const info = await getOwnerInfo(kind, publicId);
  if (!info) return NextResponse.json({ error: "Not found." }, { status: 404 });

  // Must be the browser that created it. Signing in alone doesn't grant ownership.
  if (!(await isOwner(publicId, info.manageTokenHash))) {
    return NextResponse.json({ error: "Open this from the phone where you created it." }, { status: 403 });
  }
  if (info.ownerUserId === user.id) return NextResponse.json({ ok: true });
  if (info.ownerUserId !== null) {
    return NextResponse.json({ error: "This belongs to another account." }, { status: 409 });
  }

  const saved = await claimItem(kind, publicId, user.id);
  if (!saved) return NextResponse.json({ error: "This belongs to another account." }, { status: 409 });
  return NextResponse.json({ ok: true });
}