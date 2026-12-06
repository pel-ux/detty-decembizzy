import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { OpenButton } from "@/components/account/open-button";
import { SignInButton } from "@/components/account/sign-in-button";
import { SignOutButton } from "@/components/account/sign-out-button";
import { formatNaira } from "@/features/payments/pricing";
import { listAccount } from "@/features/account/queries";
import { ROUTES } from "@/lib/constants";
import { getCurrentUser } from "@/lib/supabase/auth-server";

export const metadata: Metadata = { title: "My stuff", robots: { index: false } };

const dateText = (iso: string) =>
  new Date(iso).toLocaleDateString("en-NG", { dateStyle: "medium", timeZone: "Africa/Lagos" });

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const user = await getCurrentUser();

  if (!user) {
    return (
      <Container className="max-w-md py-16 text-center">
        <h1 className="text-3xl font-extrabold text-pine">My stuff</h1>
        <p className="mt-3 text-ink/75">
          Sign in to see your surprises, wishlists, Secret Santas and receipts in one place, on any phone.
        </p>
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-santa/10 p-3 text-sm font-semibold text-santa-dark">
            Sign-in didn&apos;t work. Please try again.
          </p>
        )}
        <div className="mt-8 flex justify-center">
          <SignInButton next="/account" />
        </div>
        <p className="mt-6 text-sm text-ink/60">
          Already made something on this phone? Sign in, then open it once and it saves to your account.
        </p>
      </Container>
    );
  }

  const data = await listAccount(user.id);
  const empty =
    data.surprises.length === 0 && data.wishlists.length === 0 && data.groups.length === 0;

  return (
    <Container className="max-w-2xl space-y-10 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-pine">My stuff</h1>
          <p className="text-sm text-ink/60">{user.email}</p>
        </div>
        <SignOutButton />
      </div>

      {empty && (
        <div className="rounded-2xl bg-cream-deep p-6 text-center">
          <p className="font-semibold text-pine">Nothing saved yet.</p>
          <p className="mt-1 text-sm text-ink/70">
            Open a surprise you made on this phone while signed in, and it saves here automatically.
          </p>
          <ButtonLink href={ROUTES.create} className="mt-5">Create a surprise</ButtonLink>
        </div>
      )}

      {data.surprises.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-pine">Surprises</h2>
          <ul className="mt-3 space-y-3">
            {data.surprises.map((s) => (
              <li key={s.publicId} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-pine/10">
                <div>
                  <p className="font-semibold">For {s.recipientName}</p>
                  <p className="text-sm text-ink/60">
                    {s.vibe} · {dateText(s.createdAt)}
                    {s.premium && " · Premium ✦"}
                    {s.locked && " · Locked until Christmas"}
                  </p>
                </div>
                <OpenButton kind="surprise" publicId={s.publicId} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.wishlists.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-pine">Wishlists</h2>
          <ul className="mt-3 space-y-3">
            {data.wishlists.map((w) => (
              <li key={w.publicId} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-pine/10">
                <div>
                  <p className="font-semibold">{w.title}</p>
                  <p className="text-sm text-ink/60">{dateText(w.createdAt)}</p>
                </div>
                <OpenButton kind="wishlist" publicId={w.publicId} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.groups.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-pine">Secret Santas</h2>
          <ul className="mt-3 space-y-3">
            {data.groups.map((g) => (
              <li key={g.publicId} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-pine/10">
                <div>
                  <p className="font-semibold">{g.title}</p>
                  <p className="text-sm text-ink/60">
                    {g.drawn ? "Drawn" : "Open"} · {dateText(g.createdAt)}
                    {g.pack && " · Pack ✦"}
                  </p>
                </div>
                <OpenButton kind="group" publicId={g.publicId} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.receipts.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-pine">What you paid for</h2>
          <ul className="mt-3 divide-y divide-pine/10 rounded-2xl bg-white ring-1 ring-pine/10">
            {data.receipts.map((r) => (
              <li key={r.reference} className="flex items-start justify-between gap-3 p-4">
                <div>
                  <p className="font-semibold">{r.product}</p>
                  {r.forLabel && <p className="text-sm text-ink/70">{r.forLabel}</p>}
                  <p className="text-xs text-ink/50">
                    {dateText(r.createdAt)} · Ref …{r.reference.slice(-8)}
                  </p>
                </div>
                <p className="font-bold text-pine">{r.amountKobo === 0 ? "Free (code)" : formatNaira(r.amountKobo)}</p>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-ink/60">
            Questions about a payment? Quote the reference when you{" "}
            <Link href={`mailto:hello@dettydecembizzy.com`} className="underline">contact us</Link>.
          </p>
        </section>
      )}
    </Container>
  );
}