/**
 * Single source of truth for pricing and tier limits.
 * Amounts are in kobo (Paystack's subunit): 50_000 kobo = ₦500.
 * Prices are TEST HYPOTHESES. Change them here only.
 * The server looks up the amount by product code and never trusts the browser.
 */
export const CURRENCY = "NGN" as const;

/** Free message variations vs Premium. Enforced server-side. */
export const REGEN_LIMITS = { free: 3, premium: 10 } as const;

/** Secret Santa group sizes. Enforced server-side. */
export const SANTA_LIMITS = { free: 6, pack: 30 } as const;

export const PRODUCTS = {
  premium_surprise: {
    code: "premium_surprise",
    name: "Premium Surprise",
    amountKobo: 50_000,
    available: true,
    summary: "Upgrade one surprise with premium card themes and a confetti reveal.",
    features: [
      "4 premium card themes: Gold, Owambe, Midnight and Festive",
      "Confetti reveal when they open it",
      `Up to ${REGEN_LIMITS.premium} message variations (instead of ${REGEN_LIMITS.free})`,
    ],
  },
  christmas_lock: {
    code: "christmas_lock",
    name: "Locked until Christmas",
    amountKobo: 30_000,
    available: true,
    // 25 Dec 2026, 6:00 AM Lagos time (WAT, UTC+1). Update this next year.
    unlockAtIso: "2026-12-25T06:00:00+01:00",
    summary: "Your link shows a countdown and opens on Christmas morning.",
    features: [
      "The link shows a countdown, not your message",
      "Opens by itself on 25 December at 6:00 AM",
      "You can still preview it any time",
    ],
  },
  premium_bundle: {
    code: "premium_bundle",
    name: "Bundle of 3",
    amountKobo: 100_000,
    available: false, // needs a credits model, not built yet
    summary: "Premium for three surprises. Everyone on your list sorted.",
    features: [
      "Everything in Premium Surprise",
      "Use it on 3 different surprises",
      "Best for group chats and family",
    ],
  },
  santa_group_pack: {
    code: "santa_group_pack",
    name: "Secret Santa Pack",
    amountKobo: 200_000,
    available: true,
    summary: "Run a Secret Santa for a bigger group.",
    features: [
      `Up to ${SANTA_LIMITS.pack} people in one draw (free is ${SANTA_LIMITS.free})`,
      "Private matches. Not even you see anyone else's",
      "Works for offices, churches, schools and family chats",
    ],
  },
} as const;

export type ProductCode = keyof typeof PRODUCTS;

export function formatNaira(amountKobo: number): string {
  const naira = amountKobo / 100;
  return `₦${naira.toLocaleString("en-NG")}`;
}