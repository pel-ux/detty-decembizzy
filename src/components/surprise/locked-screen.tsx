"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

type Props = { recipientName: string; unlockAt: string; unlockLabel: string };

export function LockedScreen({ recipientName, unlockAt, unlockLabel }: Props) {
  const router = useRouter();
  const target = new Date(unlockAt).getTime();
  const [left, setLeft] = useState<number | null>(null);
  const refreshed = useRef(false);

  useEffect(() => {
    const tick = () => {
      const remaining = target - Date.now();
      setLeft(Math.max(0, remaining));
      if (remaining <= 0 && !refreshed.current) {
        refreshed.current = true;
        router.refresh(); // the server now sees it's unlocked and renders the reveal
      }
    };
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [target, router]);

  const parts =
    left === null
      ? null
      : [
          { label: "days", value: Math.floor(left / 86_400_000) },
          { label: "hours", value: Math.floor(left / 3_600_000) % 24 },
          { label: "mins", value: Math.floor(left / 60_000) % 60 },
          { label: "secs", value: Math.floor(left / 1000) % 60 },
        ];

  return (
    <section className="flex min-h-[calc(100dvh-4rem)] items-center bg-pine-dark px-5 py-12 text-cream">
      <div className="mx-auto w-full max-w-md text-center">
        <Lock aria-hidden className="mx-auto h-12 w-12 text-gold" />
        <h1 className="mt-4 text-3xl font-extrabold">Not yet, {recipientName}!</h1>
        <p className="mt-3 text-cream/85">
          Santa is holding your surprise until <strong className="text-gold">{unlockLabel}</strong>.
        </p>

        <div className="mt-8 grid grid-cols-4 gap-2" role="timer" aria-live="off">
          {(parts ?? [{ label: "days" }, { label: "hours" }, { label: "mins" }, { label: "secs" }]).map((p) => (
            <div key={p.label} className="rounded-2xl bg-white/10 p-3">
              <p className="font-display text-3xl font-extrabold text-gold">
                {"value" in p ? String(p.value).padStart(2, "0") : "--"}
              </p>
              <p className="text-xs uppercase tracking-wide text-cream/70">{p.label}</p>
            </div>
          ))}
        </div>

        <ButtonLink href={ROUTES.create} variant="gold" className="mt-10">
          Make a surprise for someone else
        </ButtonLink>
      </div>
    </section>
  );
}