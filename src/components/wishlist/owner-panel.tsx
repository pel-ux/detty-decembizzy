"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2, MessageCircle, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNaira } from "@/features/payments/pricing";
import { TREE_THEMES, type TreeThemeId } from "@/features/wishlists/constants";
import type { OwnerViewItem } from "@/features/wishlists/types";
import { copyLink, openWhatsApp } from "@/components/surprise/share";
import { ChristmasTree } from "./christmas-tree";
import { firstError } from "./first-error";
import { GiftBox, type BoxState } from "./gift-box";

type Props = {
  publicId: string;
  title: string;
  items: OwnerViewItem[];
  maxItems: number;
  treeTheme: TreeThemeId;
  unwrapped: boolean;
  unwrapLabel: string | null; // formatted on the server, so server and browser always agree
};

const inputClass =
  "mt-1 w-full rounded-xl border-2 border-pine/20 bg-white px-3 py-2 text-base text-ink focus:border-pine focus:outline-none";

/** The next time it's this month/day at 6:00 AM Lagos time. */
function nextMorning(month: number, day: number): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const make = (year: number) => new Date(`${year}-${pad(month)}-${pad(day)}T06:00:00+01:00`);
  const now = new Date();
  let target = make(now.getFullYear());
  if (target.getTime() <= now.getTime() + 60_000) target = make(now.getFullYear() + 1);
  return target.toISOString();
}

