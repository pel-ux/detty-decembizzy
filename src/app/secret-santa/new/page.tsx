import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { SantaCreateForm } from "@/components/secret-santa/santa-create-form";

export const metadata: Metadata = { title: "Start a Secret Santa" };

export default function NewSecretSantaPage() {
  return (
    <Container className="max-w-xl py-12">
      <h1 className="text-3xl font-extrabold text-pine sm:text-4xl">Start a Secret Santa</h1>
      <p className="mt-2 mb-8 text-ink/70">
        Share one link, everyone joins, and Santa draws the names. Each person sees only their own match.
      </p>
      <SantaCreateForm />
    </Container>
  );
}