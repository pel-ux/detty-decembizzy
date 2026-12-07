import { NextResponse } from "next/server";
import { getCurrentUser, isAuthConfigured } from "@/lib/supabase/auth-server";

/** Safe check page: true/false only, no secrets. */
export async function GET() {
  const configured = isAuthConfigured();
  const user = configured ? await getCurrentUser() : null;
  return NextResponse.json({ configured, signedIn: Boolean(user) }, { headers: { "Cache-Control": "no-store" } });
}