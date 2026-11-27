import { NextResponse } from "next/server";
import { hashToken } from "@/lib/ids";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getGroupByPublicId } from "@/features/secret-santa/queries";
import { cookieOptions, memberCookieName, safeEqual } from "@/features/secret-santa/membership";

/** Private restore link: sets this browser's member cookie, then sends them to the group page. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!rateLimit(`santa-restore:${clientIp(req)}`, 20, 60_000)) {
    return new NextResponse("Too many requests", { status: 429 });
  }

  const key = new URL(req.url).searchParams.get("k") ?? "";
  const lookup = await getGroupByPublicId(id);
  if (lookup.status !== "found" || key === "") return NextResponse.redirect(new URL("/", req.url));

  const hash = hashToken(key);
  const match = lookup.members.find((m) => safeEqual(m.tokenHash, hash));

  const res = NextResponse.redirect(new URL(`/secret-santa/${id}`, req.url));
  if (match) res.cookies.set(memberCookieName(id), key, cookieOptions(60));
  return res;
}