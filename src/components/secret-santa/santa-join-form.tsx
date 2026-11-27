"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { firstError } from "@/components/wishlist/first-error";

const inputClass =
  "mt-1 w-full rounded-xl border-2 border-pine/20 bg-white px-4 py-3 text-base focus:border-pine focus:outline-none";

export function SantaJoinForm({ publicId }: { publicId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const text = (key: string) => String(fd.get(key) ?? "");
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/secret-santa/${publicId}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: text("name"), hint: text("hint"), wishlist: text("wishlist") }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(firstError(data));
      } else {
        router.refresh();
      }
    } catch {
      setError("Network issue. Check your connection and try again.");
    }
    setPending(false);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-2xl bg-cream-deep p-5" noValidate>
      <h2 className="text-lg font-bold text-pine">Join the draw</h2>
      <div>
        <label htmlFor="name" className="font-semibold text-pine">Your name</label>
        <input id="name" name="name" required maxLength={40} autoComplete="given-name" className={inputClass} />
      </div>
      <div>
        <label htmlFor="hint" className="font-semibold text-pine">A hint for your Santa <span className="font-normal text-ink/60">(optional)</span></label>
        <input id="hint" name="hint" maxLength={120} placeholder="e.g. I love books, no perfume" className={inputClass} />
      </div>
      <div>
        <label htmlFor="wishlist" className="font-semibold text-pine">Your secret wishlist link <span className="font-normal text-ink/60">(optional)</span></label>
        <input id="wishlist" name="wishlist" maxLength={300} placeholder="Paste a link from the Secret Wishlist" className={inputClass} />
      </div>
      {error && (
        <p role="alert" className="rounded-xl bg-santa/10 p-3 text-sm font-semibold text-santa-dark">{error}</p>
      )}
      <Button type="submit" disabled={pending} className="w-full">
        {pending && <Loader2 aria-hidden className="h-5 w-5 animate-spin" />}
        {pending ? "Joining..." : "Join"}
      </Button>
    </form>
  );
}