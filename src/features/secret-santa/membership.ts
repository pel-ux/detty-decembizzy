import "server-only";
import { cookies } from "next/headers";
import { timingSafeEqual } from "node:crypto";
import { hashToken } from "@/lib/ids";
import type { SantaMember } from "./queries";

export const memberCookieName = (publicId: string) => `dd_sm_${publicId}`;

export const cookieOptions = (days: number) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * days,
});

export function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** The member (if any) this browser belongs to, based on its private cookie. */
export async function findMember(
  publicId: string,
  members: SantaMember[],
): Promise<{ member: SantaMember; token: string } | null> {
  const token = (await cookies()).get(memberCookieName(publicId))?.value;
  if (!token) return null;
  const hash = hashToken(token);
  const member = members.find((m) => safeEqual(m.tokenHash, hash));
  return member ? { member, token } : null;
}