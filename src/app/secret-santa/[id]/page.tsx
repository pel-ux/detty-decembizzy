import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { SantaJoinForm } from "@/components/secret-santa/santa-join-form";
import { SantaMemberPanel } from "@/components/secret-santa/santa-member-panel";
import { SantaOrganizerPanel } from "@/components/secret-santa/santa-organizer-panel";
import { SANTA_LIMITS, formatNaira } from "@/features/payments/pricing";
import { getGroupByPublicId } from "@/features/secret-santa/queries";
import { findMember } from "@/features/secret-santa/membership";
import { isOwner } from "@/features/surprise-creator/ownership";
import { AccountBanner } from "@/components/account/account-banner";
import { ROUTES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Secret Santa",
  description: "You're invited to a Secret Santa. Join with just your name.",
  robots: { index: false },
  openGraph: { title: "You're invited to a Secret Santa 🎅🏾", description: "Join with just your name." },
};

export default async function SecretSantaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lookup = await getGroupByPublicId(id);

  if (lookup.status === "not_found") notFound();
  if (lookup.status === "expired") {
    return (
      <Container className="py-24 text-center">
        <h1 className="text-3xl font-extrabold text-pine">This Secret Santa has expired</h1>
        <ButtonLink href={ROUTES.secretSantaNew} className="mt-8">Start a new one</ButtonLink>
      </Container>
    );
  }

  const { group, members } = lookup;
  const cap = SANTA_LIMITS[group.tier];
  const drawn = group.state === "drawn";
  const organizer = await isOwner(id, lookup.manageTokenHash);
  const mine = await findMember(id, members);

  // Only THIS person's match is ever sent to the browser. Everyone else's stays on the server.
  let match: { name: string; hint: string | null; wishlistId: string | null } | null = null;
  if (drawn && mine?.member.gifteeId) {
    const giftee = members.find((m) => m.id === mine.member.gifteeId);
    if (giftee) match = { name: giftee.name, hint: giftee.hint, wishlistId: giftee.wishlistId };
  }
  const names = members.map((m) => m.name);

  return (
    <Container className="max-w-xl space-y-6 py-10">
      <div>
        <p className="font-semibold text-santa">🎅🏾 Secret Santa</p>
        <h1 className="mt-1 text-3xl font-extrabold text-pine">{group.title}</h1>
        <p className="mt-2 text-ink/70">
          Organized by {group.organizerName}
          {group.budgetNaira !== null && <> · Budget {formatNaira(group.budgetNaira * 100)}</>}
        </p>
        {group.note && <p className="mt-1 text-ink/70">{group.note}</p>}
      </div>

{organizer && <AccountBanner kind="group" publicId={group.publicId} />}
      {organizer && (
        <SantaOrganizerPanel
          publicId={group.publicId}
          title={group.title}
          tier={group.tier}
          cap={cap}
          names={names}
          drawn={drawn}
        />
      )}

      {mine ? (
        <SantaMemberPanel
          myName={mine.member.name}
          drawn={drawn}
          match={match}
          budgetNaira={group.budgetNaira}
          privateLinkPath={`/api/secret-santa/${id}/restore?k=${mine.token}`}
        />
      ) : organizer ? (
        <p className="rounded-2xl bg-cream-deep p-4 text-sm text-ink/80">
          To see your own match on this device, open the private link you saved when you created the group.
        </p>
      ) : drawn ? (
        <p className="rounded-2xl bg-cream-deep p-5 text-center font-semibold text-pine">
          The draw has already happened. If you joined on another device, open your private link.
        </p>
      ) : members.length >= cap ? (
        <p className="rounded-2xl bg-cream-deep p-5 text-center font-semibold text-pine">
          This group is full. Ask the organizer to upgrade it.
        </p>
      ) : (
        <SantaJoinForm publicId={group.publicId} />
      )}
    </Container>
  );
}