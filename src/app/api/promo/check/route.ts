import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { PRODUCTS } from "@/features/payments/pricing";
import { applyPromo, lookupPromo, promoProblem } from "@/features/promos/promos";

/** Shows the buyer their real price BEFORE they pay. Codes apply to Premium only. */
export async function GET(req: Request) {
  if (!rateLimit(`promo:${clientIp(req)}`, 20, 60_000)) {
    return NextResponse.json({ valid: false, error: "Too many tries. Wait a minute." }, { status: 429 });
  }

  const code = new URL(req.url).searchParams.get("code") ?? "";
  const promo = await lookupPromo(code);
  if (!promo || promoProblem(promo)) {
    // One generic message, so people can't use this to probe which codes exist.
    return NextResponse.json({ valid: false, error: "That code isn't valid or has expired." });
  }

  const { finalKobo, discountKobo } = applyPromo(PRODUCTS.premium_surprise.amountKobo, promo);
  return NextResponse.json({ valid: true, finalKobo, discountKobo });
}