"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "dd_install_dismissed";
const DISMISS_MS = 14 * 24 * 60 * 60 * 1000;

export function InstallPrompt() {
  const [deferred, setDeferred] = useState<InstallEvent | null>(null);
  const [iosHelp, setIosHelp] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return; // already installed

    try {
      const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) ?? 0);
      if (Date.now() - dismissedAt < DISMISS_MS) return;
    } catch {
      /* storage unavailable: show anyway */
    }

    // Android / desktop Chrome: the browser tells us when the app can be installed.
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as InstallEvent);
      setVisible(true);
    };
    const onInstalled = () => setVisible(false);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    // iPhone has no install event, so show a short how-to after a few seconds.
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
      timer = setTimeout(() => {
        setIosHelp(true);
        setVisible(true);
      }, 8000);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      if (timer) clearTimeout(timer);
    };
  }, []);

  function dismiss() {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
  }

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Add to home screen"
      className="fixed bottom-4 left-24 right-4 z-50 rounded-2xl bg-white p-4 shadow-xl ring-1 ring-pine/20 md:left-1/2 md:right-auto md:w-96 md:-translate-x-1/2"
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss"
        className="absolute right-2 top-2 rounded p-1 text-ink/50 hover:text-ink"
      >
        <X aria-hidden className="h-4 w-4" />
      </button>
      <p className="pr-6 text-sm font-bold text-pine">Add Detty Decembizzy to your home screen</p>
      {deferred ? (
        <Button className="mt-3 w-full px-4 py-2 text-sm" onClick={install}>
          <Download aria-hidden className="h-4 w-4" /> Install
        </Button>
      ) : (
        iosHelp && (
          <p className="mt-2 text-sm text-ink/75">
            Tap the <Share aria-hidden className="inline h-4 w-4 align-text-bottom" /> Share button, then{" "}
            <strong>Add to Home Screen</strong>.
          </p>
        )
      )}
    </div>
  );
}