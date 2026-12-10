"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { Loader2, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { ensureGoogleIdentity, onGoogleError } from "@/lib/google-identity";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

type Props = { next?: string; label?: string };

function ErrorText({ message }: { message: string }) {
  return (
    <p role="alert" className="mt-3 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-santa-dark">
      {message}
    </p>
  );
}

/** Fallback only (used when NEXT_PUBLIC_GOOGLE_CLIENT_ID is missing). Google's page shows the Supabase address. */
function RedirectButton({ next, label }: Required<Props>) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setPending(true);
    setError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
      });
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
    <div className="flex flex-col items-center">
      <Button variant="gold" onClick={signIn} disabled={pending}>
        {pending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <LogIn aria-hidden className="h-4 w-4" />}
        {label}
      </Button>
      {error && <ErrorText message={error} />}
    </div>
  );
}

/** Google's own button: sign-in happens on your site, with no Supabase address anywhere. */
function GoogleButton({ clientId }: { clientId: string }) {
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
        holder.current.innerHTML = ""; // never stack two buttons
        api.renderButton(holder.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "pill",
          text: "continue_with",
          logo_alignment: "left",
          width: 240,
        });
      })
      .catch(() => {
        if (!cancelled) setError("Sign-in isn't available right now.");
      });
    return () => {
      cancelled = true;
    };
  }, [scriptReady, clientId]);

  return (
    <div className="flex flex-col items-center">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
      />
      <div ref={holder} className="min-h-[44px]" />
      {error && <ErrorText message={error} />}
    </div>
  );
}

export function SignInButton({ next = "/account", label = "Continue with Google" }: Props) {
  if (GOOGLE_CLIENT_ID) return <GoogleButton clientId={GOOGLE_CLIENT_ID} />;
  return <RedirectButton next={next} label={label} />;
}