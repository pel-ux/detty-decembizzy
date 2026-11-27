import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getSurpriseByPublicId } from "@/features/surprise-creator/queries";
import { isOwner } from "@/features/surprise-creator/ownership";
import { CURRENCY, PRODUCTS } from "@/features/payments/pricing";
import { initializeCheckoutSchema } from "@/features/payments/schemas";
import { generatePaymentReference, initializeTransaction } from "@/features/payments/paystack";
import { applyPromo, lookupPromo, promoProblem } from "@/features/promos/promos";

export async function POST(req: Request) {
  if (!rateLimit(`pay:${clientIp(req)}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Wait a minute." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = initializeCheckoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  const { publicId, productCode, email, promoCode } = parsed.data;

  // The price ALWAYS comes from the server-side pricing file, never the browser.
  const product = PRODUCTS[productCode];
  if (!product.available) {
    return NextResponse.json({ error: "That option isn't available yet." }, { status: 400 });
  }

  const lookup = await getSurpriseByPublicId(publicId);
  if (lookup.status !== "found") {
    return NextResponse.json({ error: "Surprise not found." }, { status: 404 });
  }
  if (!(await isOwner(publicId, lookup.manageTokenHash))) {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }

  const s = lookup.surprise;
  if (productCode === "premium_surprise" && s.tier === "premium") {
    return NextResponse.json({ error: "This surprise is already Premium." }, { status: 409 });
  }
  if (productCode === "christmas_lock" && s.lockedUntil) {
    return NextResponse.json({ error: "This surprise is already locked until Christmas." }, { status: 409 });
  }

  const unlockAt = "unlockAtIso" in product ? product.unlockAtIso : null;
  if (unlockAt && new Date(unlockAt).getTime() <= Date.now()) {
    return NextResponse.json({ error: "That date has passed." }, { status: 409 });
  }

  // Promo codes: Premium only. The final price is worked out HERE, from the database.
  let amountKobo: number = product.amountKobo;
  let promoId: string | null = null;
  if (promoCode) {
    if (productCode !== "premium_surprise") {
      return NextResponse.json({ error: "Codes only work on Premium." }, { status: 400 });
    }
    const promo = await lookupPromo(promoCode);
    if (!promo || promoProblem(promo)) {
      return NextResponse.json({ error: "That code isn't valid or has expired." }, { status: 400 });
    }
    amountKobo = applyPromo(product.amountKobo, promo).finalKobo;
    promoId = promo.id;
  }

  const supabase = createAdminClient();
  const { data: row } = await supabase
    .from("surprises")
    .select("id")
    .eq("public_id", publicId)
    .maybeSingle<{ id: string }>();
  if (!row) return NextResponse.json({ error: "Surprise not found." }, { status: 404 });

  const reference = generatePaymentReference();
  const { error: insertError } = await supabase.from("payments").insert({
    surprise_id: row.id,
    paystack_reference: reference,
    amount: amountKobo,
    currency: CURRENCY,
    product_code: product.code,
    promo_code_id: promoId,
    unlock_at: unlockAt,
  });
  if (insertError) {
    console.error("payment insert failed", insertError.code);
    return NextResponse.json({ error: "Couldn't start payment. Please try again." }, { status: 500 });
  }

  // 100% code: nothing to charge. Settle it server-side through the same function.
  if (amountKobo === 0) {
    const { error: settleError } = await supabase.rpc("mark_payment_successful", {
      p_reference: reference,
      p_event_id: null,
    });
    if (settleError) {
      console.error("free settle failed", settleError.code);
      await supabase.from("payments").update({ status: "failed" }).eq("paystack_reference", reference);
      return NextResponse.json({ error: "Couldn't apply that code. Please try again." }, { status: 500 });
    }
    return NextResponse.json({ free: true, reference });
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;
  try {
    const tx = await initializeTransaction({
      email,
      amountKobo,
      reference,
      callbackUrl: `${siteUrl}/payment/callback`,
    });
    return NextResponse.json({ authorizationUrl: tx.authorization_url });
  } catch {
    await supabase.from("payments").update({ status: "failed" }).eq("paystack_reference", reference);
    return NextResponse.json(
      { error: "Couldn't reach Paystack. Your surprise is safe. Try again in a moment." },
      { status: 502 },
    );
  }
}