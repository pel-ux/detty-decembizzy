/** What the list owner sees before the unwrap date. Deliberately has NO claim information. */
export type OwnerItem = {
  id: string;
  name: string;
  note: string | null;
  priceNaira: number | null;
  link: string | null;
};

/** What givers see: who has taken an item (a nickname), nothing more. */
export type GiverItem = OwnerItem & { claimedBy: string | null };

/** Server-only. Includes the private gift tag and note. */
export type FullItem = GiverItem & { claimNote: string | null; giftTag: string | null };

/** The owner's view. Claim fields are only ever filled in after the unwrap date. */
export type OwnerViewItem = OwnerItem & {
  claimedBy?: string | null;
  claimNote?: string | null;
  giftTag?: string | null;
};