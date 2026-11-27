import { z } from "zod";

const emptyToUndefined = (v: string) => (v === "" ? undefined : v);

const optionalText = (max: number) =>
  z.string().trim().max(max, `Keep it under ${max} characters`).transform(emptyToUndefined).optional();

const memberName = z.string().trim().min(1, "What should we call you?").max(40, "Keep your name under 40 characters");

export const createGroupSchema = z.object({
  title: z.string().trim().min(1, "Name your Secret Santa").max(60, "Keep the name under 60 characters"),
  organizerName: memberName,
  budgetNaira: z.number().int("Use a whole number of naira").min(0).max(10_000_000).optional(),
  note: optionalText(140),
  hint: optionalText(120),
  wishlist: optionalText(300),
});

export const joinSchema = z.object({
  name: memberName,
  hint: optionalText(120),
  wishlist: optionalText(300),
});

export const checkoutSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
});

/** Accepts a full wishlist link or a bare 12-character id. Returns null if neither. */
export function extractWishlistId(raw: string): string | null {
  const fromUrl = raw.match(/\/wishlist\/([A-Za-z0-9_-]{12})(?:[/?#]|$)/);
  if (fromUrl) return fromUrl[1];
  const bare = raw.trim();
  return /^[A-Za-z0-9_-]{12}$/.test(bare) ? bare : null;
}