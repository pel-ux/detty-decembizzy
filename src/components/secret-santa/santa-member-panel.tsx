"use client";

import { useState } from "react";
import { Check, Copy, Eye, Gift } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { formatNaira } from "@/features/payments/pricing";

type Props = {
  myName: string;
  drawn: boolean;
  match: { name: string; hint: string | null; wishlistId: string | null } | null;
  budgetNaira: number | null;
  privateLinkPath: string;
};

export function SantaMemberPanel({ myName, drawn, match, budgetNaira, privateLinkPath }: Props) {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copyPrivate() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${privateLinkPath}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard can be blocked; not critical */
    }
  }

  return (
    <div className="space-y-5 rounded-2xl bg-pine p-5 text-cream">
      <p className="font-bold text-gold">You&apos;re in, {myName}! 🎅🏾</p>

      {!drawn || !match ? (
        <p className="text-cream/85">The organizer hasn&apos;t drawn names yet. Open this link again after the draw to see your match.</p>
      ) : revealed ? (
        <div className="animate-pop-in space-y-3 rounded-2xl bg-cream p-5 text-ink">
          <p className="text-sm font-semibold text-pine">You are Secret Santa for</p>
          <p className="font-display text-3xl font-extrabold">{match.name}</p>
          {budgetNaira !== null && <p className="text-sm">Budget: {formatNaira(budgetNaira * 100)}</p>}
          {match.hint && <p className="text-sm">Their hint: &ldquo;{match.hint}&rdquo;</p>}
          {match.wishlistId && (
            <ButtonLink href={`/wishlist/${match.wishlistId}`} variant="primary" className="w-full">
              <Gift aria-hidden className="h-5 w-5" /> See their wishlist
            </ButtonLink>
          )}
          <p className="text-xs text-ink/60">Keep it secret!</p>
        </div>
      ) : (
        <Button variant="gold" className="w-full" onClick={() => setRevealed(true)}>
          <Eye aria-hidden className="h-5 w-5" /> Reveal my match
        </Button>
      )}

      <div className="border-t border-cream/20 pt-4 text-sm text-cream/80">
        <p>Save your private link to see your match on another phone. Don&apos;t share it with anyone.</p>
        <Button variant="secondary" className="mt-3 w-full" onClick={copyPrivate}>
          {copied ? <Check aria-hidden className="h-5 w-5" /> : <Copy aria-hidden className="h-5 w-5" />}
          {copied ? "Copied" : "Copy my private link"}
        </Button>
      </div>
    </div>
  );
}