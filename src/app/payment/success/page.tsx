import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { getPaymentSummary } from "@/features/payments/settle";

export const metadata: Metadata = { title: "Payment status", robots: { index: false } };

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string }>;
}) {
  const { reference } = await searchParams;
  const summary = reference ? await getPaymentSummary(reference) : null;
  if (!summary) notFound();

  const isGroup = summary.target === "group";
  const isLock = summary.productCode === "christmas_lock";
  const back = isGroup ? `/secret-santa/${summary.publicId}` : `/preview/${summary.publicId}`;
  const backLabel = isGroup ? "Back to my Secret Santa" : "Back to my surprise";
  const thing = isGroup ? "group" : "surprise";

  const successTitle = isGroup
    ? "Secret Santa Pack unlocked ✦"
    : isLock
      ? "Locked until Christmas ✦"
      : "Premium unlocked ✦";
  const successText = isGroup
    ? "Your group can now have up to 30 people."
    : isLock
      ? "Your link now shows a countdown and opens on Christmas morning."
      : "Pick a theme on your preview page. Your reveal now has confetti, and you get more variations.";

  const copy = {
    successful: { title: successTitle, text: successText },
    pending: {
      title: "Still confirming your payment",
      text: "This can take a minute. Refresh shortly. If you were charged, it will unlock automatically.",
    },
    failed: {
      title: "Payment didn't go through",
      text: `You haven't been charged for this attempt, and your ${thing} is safe. You can try again.`,
    },
    abandoned: {
      title: "Payment was cancelled",
      text: `No problem. Your ${thing} is safe and you can upgrade any time.`,
    },
  }[summary.status];

  return (
    <Container className="max-w-lg py-20 text-center">
      <h1 className="text-3xl font-extrabold text-pine">{copy.title}</h1>
      <p className="mt-3 text-ink/75">{copy.text}</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <ButtonLink href={back}>{backLabel}</ButtonLink>
        {summary.status === "pending" && (
          <ButtonLink
            href={`/payment/success?reference=${encodeURIComponent(reference ?? "")}`}
            variant="ghost"
            className="border-2 border-pine/30"
          >
            Refresh status
          </ButtonLink>
        )}
      </div>
    </Container>
  );
}