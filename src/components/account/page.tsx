import type { Metadata } from "next";
import Link from "next/link";
import { Check, Crown, Gift, ListChecks, Receipt, Users } from "lucide-react";
import { Container } from "@/components/ui/container";
import { OpenButton } from "@/components/account/open-button";
import { SignInCard } from "@/components/account/sign-in-card";
import { SignOutButton } from "@/components/account/sign-out-button";
import { PRODUCTS, formatNaira } from "@/features/payments/pricing";
import { listAccount } from "@/features/account/queries";
import { BRAND, ROUTES } from "@/lib/constants";
import { getCurrentUser } from "@/lib/supabase/auth-server";

export const metadata: Metadata = { title: "My stuff", robots: { index: false } };

const dateText = (iso: string) =>
  new Date(iso).toLocaleDateString("en-NG", { dateStyle: "medium", timeZone: "Africa/Lagos" });

const START = [
  {
    href: ROUTES.create,
    title: "Surprise card",
    text: "A funny Santa message for someone you love.",
    icon: Gift,
    tone: "from-santa to-santa-dark text-white",
  },
  {
    href: ROUTES.wishlistNew,
    title: "Secret wishlist",
    text: "List gifts you want. Friends pick, you never see who.",
    icon: ListChecks,
    tone: "from-pine to-pine-dark text-cream",
  },
  {
    href: ROUTES.secretSantaNew,
    title: "Secret Santa",
    text: "Draw names for your group chat, office or church.",
    icon: Users,
    tone: "from-gold to-[#e0a92b] text-ink",
  },
] as const;

