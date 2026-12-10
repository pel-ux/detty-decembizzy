"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LogIn } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

const CONFIGURED = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);

type AuthState = { status: "loading" } | { status: "out" } | { status: "in"; initial: string };

function toState(session: Session | null): AuthState {
  if (!session) return { status: "out" };
  const meta = session.user.user_metadata as { full_name?: string } | undefined;
  const source = meta?.full_name ?? session.user.email ?? "?";
  return { status: "in", initial: source.charAt(0).toUpperCase() };
}

/** Header sign-in. Display only: the server still checks the real session for anything that matters. */
export function AuthNav({ compact = false }: { compact?: boolean }) {
  const [state, setState] = useState<AuthState>({ status: "loading" });

  useEffect(() => {
    if (!CONFIGURED) return;
    const supabase = createSupabaseBrowserClient();
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (active) setState(toState(data.session));
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setState(toState(session)));

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  if (!CONFIGURED) return null;
  if (state.status === "loading") return <span aria-hidden="true" className="inline-block h-9 w-20" />;

  if (state.status === "out") {
    return (
      <Link
        href="/account"
        className="inline-flex items-center gap-1.5 rounded-full border-2 border-pine/30 px-4 py-1.5 text-sm font-bold text-pine transition-colors hover:border-pine hover:bg-pine hover:text-cream"
      >
        <LogIn aria-hidden className="h-4 w-4" /> Sign in
      </Link>
    );
  }

  return (
    <Link
      href="/account"
      aria-label="My stuff"
      className={`inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-pine to-pine-dark p-1 text-sm font-semibold text-cream ring-2 ring-gold/70 transition hover:brightness-110 ${
        compact ? "" : "pr-4"
      }`}
    >
      <span className="grid h-7 w-7 place-items-center rounded-full bg-gold font-bold text-ink">{state.initial}</span>
      {!compact && <span>My stuff</span>}
    </Link>
  );
}