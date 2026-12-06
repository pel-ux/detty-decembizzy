"use client";

import { useState } from "react";
import { Loader2, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function SignInButton({
  next = "/account",
  label = "Continue with Google",
}: {
  next?: string;
  label?: string;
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
      <Button onClick={signIn} disabled={pending}>
        {pending ? <Loader2 aria-hidden className="h-5 w-5 animate-spin" /> : <LogIn aria-hidden className="h-5 w-5" />}
        {label}
      </Button>
      {error && (
        <p role="alert" className="mt-2 text-sm font-semibold text-santa-dark">
          {error}
        </p>
      )}
    </div>
  );
}