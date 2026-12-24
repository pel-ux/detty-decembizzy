import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { AccountBanner } from "@/components/account/account-banner";
import { OwnerPanel } from "@/components/wishlist/owner-panel";
import { GiverPanel } from "@/components/wishlist/giver-panel";
import { isOwner } from "@/features/surprise-creator/ownership";
import { getWishlistByPublicId } from "@/features/wishlists/queries";
import { MAX_ITEMS_PER_WISHLIST } from "@/features/wishlists/schemas";
import { ROUTES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Christmas Wish Tree",
  description: "Pick a gift from this wish tree. The owner will not see who picked what until the unwrap day.",
  robots: { index: false },
  openGraph: {
    title: "A Christmas wish tree 🎄",
    description: "Pick a gift for them. Santa wraps it with a gift tag.",
  },
};

export default async function WishlistPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lookup = await getWishlistByPublicId(id);

  if (lookup.status === "not_found") notFound();

  if (lookup.status === "expired") {
    return (
      <Container className="py-24 text-center">
        <h1 className="text-3xl font-extrabold text-pine">This wish tree has expired</h1>
        <ButtonLink href={ROUTES.wishlistNew} className="mt-8">Make a new one</ButtonLink>
      </Container>
    );
  }

  const { wishlist, items } = lookup;

  if (await isOwner(id, lookup.manageTokenHash)) {
    // Claim details are added ONLY once the unwrap date has passed. Before that they never leave the server.
    const ownerItems = items.map((i) => ({
      id: i.id,
      name: i.name,
      note: i.note,
      priceNaira: i.priceNaira,
      link: i.link,
      ...(wishlist.unwrapped ? { claimedBy: i.claimedBy, claimNote: i.claimNote, giftTag: i.giftTag } : {}),
    }));
    const unwrapLabel = wishlist.unwrapAt
      ? new Date(wishlist.unwrapAt).toLocaleString("en-NG", {
          timeZone: "Africa/Lagos",
          dateStyle: "long",
          timeStyle: "short",
        })
      : null;

    return (
      <Container className="max-w-xl py-10">
        <p className="font-semibold text-santa">🎄 Your wish tree</p>
        <h1 className="mb-6 mt-1 text-3xl font-extrabold text-pine">{wishlist.title}</h1>
        <AccountBanner kind="wishlist" publicId={wishlist.publicId} />
        <OwnerPanel
          publicId={wishlist.publicId}
          title={wishlist.title}
          items={ownerItems}
          maxItems={MAX_ITEMS_PER_WISHLIST}
          treeTheme={wishlist.treeTheme}
          unwrapped={wishlist.unwrapped}
          unwrapLabel={unwrapLabel}
        />
      </Container>
    );
  }

  // Givers get a nickname for taken items. Never the private tag or note.
  const giverItems = items.map((i) => ({
    id: i.id,
    name: i.name,
    note: i.note,
    priceNaira: i.priceNaira,
    link: i.link,
    claimedBy: i.claimedBy,
  }));

  return (
    <Container className="max-w-xl py-10">
      <GiverPanel
        publicId={wishlist.publicId}
        ownerName={wishlist.ownerName}
        title={wishlist.title}
        treeTheme={wishlist.treeTheme}
        items={giverItems}
      />
    </Container>
  );
}