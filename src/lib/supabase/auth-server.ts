import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export type CurrentUser = { id: string; email: string | null; name: string | null };

export function isAuthConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

/** Cookie-based client that acts as the signed-in user. Not the service-role client. */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Called from a Server Component: the proxy refreshes sessions, so this is safe to ignore.
          }
        },
      },
    },
  );
}

/** The signed-in user, verified with Supabase, or null. Never throws if auth isn't configured. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!isAuthConfigured()) return null;
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    const meta = data.user.user_metadata as { full_name?: string } | undefined;
    return { id: data.user.id, email: data.user.email ?? null, name: meta?.full_name ?? null };
  } catch {
    return null;
  }
}