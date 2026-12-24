"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Gift, Loader2 } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { formatNaira } from "@/features/payments/pricing";
import { GIFT_TAG_VIBES, type GiftTagVibe, type TreeThemeId } from "@/features/wishlists/constants";
import type { GiverItem } from "@/features/wishlists/types";
import { ROUTES } from "@/lib/constants";
import { ChristmasTree } from "./christmas-tree";
import { firstError } from "./first-error";
import { GiftBox } from "./gift-box";

type Props = { publicId: string; ownerName: string; title: string; treeTheme: TreeThemeId; items: GiverItem[] };

const inputClass =
  "mt-1 w-full rounded-xl border-2 border-pine/20 bg-white px-4 py-3 text-base text-ink focus:border-pine focus:outline-none";

export function GiverPanel({ publicId, ownerName, title, treeTheme, items }: Props) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [nickname, setNickname] = useState("");
  const [vibe, setVibe] = useState<GiftTagVibe>("wholesome");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneName, setDoneName] = useState<string | null>(null);

  const selected = items.find((i) => i.id === selectedId) ?? null;

  async function claim() {
    if (!selected) return;
    if (nickname.trim() === "") {
      setError("Add your name first, so other givers know it's taken.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/wishlists/${publicId}/claim`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: selected.id, nickname, vibe, note }),
      });
      const data = await res.json();
      if (res.ok) {
        setDoneName(selected.name);
        setSelectedId(null);
        setNote("");
      } else {
        setError(firstError(data));
      }
      router.refresh(); // show the latest state either way
    } catch {
      setError("Network issue. Try again.");
    }
    setBusy(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="font-semibold text-santa">🎄 {ownerName}&apos;s wish tree</p>
        <h1 className="mt-1 text-3xl font-extrabold text-pine">{title}</h1>
        <p className="mt-2 text-ink/70">
          Tap a box and pick it. Santa wraps it with a gift tag, and {ownerName} finds out who it&apos;s from on the unwrap day.
        </p>
      </div>

      <section className="rounded-3xl bg-gradient-to-b from-pine-dark to-pine p-5 text-cream shadow-xl ring-2 ring-gold/50">
        <ChristmasTree theme={treeTheme} className="mx-auto h-60 w-48" />
        {items.length === 0 ? (
          <p className="mt-4 text-center text-cream/70">{ownerName} hasn&apos;t added any gifts yet. Check back soon.</p>
        ) : (
          <div className="mt-6 flex flex-wrap justify-center gap-x-3 gap-y-6 border-t border-white/10 pt-8">
            {items.map((item, i) => (
              <GiftBox
                key={item.id}
                name={item.name}
                index={i}
                state={item.claimedBy ? "taken" : "wrapped"}
                selected={item.id === selectedId}
                onClick={() => {
                  setSelectedId(item.id === selectedId ? null : item.id);
                  setError(null);
                  setDoneName(null);
                }}
              />
            ))}
          </div>
        )}
      </section>

      {doneName && (
        <p role="status" className="animate-pop-in rounded-2xl bg-pine p-4 text-center font-semibold text-cream">
          🎁 You picked &ldquo;{doneName}&rdquo;. Santa will wrap it with a gift tag for {ownerName}.
        </p>
      )}

      {selected && (
        <div className="animate-pop-in space-y-4 rounded-2xl bg-white p-5 ring-1 ring-pine/15">
          <div>
            <p className="font-display text-xl font-extrabold text-pine">{selected.name}</p>
            {selected.priceNaira !== null && (
              <p className="text-sm font-semibold text-pine">{formatNaira(selected.priceNaira * 100)}</p>
            )}
            {selected.note && <p className="mt-1 text-sm text-ink/70">{selected.note}</p>}
            {selected.link && (
              <a
                href={selected.link}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="mt-1 inline-block text-sm font-semibold text-santa underline"
              >
                View item (opens another site)
              </a>
            )}
          </div>

          {selected.claimedBy ? (
            <p className="rounded-full bg-pine/10 px-4 py-2 text-center text-sm font-semibold text-pine">
              Taken by {selected.claimedBy}
            </p>
          ) : (
            <>
              <div>
                <label htmlFor="nickname" className="font-semibold text-pine">Your name</label>
                <input
                  id="nickname"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  maxLength={30}
                  autoComplete="given-name"
                  placeholder="Other givers see this. So does the owner on unwrap day."
                  className={inputClass}
                />
              </div>

              <fieldset>
                <legend className="font-semibold text-pine">Santa&apos;s gift tag</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {GIFT_TAG_VIBES.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      aria-pressed={vibe === v.id}
                      onClick={() => setVibe(v.id)}
                      className={`rounded-full px-4 py-1.5 text-sm font-bold ${
                        vibe === v.id ? "bg-santa text-white" : "bg-pine/10 text-pine"
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div>
                <label htmlFor="note" className="font-semibold text-pine">
                  A note <span className="font-normal text-ink/60">(optional, private until unwrap day)</span>
                </label>
                <input id="note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={140} className={inputClass} />
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-santa/10 p-3 text-sm font-semibold text-santa-dark">
                  {error}
                </p>
              )}

              <Button className="w-full" onClick={claim} disabled={busy}>
                {busy ? <Loader2 aria-hidden className="h-5 w-5 animate-spin" /> : <Gift aria-hidden className="h-5 w-5" />}
                I&apos;ll get this
              </Button>
            </>
          )}
        </div>
      )}

      {!selected && error && (
        <p role="alert" className="rounded-xl bg-santa/10 p-3 text-sm font-semibold text-santa-dark">
          {error}
        </p>
      )}

      <div className="space-y-3 rounded-2xl bg-pine p-5 text-cream">
        <p className="font-bold">Make the gift unforgettable</p>
        <p className="text-sm text-cream/80">Send {ownerName} a funny Santa surprise card too.</p>
        <ButtonLink href={ROUTES.create} variant="gold" className="w-full">
          Add a Santa surprise
        </ButtonLink>
        <ButtonLink href={ROUTES.wishlistNew} variant="secondary" className="w-full">
          Make your own wish tree
        </ButtonLink>
      </div>
    </div>
  );
}