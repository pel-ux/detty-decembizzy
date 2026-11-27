import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { generateManageToken, generatePublicId, hashToken } from "@/lib/ids";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { SANTA_LIMITS } from "@/features/payments/pricing";
import { createGroupSchema, extractWishlistId } from "@/features/secret-santa/schemas";
import { cookieOptions, memberCookieName } from "@/features/secret-santa/membership";
import { joinGroup } from "@/features/secret-santa/join";
import { manageCookieName } from "@/features/surprise-creator/ownership";

export async function POST(req: Request) {
  if (!rateLimit(`santa-create:${clientIp(req)}`, 10, 60_000)) {
    return NextResponse.json({ error: "Too many requests. Give Santa a minute." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = createGroupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }
  const input = parsed.data;

  let wishlistId: string | undefined;
  if (input.wishlist) {
    const id = extractWishlistId(input.wishlist);
    if (!id) return NextResponse.json({ error: "That doesn't look like a wishlist link." }, { status: 400 });
    wishlistId = id;
  }

  const manageToken = generateManageToken();
  const supabase = createAdminClient();
  let created: { id: string; publicId: string } | null = null;

  for (let attempt = 0; attempt < 3; attempt++) {
    const candidate = generatePublicId();
    const { data, error } = await supabase
      .from("santa_groups")
      .insert({
        public_id: candidate,
        title: input.title,
        organizer_name: input.organizerName,
        budget_naira: input.budgetNaira ?? null,
        note: input.note ?? null,
        manage_token_hash: hashToken(manageToken),
      })
      .select("id")
      .single<{ id: string }>();
    if (!error && data) {
      created = { id: data.id, publicId: candidate };
      break;
    }
    console.error("santa group insert failed", error?.code);
    if (error?.code !== "23505") break;
  }

  if (!created) {
    return NextResponse.json({ error: "Couldn't create your Secret Santa. Please try again." }, { status: 500 });
  }

  // The organizer is also the first member.
  const joined = await joinGroup({
    groupId: created.id,
    cap: SANTA_LIMITS.free,
    name: input.organizerName,
    hint: input.hint,
    wishlistId,
  });
  if (!joined.ok) {
    await supabase.from("santa_groups").delete().eq("id", created.id); // don't leave an empty group behind
    return NextResponse.json({ error: joined.message }, { status: joined.status });
  }

  const res = NextResponse.json({ publicId: created.publicId }, { status: 201 });
  res.cookies.set(manageCookieName(created.publicId), manageToken, cookieOptions(60));
  res.cookies.set(memberCookieName(created.publicId), joined.token, cookieOptions(60));
  return res;
}