export function OwnerPanel({ publicId, title, items, maxItems, treeTheme, unwrapped, unwrapLabel }: Props) {
  const router = useRouter();
  const [theme, setTheme] = useState<TreeThemeId>(treeTheme);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const sharePath = `/wishlist/${publicId}`;
  const full = items.length >= maxItems;
  const selected = items.find((i) => i.id === selectedId) ?? null;

  async function saveSettings(body: { theme?: TreeThemeId; unwrapAt?: string }): Promise<boolean> {
    setError(null);
    try {
      const res = await fetch(`/api/wishlists/${publicId}/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        setError(firstError(await res.json()));
        return false;
      }
      router.refresh();
      return true;
    } catch {
      setError("Network issue. Try again.");
      return false;
    }
  }

  async function pickTheme(next: TreeThemeId) {
    const previous = theme;
    setTheme(next);
    if (!(await saveSettings({ theme: next }))) setTheme(previous);
  }

  async function addItem(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const text = (key: string) => String(fd.get(key) ?? "");

    const priceText = text("price").trim();
    const priceNaira = priceText === "" ? undefined : Number(priceText);
    if (priceNaira !== undefined && !Number.isInteger(priceNaira)) {
      setError("Price must be a whole number of naira.");
      return;
    }

    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/wishlists/${publicId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: text("name"), note: text("note"), link: text("link"), priceNaira }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(firstError(data));
      } else {
        form.reset();
        router.refresh();
      }
    } catch {
      setError("Network issue. Try again.");
    }
    setPending(false);
  }

  async function removeItem(itemId: string) {
    setError(null);
    try {
      const res = await fetch(`/api/wishlists/${publicId}/items`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId }),
      });
      if (!res.ok) {
        setError(firstError(await res.json()));
      } else {
        setSelectedId(null);
        router.refresh();
      }
    } catch {
      setError("Network issue. Try again.");
    }
  }

  async function onCopy() {
    const ok = await copyLink(sharePath);
    setCopied(ok);
    if (ok) setTimeout(() => setCopied(false), 2000);
  }

  function boxState(item: OwnerViewItem): BoxState {
    if (!unwrapped) return "wrapped";
    return item.claimedBy ? "open" : "waiting";
  }

  return (
    <div className="space-y-8">
      {/* The tree */}
      <section className="rounded-3xl bg-gradient-to-b from-pine-dark to-pine p-5 text-cream shadow-xl ring-2 ring-gold/50">
        <ChristmasTree theme={theme} className="mx-auto h-60 w-48" />

        <div className="mt-3 flex flex-wrap justify-center gap-2" role="group" aria-label="Decorate your tree">
          {TREE_THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={theme === t.id}
              onClick={() => pickTheme(t.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-bold ${
                theme === t.id ? "bg-gold text-ink" : "bg-white/10 text-cream hover:bg-white/20"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <h2 className="mt-5 text-center font-display text-xl font-extrabold">
          {title} <span className="text-sm font-normal text-cream/60">({items.length}/{maxItems})</span>
        </h2>

        {items.length === 0 ? (
          <p className="mt-3 text-center text-cream/70">No boxes yet. Add your first gift below.</p>
        ) : (
          <div className="mt-6 flex flex-wrap justify-center gap-x-3 gap-y-6 border-t border-white/10 pt-8">
            {items.map((item, i) => (
              <GiftBox
                key={item.id}
                name={item.name}
                index={i}
                state={boxState(item)}
                selected={item.id === selectedId}
                onClick={() => setSelectedId(item.id === selectedId ? null : item.id)}
              />
            ))}
          </div>
        )}

        {selected && (
          <div className="animate-pop-in mt-6 rounded-2xl bg-cream p-5 text-ink">
            <div className="flex items-start justify-between gap-3">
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
                    View item
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeItem(selected.id)}
                aria-label={`Remove ${selected.name}`}
                className="rounded-md p-2 text-ink/50 hover:bg-santa/10 hover:text-santa"
              >
                <Trash2 aria-hidden className="h-5 w-5" />
              </button>
            </div>

            {unwrapped &&
              (selected.claimedBy ? (
                <div className="mt-4 rounded-xl bg-white p-4 ring-2 ring-gold">
                  <p className="text-sm font-semibold text-santa">🎁 From {selected.claimedBy}</p>
                  {selected.giftTag && <p className="mt-2 font-display text-lg font-bold leading-snug">{selected.giftTag}</p>}
                  {selected.claimNote && (
                    <p className="mt-3 text-sm text-ink/80">
                      <span className="font-semibold text-pine">Their note:</span> {selected.claimNote}
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-4 rounded-xl bg-white p-4 text-sm text-ink/70">Nobody picked this one yet.</p>
              ))}
          </div>
        )}
      </section>

      {/* Unwrap date */}
      <section className="rounded-2xl border-2 border-gold bg-white p-5">
        <h2 className="text-lg font-bold text-pine">{unwrapped ? "🎁 It's unwrapping time!" : "When do you unwrap?"}</h2>
        {unwrapped ? (
          <p className="mt-1 text-sm text-ink/70">Tap a box above to open it and see who picked it.</p>
        ) : (
          <>
            <p className="mt-1 text-sm text-ink/70">
              {unwrapLabel
                ? `Until ${unwrapLabel}, who picked what stays a secret. Then each box opens with a gift tag from Santa.`
                : "Until you pick a day, who picked what stays a secret. On that day, each box opens with a gift tag from Santa."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="ghost" className="border-2 border-pine/30 px-4 py-2 text-sm" onClick={() => saveSettings({ unwrapAt: nextMorning(12, 25) })}>
                Christmas morning
              </Button>
              <Button variant="ghost" className="border-2 border-pine/30 px-4 py-2 text-sm" onClick={() => saveSettings({ unwrapAt: nextMorning(1, 1) })}>
                New Year&apos;s morning
              </Button>
            </div>
            <form
              className="mt-3 flex flex-wrap items-end gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                const value = String(new FormData(e.currentTarget).get("when") ?? "");
                if (!value) return;
                await saveSettings({ unwrapAt: new Date(value).toISOString() });
              }}
            >
              <div>
                <label htmlFor="when" className="text-sm font-semibold text-pine">Or pick a date and time</label>
                <input id="when" name="when" type="datetime-local" className={inputClass} />
              </div>
              <Button type="submit" variant="ghost" className="border-2 border-pine/30 px-4 py-2 text-sm">
                Set
              </Button>
            </form>
            <p className="mt-2 text-xs text-ink/60">You can only move the date later, never earlier, so nobody can peek.</p>
          </>
        )}
      </section>

      {error && (
        <p role="alert" className="rounded-xl bg-santa/10 p-3 text-sm font-semibold text-santa-dark">
          {error}
        </p>
      )}

      {/* Share */}
      <section className="rounded-2xl border-2 border-gold bg-white p-5">
        <h2 className="text-lg font-bold text-pine">Share your tree</h2>
        <p className="mt-1 text-sm text-ink/70">
          Friends and family pick boxes and Santa wraps each one with a gift tag. You won&apos;t see who picked what until the unwrap day.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Button onClick={() => openWhatsApp(`This is my Christmas wish tree 🎄 Pick a gift for me:`, sharePath)}>
            <MessageCircle aria-hidden className="h-5 w-5" /> Share on WhatsApp
          </Button>
          <Button variant="ghost" className="border-2 border-pine/30" onClick={onCopy}>
            {copied ? <Check aria-hidden className="h-5 w-5" /> : <Copy aria-hidden className="h-5 w-5" />}
            {copied ? "Link copied" : "Copy link"}
          </Button>
        </div>
      </section>

      {/* Add a gift */}
      <form onSubmit={addItem} className="space-y-4 rounded-2xl bg-cream-deep p-5" noValidate>
        <h2 className="text-lg font-bold text-pine">Add a gift box</h2>
        <div>
          <label htmlFor="name" className="text-sm font-semibold text-pine">What do you want?</label>
          <input id="name" name="name" required maxLength={80} autoComplete="off" className={inputClass} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="price" className="text-sm font-semibold text-pine">Price in naira (optional)</label>
            <input id="price" name="price" type="number" inputMode="numeric" min={0} className={inputClass} />
          </div>
          <div>
            <label htmlFor="link" className="text-sm font-semibold text-pine">Link (optional)</label>
            <input id="link" name="link" type="url" placeholder="https://" maxLength={300} className={inputClass} />
          </div>
        </div>
        <div>
          <label htmlFor="note" className="text-sm font-semibold text-pine">Note (optional)</label>
          <input id="note" name="note" maxLength={160} placeholder="Size, colour, where to find it" className={inputClass} />
        </div>
        <Button type="submit" disabled={pending || full} className="w-full">
          {pending ? <Loader2 aria-hidden className="h-5 w-5 animate-spin" /> : <Plus aria-hidden className="h-5 w-5" />}
          {full ? "Tree is full" : "Add to my tree"}
        </Button>
      </form>
    </div>
  );
}