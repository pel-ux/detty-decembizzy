"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    try {
      await createSupabaseBrowserClient().auth.signOut();
    } finally {
      router.refresh();
      setPending(false);
    }
  }

  return (
    <Button variant="ghost" className="border-2 border-pine/30 px-4 py-2 text-sm" onClick={signOut} disabled={pending}>
      Sign out
    </Button>
  );
}