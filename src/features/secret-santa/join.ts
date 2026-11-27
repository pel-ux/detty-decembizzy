import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { generateManageToken, hashToken } from "@/lib/ids";

export type JoinResult = { ok: true; token: string } | { ok: false; message: string; status: number };

export async function joinGroup(p: {
  groupId: string;
  cap: number;
  name: string;
  hint?: string;
  wishlistId?: string;
}): Promise<JoinResult> {
  const token = generateManageToken();
  const { error } = await createAdminClient().rpc("join_santa_group", {
    p_group: p.groupId,
    p_cap: p.cap,
    p_name: p.name,
    p_hint: p.hint ?? null,
    p_wishlist: p.wishlistId ?? null,
    p_token_hash: hashToken(token),
  });

  if (!error) return { ok: true, token };
  if (error.code === "23505") {
    return { ok: false, message: "Someone with that name is already in. Add an initial or nickname.", status: 409 };
  }
  if (error.message.includes("group_full")) {
    return { ok: false, message: "This group is full.", status: 409 };
  }
  if (error.message.includes("group_closed")) {
    return { ok: false, message: "The draw has already happened.", status: 409 };
  }
  console.error("join_santa_group failed", error.code);
  return { ok: false, message: "Couldn't join. Please try again.", status: 500 };
}