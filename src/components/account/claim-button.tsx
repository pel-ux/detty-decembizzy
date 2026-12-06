"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function ClaimButton({ kind, publicId }: { kind: "surprise" | "wishlist" | "group"; publicId: string }) {
  const router = useRouter();
  const [state, setState] = useState<"saving" | "done" | "error">("saving");
  const started = useRef(false);

  async function run() {
    try {
      const res = await fetch("/api/account/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, publicId }),
      });
      if (res.ok) {
        setState("done");
        router.refresh();
      } else {
        setState("error");
      }
    } catch {
      setState("error");
    }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state === "error") {
    return (
      <div className="mb-6 rounded-2xl bg-cream-deep p-4 text-sm">
        <p className="font-semibold text-santa-dark">We couldn&apos;t save this to your account.</p>
        <Button
          className="mt-3 px-4 py-2 text-sm"
          onClick={() => {
            setState("saving");
            void run();
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  return (
    <p role="status" className="mb-6 rounded-2xl bg-cream-deep p-4 text-sm font-semibold text-pine">
      {state === "saving" ? (
        "Saving to your account..."
      ) : (
        <>
          Saved to your account ✓{" "}
          <Link href="/account" className="underline">
            My stuff
          </Link>
        </>
      )}
    </p>
  );
}