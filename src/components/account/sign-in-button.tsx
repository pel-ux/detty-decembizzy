"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { Loader2, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { ensureGoogleIdentity, onGoogleError } from "@/lib/google-identity";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

type Props = { next?: string; label?: string; compact?: boolean };

function ErrorText({ message, compact }: { message: string; compact: boolean }) {
  return (
    <p
      role="alert"
      className={
        compact
          ? "absolute right-0 top-full z-10 mt-2 w-56 rounded-xl bg-white p-3 text-xs font-semibold text-santa-dark shadow-lg"
          : "mt-2 text-sm font-semibold text-santa-dark"
      }
    >
      {message}
    </p>
  );
}

/** The older redirect flow. Works everywhere, but Google's page shows the Supabase address. */
async function startRedirectSignIn(next: string) {
  const supabase = createSupabaseBrowserClient();
  return supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });
}

function RedirectButton({ next, label, compact }: Required<Props>) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setPending(true);
    setError(null);
    try {
      const { error: signInError } = await startRedirectSignIn(next);
      if (signInError) {
        setError("Sign-in isn't available right now. Please try again later.");
        setPending(false);
      }
    } catch {
      setError("Sign-in isn't set up yet.");
      setPending(false);
    }
  }

  return (
    <div className="relative">
      <Button onClick={signIn} disabled={pending} className={compact ? "px-4 py-2 text-sm" : undefined}>
        {pending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <LogIn aria-hidden className="h-4 w-4" />}
        {label}
      </Button>
      {error && <ErrorText message={error} compact={compact} />}
    </div>
  );
}

/** Google's own button: no Supabase address in the popup. */
function GoogleButton({ clientId, next, compact }: { clientId: string; next: string; compact: boolean }) {
  const holder = useRef<HTMLDivElement>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => onGoogleError(setError), []);

  useEffect(() => {
    if (!scriptReady) return;
    let cancelled = false;
    ensureGoogleIdentity(clientId)
      .then((api) => {
        if (cancelled || !holder.current) return;
        holder.current.innerHTML = ""; // never stack two buttons (React strict mode runs this twice in dev)
        api.renderButton(holder.current, {
          type: "standard",
          theme: "outline",
          size: compact ? "medium" : "large",
          shape: "pill",
          text: compact ? "signin" : "signin_with",
          logo_alignment: "left",
        });
      })
      .catch(() => {
        if (!cancelled) setError("Sign-in isn't available right now.");
      });
    return () => {
      cancelled = true;
    };
  }, [scriptReady, clientId, compact]);

  return (
    <div className="relative">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
      />
      <div ref={holder} className="min-h-[32px]" />
      {error && <ErrorText message={error} compact={compact} />}
      {!compact && (
        <button
          type="button"
          onClick={() => void startRedirectSignIn(next)}
          className="mt-3 text-sm text-ink/60 underline"
        >
          Trouble signing in? Try another way
        </button>
      )}
    </div>
  );
}

export function SignInButton({ next = "/account", label = "Continue with Google", compact = false }: Props) {
  if (GOOGLE_CLIENT_ID) return <GoogleButton clientId={GOOGLE_CLIENT_ID} next={next} compact={compact} />;
  return <RedirectButton next={next} label={label} compact={compact} />;
}