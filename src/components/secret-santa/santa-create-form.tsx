"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { firstError } from "@/components/wishlist/first-error";

const inputClass =
  "mt-1 w-full rounded-xl border-2 border-pine/20 bg-white px-4 py-3 text-base focus:border-pine focus:outline-none";

export function SantaCreateForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const text = (key: string) => String(fd.get(key) ?? "");

    const budgetText = text("budget").trim();
    const budgetNaira = budgetText === "" ? undefined : Number(budgetText);
    if (budgetNaira !== undefined && !Number.isInteger(budgetNaira)) {
      setError("Budget must be a whole number of naira.");
      return;
    }

    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/secret-santa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: text("title"),
          organizerName: text("organizerName"),
          budgetNaira,
          note: text("note"),
          hint: text("hint"),
          wishlist: text("wishlist"),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(firstError(data));
        setPending(false);
        return;
      }
      router.push(`/secret-santa/${data.publicId}`);
    } catch {
      setError("Network issue. Check your connection and try again.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <div>
        <label htmlFor="title" className="font-semibold text-pine">Name of your Secret Santa</label>
        <input id="title" name="title" required maxLength={60} placeholder="e.g. Office Secret Santa 2026" autoComplete="off" className={inputClass} />
      </div>
      <div>
        <label htmlFor="organizerName" className="font-semibold text-pine">Your name (you&apos;re in the draw too)</label>
        <input id="organizerName" name="organizerName" required maxLength={40} autoComplete="given-name" className={inputClass} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="budget" className="font-semibold text-pine">Budget in naira <span className="font-normal text-ink/60">(optional)</span></label>
          <input id="budget" name="budget" type="number" inputMode="numeric" min={0} className={inputClass} />
        </div>
        <div>
          <label htmlFor="note" className="font-semibold text-pine">Note <span className="font-normal text-ink/60">(optional)</span></label>
          <input id="note" name="note" maxLength={140} placeholder="Gift swap on 22 Dec, office" className={inputClass} />
        </div>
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
        {pending ? "Creating..." : "Create my Secret Santa"}
      </Button>
    </form>
  );
}