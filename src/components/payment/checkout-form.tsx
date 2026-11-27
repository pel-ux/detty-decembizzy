"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRODUCTS, formatNaira } from "@/features/payments/pricing";

type Props = { publicId: string; productCode: "premium_surprise" | "christmas_lock" };

export function CheckoutForm({ publicId, productCode }: Props) {
  const product = PRODUCTS[productCode];
  const features: readonly string[] = product.features;
  const allowsPromo = productCode === "premium_surprise";

  const promoRef = useRef<HTMLInputElement>(null);
  const [applied, setApplied] = useState<{ code: string; finalKobo: number } | null>(null);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pre-fill from a creator link (/?ref=CODE). The buyer still taps Apply to see the price.
  useEffect(() => {
    if (!allowsPromo) return;
    try {
      const stored = localStorage.getItem("dd_ref");
      if (stored && promoRef.current && promoRef.current.value === "") promoRef.current.value = stored;
    } catch {
      /* storage unavailable */
    }
  }, [allowsPromo]);

  const priceKobo = applied ? applied.finalKobo : product.amountKobo;

  async function applyCode() {
    const code = promoRef.current?.value.trim().toUpperCase() ?? "";
    if (!code) return;
    setPromoMsg(null);
    try {
      const res = await fetch(`/api/promo/check?code=${encodeURIComponent(code)}`);
      const data = await res.json();
      if (data.valid) {
        setApplied({ code, finalKobo: data.finalKobo });
      } else {
        setApplied(null);
        setPromoMsg(data.error ?? "That code isn't valid.");
      }
    } catch {
      setPromoMsg("Network issue. Try again.");
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "");

    const typed = promoRef.current?.value.trim().toUpperCase() ?? "";
    if (allowsPromo && typed !== "" && (!applied || applied.code !== typed)) {
      setPromoMsg("Tap Apply to use this code, so you can see your price first.");
      return;
    }

    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicId, productCode, email, promoCode: applied?.code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        setPending(false);
        return;
      }
      if (data.free) {
        window.location.href = `/payment/success?reference=${encodeURIComponent(data.reference)}`;
        return;
      }
      window.location.href = data.authorizationUrl; // Paystack-hosted checkout
    } catch {
      setError("Network issue. Check your connection and try again.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border-2 border-gold bg-white p-5" noValidate>
      <h2 className="text-lg font-bold text-pine">
        {product.name}: {formatNaira(priceKobo)}
        {applied && (
          <span className="ml-2 text-sm font-normal text-ink/50 line-through">{formatNaira(product.amountKobo)}</span>
        )}
      </h2>
      <p className="mt-1 text-sm text-ink/70">{product.summary} You get:</p>
      <ul className="mt-3 space-y-2 text-sm">
        {features.map((f) => (
          <li key={f} className="flex gap-2">
            <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-pine" />
            {f}
          </li>
        ))}
      </ul>

      {allowsPromo && (
        <div className="mt-4">
          <label htmlFor={`promo-${productCode}`} className="text-sm font-semibold text-pine">
            Promo or creator code <span className="font-normal text-ink/60">(optional)</span>
          </label>
          <div className="mt-1 flex gap-2">
            <input
              id={`promo-${productCode}`}
              ref={promoRef}
              maxLength={24}
              autoComplete="off"
              className="w-full rounded-xl border-2 border-pine/20 px-4 py-3 text-base uppercase focus:border-pine focus:outline-none"
            />
            <Button type="button" variant="ghost" className="border-2 border-pine/30" onClick={applyCode}>
              Apply
            </Button>
          </div>
          {applied && (
            <p role="status" className="mt-1 text-sm font-semibold text-pine">
              Code {applied.code} applied. You pay {priceKobo === 0 ? "nothing" : formatNaira(priceKobo)}.
            </p>
          )}
          {promoMsg && (
            <p role="alert" className="mt-1 text-sm font-semibold text-santa-dark">
              {promoMsg}
            </p>
          )}
        </div>
      )}

      <label htmlFor={`email-${productCode}`} className="mt-4 block text-sm font-semibold text-pine">
        Email for your receipt
      </label>
      <input
        id={`email-${productCode}`}
        name="email"
        type="email"
        required
        autoComplete="email"
        className="mt-1 w-full rounded-xl border-2 border-pine/20 px-4 py-3 text-base focus:border-pine focus:outline-none"
      />
      <p className="mt-1 text-xs text-ink/60">Paystack needs it to take payment. We don&apos;t keep it.</p>

      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-santa/10 p-3 text-sm font-semibold text-santa-dark">
          {error}
        </p>
      )}

      <Button type="submit" variant="gold" disabled={pending} className="mt-4 w-full">
        {pending && <Loader2 aria-hidden className="h-5 w-5 animate-spin" />}
        {pending ? "One moment..." : priceKobo === 0 ? "Unlock for free" : `Pay ${formatNaira(priceKobo)} with Paystack`}
      </Button>
      <p className="mt-2 text-center text-xs text-ink/60">If payment fails, your surprise stays exactly as it is.</p>
    </form>
  );
}