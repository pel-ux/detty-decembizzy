"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2, MessageCircle, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { copyLink, openWhatsApp } from "@/components/surprise/share";
import { firstError } from "@/components/wishlist/first-error";
import { GroupCheckout } from "./group-checkout";

type Props = {
  publicId: string;
  title: string;
  tier: "free" | "pack";
  cap: number;
  names: string[];
  drawn: boolean;
};

export function SantaOrganizerPanel({ publicId, title, tier, cap, names, drawn }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const sharePath = `/secret-santa/${publicId}`;
  const canDraw = names.length >= 3 && !drawn;

  async function draw() {
    const ok = window.confirm(
      `Draw names for ${names.length} people now? Nobody can join after this, and it can't be redone.`,
    );
    if (!ok) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/secret-santa/${publicId}/draw`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) setError(firstError(data));
      else router.refresh();
    } catch {
      setError("Network issue. Try again.");
    }
    setBusy(false);
  }

  async function onCopy() {
    const ok = await copyLink(sharePath);
    setCopied(ok);
    if (ok) setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6">
      {!drawn && (
        <section className="rounded-2xl border-2 border-gold bg-white p-5">
          <h2 className="text-lg font-bold text-pine">Invite people</h2>
          <p className="mt-1 text-sm text-ink/70">Send this link to your group chat. Everyone joins with just a name.</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button onClick={() => openWhatsApp(`Join our Secret Santa: ${title} 🎅🏾`, sharePath)}>
              <MessageCircle aria-hidden className="h-5 w-5" /> Share on WhatsApp
            </Button>
            <Button variant="ghost" className="border-2 border-pine/30" onClick={onCopy}>
              {copied ? <Check aria-hidden className="h-5 w-5" /> : <Copy aria-hidden className="h-5 w-5" />}
              {copied ? "Link copied" : "Copy link"}
            </Button>
          </div>
        </section>
      )}

      <section>
        <h2 className="text-lg font-bold text-pine">
          In the draw <span className="font-normal text-ink/60">({names.length}/{cap})</span>
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {names.map((n) => (
            <li key={n} className="rounded-full bg-pine/10 px-4 py-1.5 text-sm font-semibold text-pine">{n}</li>
          ))}
        </ul>
      </section>

      {error && (
        <p role="alert" className="rounded-xl bg-santa/10 p-3 text-sm font-semibold text-santa-dark">{error}</p>
      )}

      {drawn ? (
        <p className="rounded-2xl bg-pine p-4 text-center font-semibold text-cream">
          The draw is done. Everyone can now open the link to see their match.
        </p>
      ) : (
        <div>
          <Button className="w-full" onClick={draw} disabled={!canDraw || busy}>
            {busy ? <Loader2 aria-hidden className="h-5 w-5 animate-spin" /> : <Shuffle aria-hidden className="h-5 w-5" />}
            Draw names
          </Button>
          {names.length < 3 && (
            <p className="mt-2 text-center text-sm text-ink/60">You need at least 3 people to draw.</p>
          )}
        </div>
      )}

      {tier === "free" && !drawn && <GroupCheckout publicId={publicId} />}
    </div>
  );
}