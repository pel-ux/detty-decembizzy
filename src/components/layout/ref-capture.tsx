"use client";

import { useEffect } from "react";

/** Remembers a creator link like /?ref=TOLU20 so checkout can pre-fill the code. */
export function RefCapture() {
  useEffect(() => {
    try {
      const ref = new URLSearchParams(window.location.search).get("ref")?.trim().toUpperCase();
      if (ref && /^[A-Z0-9]{3,24}$/.test(ref)) localStorage.setItem("dd_ref", ref);
    } catch {
      /* storage unavailable: nothing to do */
    }
  }, []);
  return null;
}