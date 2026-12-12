import { NextResponse } from "next/server";
import { getCurrentUser, isAuthConfigured } from "@/lib/supabase/auth-server";

/** Safe check page: true/false and the site address only. No secrets. */
export async function GET(req: Request) {
  const configured = isAuthConfigured();
  const user = configured ? await getCurrentUser() : null;
  return NextResponse.json(
    {
      configured,
      googleButton: Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID),
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? null,
      visitingFrom: new URL(req.url).origin,
      signedIn: Boolean(user),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}