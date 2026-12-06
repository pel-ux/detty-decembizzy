import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { PRODUCTS } from "@/features/payments/pricing";

export type AccountKind = "surprise" | "wishlist" | "group";

const TABLES: Record<AccountKind, string> = {
  surprise: "surprises",
  wishlist: "wishlists",
  group: "santa_groups",
};

const PUBLIC_ID_PATTERN = /^[A-Za-z0-9_-]{12}$/;

export function pathFor(kind: AccountKind, publicId: string): string {
  const base = { surprise: "/preview", wishlist: "/wishlist", group: "/secret-santa" }[kind];
  return `${base}/${publicId}`;
}

export async function getOwnerInfo(kind: AccountKind, publicId: string) {
  if (!PUBLIC_ID_PATTERN.test(publicId)) return null;
  const { data, error } = await createAdminClient()
    .from(TABLES[kind])
    .select("owner_user_id, manage_token_hash")
    .eq("public_id", publicId)
    .maybeSingle<{ owner_user_id: string | null; manage_token_hash: string }>();
  if (error) throw new Error("Failed to load owner info");
  return data ? { ownerUserId: data.owner_user_id, manageTokenHash: data.manage_token_hash } : null;
}

/** Attaches an unowned item to an account. Returns false if someone already owns it. */
export async function claimItem(kind: AccountKind, publicId: string, userId: string): Promise<boolean> {
  const { data, error } = await createAdminClient()
    .from(TABLES[kind])
    .update({ owner_user_id: userId })
    .eq("public_id", publicId)
    .is("owner_user_id", null)
    .select("public_id");
  if (error) throw new Error("Failed to save to account");
  return (data?.length ?? 0) > 0;
}

/** Re-keys the manage token for an item this user owns, so a new device can control it. */
export async function rotateManageToken(
  kind: AccountKind,
  publicId: string,
  userId: string,
  newHash: string,
): Promise<boolean> {
  const { data, error } = await createAdminClient()
    .from(TABLES[kind])
    .update({ manage_token_hash: newHash })
    .eq("public_id", publicId)
    .eq("owner_user_id", userId)
    .select("public_id");
  if (error) throw new Error("Failed to open item");
  return (data?.length ?? 0) > 0;
}

type SurpriseRow = {
  id: string;
  public_id: string;
  recipient_name: string;
  vibe: string;
  tier: "free" | "premium";
  locked_until: string | null;
  created_at: string;
};
type WishlistRow = { public_id: string; title: string; created_at: string };
type GroupRow = { id: string; public_id: string; title: string; tier: "free" | "pack"; status: "open" | "drawn"; created_at: string };
type PaymentRow = {
  paystack_reference: string;
  amount: number;
  product_code: string;
  created_at: string;
  surprise_id: string | null;
  group_id: string | null;
};

export type AccountReceipt = {
  reference: string;
  amountKobo: number;
  product: string;
  forLabel: string;
  createdAt: string;
};

export async function listAccount(userId: string) {
  const supabase = createAdminClient();
  const [s, w, g] = await Promise.all([
    supabase
      .from("surprises")
      .select("id, public_id, recipient_name, vibe, tier, locked_until, created_at")
      .eq("owner_user_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("wishlists")
      .select("public_id, title, created_at")
      .eq("owner_user_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("santa_groups")
      .select("id, public_id, title, tier, status, created_at")
      .eq("owner_user_id", userId)
      .order("created_at", { ascending: false }),
  ]);
  if (s.error || w.error || g.error) throw new Error("Failed to load account");

  const surprises = (s.data ?? []) as SurpriseRow[];
  const wishlists = (w.data ?? []) as WishlistRow[];
  const groups = (g.data ?? []) as GroupRow[];

  const surpriseLabels = new Map(surprises.map((r) => [r.id, `Surprise for ${r.recipient_name}`]));
  const groupLabels = new Map(groups.map((r) => [r.id, r.title]));
  const columns = "paystack_reference, amount, product_code, created_at, surprise_id, group_id";
  const rows: PaymentRow[] = [];

  if (surprises.length > 0) {
    const { data } = await supabase
      .from("payments")
      .select(columns)
      .eq("status", "successful")
      .in("surprise_id", surprises.map((r) => r.id));
    rows.push(...((data ?? []) as PaymentRow[]));
  }
  if (groups.length > 0) {
    const { data } = await supabase
      .from("payments")
      .select(columns)
      .eq("status", "successful")
      .in("group_id", groups.map((r) => r.id));
    rows.push(...((data ?? []) as PaymentRow[]));
  }

  const receipts: AccountReceipt[] = rows
    .map((p) => ({
      reference: p.paystack_reference,
      amountKobo: p.amount,
      product: p.product_code in PRODUCTS ? PRODUCTS[p.product_code as keyof typeof PRODUCTS].name : p.product_code,
      forLabel:
        (p.surprise_id ? surpriseLabels.get(p.surprise_id) : p.group_id ? groupLabels.get(p.group_id) : null) ?? "",
      createdAt: p.created_at,
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    surprises: surprises.map((r) => ({
      publicId: r.public_id,
      recipientName: r.recipient_name,
      vibe: r.vibe,
      premium: r.tier === "premium",
      locked: r.locked_until !== null,
      createdAt: r.created_at,
    })),
    wishlists: wishlists.map((r) => ({ publicId: r.public_id, title: r.title, createdAt: r.created_at })),
    groups: groups.map((r) => ({
      publicId: r.public_id,
      title: r.title,
      pack: r.tier === "pack",
      drawn: r.status === "drawn",
      createdAt: r.created_at,
    })),
    receipts,
  };
}