function Chip({ children, tone = "plain" }: { children: React.ReactNode; tone?: "plain" | "gold" | "pine" }) {
  const styles = {
    plain: "bg-pine/10 text-pine",
    gold: "bg-gold text-ink",
    pine: "bg-pine text-cream",
  }[tone];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${styles}`}>{children}</span>;
}

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const user = await getCurrentUser();

  if (!user) {
    return (
      <Container className="max-w-md py-12">
        {error && (
          <p role="alert" className="mb-4 rounded-xl bg-santa/10 p-3 text-center text-sm font-semibold text-santa-dark">
            Sign-in didn&apos;t work. Please try again.
          </p>
        )}
        <SignInCard next="/account" />
        <p className="mt-6 text-center text-sm text-ink/60">
          Already made something on this phone? Sign in, then open it once and it saves to your account.
        </p>
      </Container>
    );
  }

  const data = await listAccount(user.id);
  const empty = data.surprises.length === 0 && data.wishlists.length === 0 && data.groups.length === 0;
  const firstName = user.name?.split(" ")[0];
  const firstFree = data.surprises.find((s) => !s.premium);
  const premium = PRODUCTS.premium_surprise;
  const totalPaid = data.receipts.reduce((sum, r) => sum + r.amountKobo, 0);

  return (
    <Container className="max-w-2xl space-y-8 py-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-pine via-pine-dark to-pine p-6 text-cream shadow-xl ring-2 ring-gold/50">
        <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full bg-gold/20 blur-2xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-10 left-1/3 h-32 w-32 rounded-full bg-santa/20 blur-2xl" />
        <div className="relative">
          <p className="text-sm font-semibold text-gold">🎅🏾 Your Christmas HQ</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold">{firstName ? `Hi, ${firstName}` : "My stuff"}</h1>
          <p className="mt-1 text-sm text-cream/70">{user.email}</p>
          <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
            {[
              { label: "Surprises", value: data.surprises.length },
              { label: "Wishlists", value: data.wishlists.length },
              { label: "Secret Santas", value: data.groups.length },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl bg-white/10 px-2 py-3">
                <dd className="font-display text-2xl font-extrabold text-gold">{stat.value}</dd>
                <dt className="text-xs text-cream/70">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Start something */}
      <section aria-labelledby="start-heading">
        <h2 id="start-heading" className="text-xl font-bold text-pine">Start something</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {START.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`group rounded-2xl bg-gradient-to-br p-4 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg ${item.tone}`}
            >
              <item.icon aria-hidden className="h-7 w-7" />
              <p className="mt-3 font-display text-lg font-extrabold">{item.title}</p>
              <p className="mt-1 text-sm opacity-90">{item.text}</p>
              <p className="mt-3 text-sm font-bold">Start free →</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Honest upgrade card: shown only if there is a free surprise */}
      {firstFree && (
        <section className="rounded-3xl border-2 border-gold bg-gradient-to-br from-cream via-white to-cream-deep p-5 shadow-md">
          <div className="flex items-start gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold text-ink">
              <Crown aria-hidden className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-extrabold text-pine">
                Make {firstFree.recipientName}&apos;s surprise Premium
              </h2>
              <ul className="mt-2 space-y-1.5 text-sm text-ink/80">
                {premium.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-pine" />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <OpenButton
                  kind="surprise"
                  publicId={firstFree.publicId}
                  label={`See it and upgrade · ${formatNaira(premium.amountKobo)}`}
                  variant="gold"
                />
                <p className="text-xs text-ink/60">You preview it first and pay on the next screen.</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {empty && (
        <div className="rounded-3xl border-2 border-dashed border-pine/25 bg-cream-deep/60 p-8 text-center">
          <p aria-hidden="true" className="text-4xl">🎁</p>
          <p className="mt-2 font-display text-lg font-extrabold text-pine">Nothing here yet</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-ink/70">
            Make your first surprise above. If you made one on this phone, open it while signed in and it saves here.
          </p>
        </div>
      )}

      {/* Items */}
      {data.surprises.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-pine">Surprises</h2>
          <ul className="mt-3 space-y-3">
            {data.surprises.map((s) => (
              <li
                key={s.publicId}
                className={`flex items-center justify-between gap-3 rounded-2xl border-l-4 bg-white p-4 shadow-sm ring-1 ring-pine/10 ${
                  s.premium ? "border-gold" : "border-pine/20"
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">For {s.recipientName}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="text-sm capitalize text-ink/60">{s.vibe}</span>
                    {s.premium ? <Chip tone="gold">Premium ✦</Chip> : <Chip>Free</Chip>}
                    {s.locked && <Chip tone="pine">Locked 🔒</Chip>}
                    <span className="text-xs text-ink/50">{dateText(s.createdAt)}</span>
                  </div>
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
              <li key={w.publicId} className="flex items-center justify-between gap-3 rounded-2xl border-l-4 border-pine/20 bg-white p-4 shadow-sm ring-1 ring-pine/10">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{w.title}</p>
                  <p className="text-xs text-ink/50">{dateText(w.createdAt)}</p>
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
              <li
                key={g.publicId}
                className={`flex items-center justify-between gap-3 rounded-2xl border-l-4 bg-white p-4 shadow-sm ring-1 ring-pine/10 ${
                  g.pack ? "border-gold" : "border-pine/20"
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">{g.title}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <Chip tone={g.drawn ? "pine" : "plain"}>{g.drawn ? "Drawn" : "Open"}</Chip>
                    {g.pack && <Chip tone="gold">Pack ✦</Chip>}
                    <span className="text-xs text-ink/50">{dateText(g.createdAt)}</span>
                  </div>
                </div>
                <OpenButton kind="group" publicId={g.publicId} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.receipts.length > 0 && (
        <section>
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xl font-bold text-pine">
              <Receipt aria-hidden className="h-5 w-5" /> What you paid for
            </h2>
            <p className="text-sm font-semibold text-ink/60">Total {formatNaira(totalPaid)}</p>
          </div>
          <ul className="mt-3 divide-y divide-pine/10 rounded-2xl bg-white shadow-sm ring-1 ring-pine/10">
            {data.receipts.map((r) => (
              <li key={r.reference} className="flex items-start justify-between gap-3 p-4">
                <div className="flex gap-3">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-pine text-cream">
                    <Check aria-hidden className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="font-semibold">{r.product}</p>
                    {r.forLabel && <p className="text-sm text-ink/70">{r.forLabel}</p>}
                    <p className="text-xs text-ink/50">
                      {dateText(r.createdAt)} · Ref …{r.reference.slice(-8)}
                    </p>
                  </div>
                </div>
                <p className="font-bold text-pine">{r.amountKobo === 0 ? "Free (code)" : formatNaira(r.amountKobo)}</p>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-ink/60">
            Questions about a payment? Quote the reference when you{" "}
            <Link href={`mailto:${BRAND.contactEmail}`} className="underline">
              contact us
            </Link>
            .
          </p>
        </section>
      )}

      <div className="flex justify-center pt-2">
        <SignOutButton />
      </div>
    </Container>
  );
}