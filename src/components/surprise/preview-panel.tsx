"use client";

import { useState } from "react";
import { Copy, Check, Lock, MessageCircle, RefreshCw } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { CheckoutForm } from "@/components/payment/checkout-form";
import { PREMIUM_THEMES, type PremiumThemeId } from "@/features/surprise-creator/themes";
import { ROUTES } from "@/lib/constants";
import { SurpriseCard, type SurpriseCardProps } from "./surprise-card";
import { copyLink, openWhatsApp } from "./share";

type Props = SurpriseCardProps & {
  publicId: string;
  remainingRegens: number;
  lockedLabel: string | null;
};

export function PreviewPanel({
  publicId,
  remainingRegens,
  lockedLabel,
  message: initialMessage,
  theme: initialTheme,
  ...card
}: Props) {
  const [message, setMessage] = useState(initialMessage);
  const [theme, setTheme] = useState<PremiumThemeId>(initialTheme ?? "gold");
  const [remaining, setRemaining] = useState(remainingRegens);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const sharePath = `/surprise/${publicId}`;
  const outline = "border-2 border-pine/30";

  async function regenerate() {
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/surprises/${publicId}/regenerate`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error ?? "Couldn't generate another one.");
      } else {
        setMessage(data.message);
        setRemaining(data.remaining);
      }
    } catch {
      setNotice("Network issue. Try again.");
    }
    setBusy(false);
  }

  async function pickTheme(next: PremiumThemeId) {
    const previous = theme;
    setTheme(next);
    setNotice(null);
    try {
      const res = await fetch(`/api/surprises/${publicId}/theme`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: next }),
      });
      if (!res.ok) {
        setTheme(previous);
        const data = await res.json();
        setNotice(data.error ?? "Couldn't change the theme.");
      }
    } catch {
      setTheme(previous);
      setNotice("Network issue. Try again.");
    }
  }

  async function onCopy() {
    const ok = await copyLink(sharePath);
    setCopied(ok);
    if (ok) setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div>
      <SurpriseCard {...card} message={message} theme={theme} />

      <div className="mt-6 space-y-3">
        <Button variant="ghost" className={`w-full ${outline}`} onClick={regenerate} disabled={busy || remaining <= 0}>
          <RefreshCw aria-hidden className={`h-5 w-5 ${busy ? "animate-spin" : ""}`} />
          {remaining > 0 ? `Try another variation (${remaining} left)` : "No variations left"}
        </Button>
        <p role="status" className="text-center text-sm font-semibold text-santa">
          {notice}
        </p>

        <Button className="w-full" onClick={() => openWhatsApp(`Santa has a message for ${card.recipientName} 🎅🏾 Open it:`, sharePath)}>
          <MessageCircle aria-hidden className="h-5 w-5" /> Share on WhatsApp
        </Button>
        <Button variant="ghost" className={`w-full ${outline}`} onClick={onCopy}>
          {copied ? <Check aria-hidden className="h-5 w-5" /> : <Copy aria-hidden className="h-5 w-5" />}
          {copied ? "Link copied" : "Copy link"}
        </Button>

        {card.premium ? (
          <div className="rounded-2xl bg-gold/20 p-4">
            <p className="text-center font-semibold text-pine">Premium unlocked ✦ Choose a theme</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {PREMIUM_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={theme === t.id}
                  onClick={() => pickTheme(t.id)}
                  className={`rounded-xl border-2 px-3 py-2 text-sm font-bold ${
                    theme === t.id ? "border-santa bg-white text-santa" : "border-pine/20 bg-white/70 text-pine"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <CheckoutForm publicId={publicId} productCode="premium_surprise" />
        )}

        {lockedLabel ? (
          <p className="flex items-center justify-center gap-2 rounded-2xl bg-pine p-4 text-center font-semibold text-cream">
            <Lock aria-hidden className="h-5 w-5 shrink-0 text-gold" />
            Locked until {lockedLabel}
          </p>
        ) : (
          <CheckoutForm publicId={publicId} productCode="christmas_lock" />
        )}

        <ButtonLink href={ROUTES.create} variant="ghost" className="w-full">
          Start over
        </ButtonLink>
      </div>
    </div>
  );
}