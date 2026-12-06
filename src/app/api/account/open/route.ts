import { NextResponse } from "next/server";
import { z } from "zod";
import { generateManageToken, hashToken } from "@/lib/ids";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getCurrentUser } from "@/lib/supabase/auth-server";
import { manageCookieName } from "@/features/surprise-creator/ownership";
import { cookieOptions } from "@/features/secret-santa/membership";
import { getOwnerInfo, pathFor, rotateManageToken } from "@/features/account/queries";

const schema = z.object({
  kind: z.enum(["surprise", "wishlist", "group"]),
  publicId: z.string().regex(/^[A-Za-z0-9_-]{12}$/),
});

/**
 * Restores control of something you own on THIS device. It issues a new manage token, so a
 * device that had the old one loses control until it opens the item from My stuff too.
 */
export async function POST(req: Request) {
  if (!rateLimit(`open:${clientIp(req)}`, 20, 60_000)) {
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
  if (!info || info.ownerUserId !== user.id) {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }

  const token = generateManageToken();
  const ok = await rotateManageToken(kind, publicId, user.id, hashToken(token));
  if (!ok) return NextResponse.json({ error: "Couldn't open it. Try again." }, { status: 500 });

  const res = NextResponse.json({ path: pathFor(kind, publicId) });
  res.cookies.set(manageCookieName(publicId), token, cookieOptions(60));
  return res;
}