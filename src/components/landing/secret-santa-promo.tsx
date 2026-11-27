import { PRODUCTS, SANTA_LIMITS, formatNaira } from "@/features/payments/pricing";
import { ROUTES } from "@/lib/constants";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function SecretSantaPromo() {
  const pack = PRODUCTS.santa_group_pack;
  return (
    <section className="bg-santa py-16 text-white">
      <Container className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <p className="mb-2 text-sm font-bold uppercase tracking-widest text-gold">New</p>
          <h2 className="text-3xl font-extrabold sm:text-4xl">A Secret Santa that actually stays secret.</h2>
          <p className="mt-3 text-lg text-white/90">
            Share one link, everyone joins, and Santa draws the names. Free for up to {SANTA_LIMITS.free} people.
            Up to {SANTA_LIMITS.pack} for {formatNaira(pack.amountKobo)}.
          </p>
        </div>
        <ButtonLink href={ROUTES.secretSantaNew} variant="gold">Start a Secret Santa</ButtonLink>
      </Container>
    </section>
  );
}