"use client";

import { useState } from "react";
import { Loader2, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function SignInButton({
  next = "/account",
  label = "Continue with Google",
  compact = false,
}: {
  next?: string;
  label?: string;
  compact?: boolean;
}) {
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
    <div>
      <Button onClick={signIn} disabled={pending} className={compact ? "px-4 py-2 text-sm" : undefined}>
        {pending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <LogIn aria-hidden className="h-4 w-4" />}
        {label}
      </Button>
      {error && (
        <p
          role="alert"
          className={
            compact
              ? "absolute right-4 top-full mt-2 w-56 rounded-xl bg-white p-3 text-xs font-semibold text-santa-dark shadow-lg"
              : "mt-2 text-sm font-semibold text-santa-dark"
          }
        >
          {error}
        </p>
      )}
    </div>
  );
}