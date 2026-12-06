"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function OpenButton({ kind, publicId }: { kind: "surprise" | "wishlist" | "group"; publicId: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function open() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/account/open", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, publicId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Couldn't open it.");
        setPending(false);
        return;
      }
      window.location.href = data.path;
    } catch {
      setError("Network issue. Try again.");
      setPending(false);
    }
  }

  return (
    <div className="shrink-0 text-right">
      <Button className="px-5 py-2 text-sm" onClick={open} disabled={pending}>
        {pending ? "Opening..." : "Open"}
      </Button>
      {error && <p className="mt-1 text-xs font-semibold text-santa-dark">{error}</p>}
    </div>
  );
}