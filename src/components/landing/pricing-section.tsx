import { Check } from "lucide-react";
import { PRODUCTS, REGEN_LIMITS, formatNaira } from "@/features/payments/pricing";
import { ROUTES } from "@/lib/constants";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

const FREE_FEATURES = [
  "One Santa surprise with a shareable link",
  "All five message vibes",
  "Classic festive card",
  `${REGEN_LIMITS.free} free message variations`,
] as const;

export function PricingSection() {
  const premium = PRODUCTS.premium_surprise;

  return (
    <section id="pricing" className="scroll-mt-16 py-20">
      <Container>
        <SectionHeading
          eyebrow="Free vs Premium"
          title="Start free. Upgrade only if you want to."
          description="You always preview your surprise before paying, and you'll see exactly what you get at checkout."
        />
        <div className="mt-12 grid max-w-3xl gap-6 md:grid-cols-2">
          <div className="flex flex-col rounded-3xl bg-white/70 p-7 ring-1 ring-pine/15">
            <h3 className="text-xl font-bold">Free</h3>
            <p className="mt-2 text-4xl font-extrabold text-pine">₦0</p>
            <ul className="mt-6 flex-1 space-y-3">
              {FREE_FEATURES.map((f) => (
                <li key={f} className="flex gap-3">
                  <Check aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-pine" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <ButtonLink href={ROUTES.create} className="mt-8">Start free</ButtonLink>
          </div>

          <div className="flex flex-col rounded-3xl bg-pine p-7 text-cream ring-4 ring-gold">
            <h3 className="text-xl font-bold">{premium.name}</h3>
            <p className="mt-2 text-4xl font-extrabold text-gold">{formatNaira(premium.amountKobo)}</p>
            <ul className="mt-6 flex-1 space-y-3">
              {premium.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <Check aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <ButtonLink href={ROUTES.create} variant="gold" className="mt-8">Create, then upgrade</ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}