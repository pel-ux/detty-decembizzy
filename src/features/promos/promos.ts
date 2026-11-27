import "server-only";
import { createAdminClient } from "@/lib/supabase/server";

export const PROMO_CODE_PATTERN = /^[A-Z0-9]{3,24}$/;

/** Charges below this (but above zero) are rounded up, so Paystack never gets a tiny amount. */
const MIN_CHARGE_KOBO = 10_000;

export type PromoRow = {
  id: string;
  code: string;
  discount_kobo: number | null;
  percent_off: number | null;
  max_uses: number | null;
  uses_count: number;
  expires_at: string | null;
  active: boolean;
};

export async function lookupPromo(raw: string): Promise<PromoRow | null> {
  const code = raw.trim().toUpperCase();
  if (!PROMO_CODE_PATTERN.test(code)) return null;

  const { data, error } = await createAdminClient()
    .from("promo_codes")
    .select("id, code, discount_kobo, percent_off, max_uses, uses_count, expires_at, active")
    .eq("code", code)
    .maybeSingle<PromoRow>();

  if (error) throw new Error("Failed to load promo code");
  return data;
}

/** Returns a reason string if the code can't be used, otherwise null. */
export function promoProblem(promo: PromoRow): string | null {
  if (!promo.active) return "inactive";
  if (promo.expires_at && new Date(promo.expires_at) < new Date()) return "expired";
  if (promo.max_uses !== null && promo.uses_count >= promo.max_uses) return "used_up";
  return null;
}

export function applyPromo(listKobo: number, promo: PromoRow): { finalKobo: number; discountKobo: number } {
  const raw =
    promo.percent_off !== null ? Math.floor((listKobo * promo.percent_off) / 100) : (promo.discount_kobo ?? 0);
  let finalKobo = Math.max(0, listKobo - Math.min(raw, listKobo));
  if (finalKobo > 0 && finalKobo < MIN_CHARGE_KOBO) finalKobo = MIN_CHARGE_KOBO;
  return { finalKobo, discountKobo: listKobo - finalKobo };
}