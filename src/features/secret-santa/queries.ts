import "server-only";
import { createAdminClient } from "@/lib/supabase/server";

const PUBLIC_ID_PATTERN = /^[A-Za-z0-9_-]{12}$/;

type GroupRow = {
  id: string;
  public_id: string;
  title: string;
  organizer_name: string;
  budget_naira: number | null;
  note: string | null;
  tier: "free" | "pack";
  status: "open" | "drawn";
  manage_token_hash: string;
  expires_at: string | null;
};

type MemberRow = {
  id: string;
  name: string;
  hint: string | null;
  wishlist_public_id: string | null;
  giftee_id: string | null;
  token_hash: string;
};

export type SantaMember = {
  id: string;
  name: string;
  hint: string | null;
  wishlistId: string | null;
  /** SERVER ONLY. Never pass this to a client component. */
  gifteeId: string | null;
  tokenHash: string;
};

export type SantaGroup = {
  internalId: string;
  publicId: string;
  title: string;
  organizerName: string;
  budgetNaira: number | null;
  note: string | null;
  tier: "free" | "pack";
  state: "open" | "drawn";
};

export type GroupLookup =
  | { status: "found"; group: SantaGroup; members: SantaMember[]; manageTokenHash: string }
  | { status: "expired" }
  | { status: "not_found" };

export async function getGroupByPublicId(publicId: string): Promise<GroupLookup> {
  if (!PUBLIC_ID_PATTERN.test(publicId)) return { status: "not_found" };
  const supabase = createAdminClient();

  const { data: row, error } = await supabase
    .from("santa_groups")
    .select("id, public_id, title, organizer_name, budget_naira, note, tier, status, manage_token_hash, expires_at")
    .eq("public_id", publicId)
    .maybeSingle<GroupRow>();

  if (error) throw new Error("Failed to load group");
  if (!row) return { status: "not_found" };
  if (row.expires_at && new Date(row.expires_at) < new Date()) return { status: "expired" };

  const { data: memberRows, error: membersError } = await supabase
    .from("santa_members")
    .select("id, name, hint, wishlist_public_id, giftee_id, token_hash")
    .eq("group_id", row.id)
    .order("created_at", { ascending: true });

  if (membersError) throw new Error("Failed to load members");

  const members: SantaMember[] = ((memberRows ?? []) as MemberRow[]).map((m) => ({
    id: m.id,
    name: m.name,
    hint: m.hint,
    wishlistId: m.wishlist_public_id,
    gifteeId: m.giftee_id,
    tokenHash: m.token_hash,
  }));

  return {
    status: "found",
    manageTokenHash: row.manage_token_hash,
    members,
    group: {
      internalId: row.id,
      publicId: row.public_id,
      title: row.title,
      organizerName: row.organizer_name,
      budgetNaira: row.budget_naira,
      note: row.note,
      tier: row.tier,
      state: row.status,
    },
  };
}