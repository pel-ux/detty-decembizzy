import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type CredentialResponse = { credential: string };

type GoogleIdApi = {
  initialize: (config: {
    client_id: string;
    callback: (response: CredentialResponse) => void;
    nonce?: string;
    itp_support?: boolean;
    use_fedcm_for_prompt?: boolean;
  }) => void;
  renderButton: (element: HTMLElement, options: Record<string, string | number>) => void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdApi } };
  }
}

const errorListeners = new Set<(message: string) => void>();

export function onGoogleError(listener: (message: string) => void): () => void {
  errorListeners.add(listener);
  return () => {
    errorListeners.delete(listener);
  };
}

function randomNonce(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

let initPromise: Promise<GoogleIdApi> | null = null;

/**
 * Google must be initialised exactly once per page, even if several sign-in buttons are on screen,
 * so the nonce Google signs always matches the one we hand to Supabase.
 */
export function ensureGoogleIdentity(clientId: string): Promise<GoogleIdApi> {
  if (!initPromise) {
    initPromise = (async () => {
      const api = window.google?.accounts.id;
      if (!api) throw new Error("Google script not ready");

      const raw = randomNonce();
      const hashed = await sha256Hex(raw); // Google gets the hash, Supabase gets the original

      api.initialize({
        client_id: clientId,
        nonce: hashed,
        itp_support: true,
        use_fedcm_for_prompt: true,
        callback: async (response) => {
          try {
            const { error } = await createSupabaseBrowserClient().auth.signInWithIdToken({
              provider: "google",
              token: response.credential,
              nonce: raw,
            });
            if (error) throw error;
            // Home page: go to the dashboard. Anywhere else: stay on the same page.
            const { pathname, search } = window.location;
            window.location.assign(pathname === "/" ? "/account" : `${pathname}${search}`);
          } catch {
            errorListeners.forEach((fn) => fn("Sign-in failed. Please try again."));
          }
        },
      });
      return api;
    })().catch((err) => {
      initPromise = null; // allow a retry if the script failed to load
      throw err;
    });
  }
  return initPromise;
}