import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { CURRENCY, PRODUCTS } from "@/features/payments/pricing";
import { generatePaymentReference, initializeTransaction } from "@/features/payments/paystack";
import { isOwner } from "@/features/surprise-creator/ownership";
import { getGroupByPublicId } from "@/features/secret-santa/queries";
import { checkoutSchema } from "@/features/secret-santa/schemas";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!rateLimit(`pay:${clientIp(req)}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Wait a minute." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const lookup = await getGroupByPublicId(id);
  if (lookup.status !== "found") return NextResponse.json({ error: "Group not found." }, { status: 404 });
  if (!(await isOwner(id, lookup.manageTokenHash))) {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }
  if (lookup.group.tier === "pack") {
    return NextResponse.json({ error: "This group already has the pack." }, { status: 409 });
  }
  if (lookup.group.state === "drawn") {
    return NextResponse.json({ error: "The draw is done, so there's nothing to upgrade." }, { status: 409 });
  }

  // The amount ALWAYS comes from the server-side pricing file.
  const product = PRODUCTS.santa_group_pack;
  const supabase = createAdminClient();
  const reference = generatePaymentReference();

  const { error: insertError } = await supabase.from("payments").insert({
    group_id: lookup.group.internalId,
    paystack_reference: reference,
    amount: product.amountKobo,
    currency: CURRENCY,
    product_code: product.code,
  });
  if (insertError) {
    console.error("group payment insert failed", insertError.code);
    return NextResponse.json({ error: "Couldn't start payment. Please try again." }, { status: 500 });
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;
  try {
    const tx = await initializeTransaction({
      email: parsed.data.email,
      amountKobo: product.amountKobo,
      reference,
      callbackUrl: `${siteUrl}/payment/callback`,
    });
    return NextResponse.json({ authorizationUrl: tx.authorization_url });
  } catch {
    await supabase.from("payments").update({ status: "failed" }).eq("paystack_reference", reference);
    return NextResponse.json(
      { error: "Couldn't reach Paystack. Your group is safe. Try again in a moment." },
      { status: 502 },
    );
  }
}