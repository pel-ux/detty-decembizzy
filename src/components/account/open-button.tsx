"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

type Props = {
  kind: "surprise" | "wishlist" | "group";
  publicId: string;
  label?: string;
  variant?: "primary" | "gold" | "ghost";
};

export function OpenButton({ kind, publicId, label = "Open", variant = "primary" }: Props) {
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
      <Button
        variant={variant}
        className={`px-5 py-2 text-sm ${variant === "ghost" ? "border-2 border-pine/30" : ""}`}
        onClick={open}
        disabled={pending}
      >
        {pending ? "Opening..." : label}
      </Button>
      {error && <p className="mt-1 text-xs font-semibold text-santa-dark">{error}</p>}
    </div>
  );
}