import { Check, Lock } from "lucide-react";
import { SignInButton } from "./sign-in-button";

const PERKS = [
  "Every surprise, wishlist and Secret Santa in one place",
  "Receipts for everything you've paid for",
  "Pick up where you left off on any phone",
];

type Props = {
  next?: string;
  heading?: string;
  intro?: string;
  showPerks?: boolean;
};

export function SignInCard({
  next = "/account",
  heading = "Welcome to Detty Decembizzy",
  intro = "Sign in to keep your Christmas surprises safe and easy to find.",
  showPerks = true,
}: Props) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-pine via-pine-dark to-pine p-7 text-center text-cream shadow-2xl ring-2 ring-gold/60">
      <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold/20 blur-2xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-12 -left-10 h-40 w-40 rounded-full bg-santa/25 blur-2xl" />

      <div className="relative">
        <div aria-hidden="true" className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gold text-2xl shadow-lg">
          🎅🏾
        </div>
        <h2 className="mt-4 font-display text-2xl font-extrabold">{heading}</h2>
        <p className="mx-auto mt-2 max-w-xs text-sm text-cream/80">{intro}</p>

        {showPerks && (
          <ul className="mx-auto mt-5 max-w-xs space-y-2 text-left text-sm">
            {PERKS.map((perk) => (
              <li key={perk} className="flex gap-2">
                <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span className="text-cream/90">{perk}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex justify-center">
          <SignInButton next={next} />
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-cream/60">
          <Lock aria-hidden className="h-3 w-3" /> We never see your Google password.
        </p>
        <p className="mt-2 text-xs text-cream/50">
          Opened this from WhatsApp or Instagram? Tap the menu and choose &ldquo;Open in browser&rdquo; first.
        </p>
      </div>
    </section>
  );
}