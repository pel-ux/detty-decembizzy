import Link from "next/link";
import { getCurrentUser, isAuthConfigured } from "@/lib/supabase/auth-server";
import { getOwnerInfo, pathFor, type AccountKind } from "@/features/account/queries";
import { ClaimButton } from "./claim-button";
import { SignInButton } from "./sign-in-button";

/** Shown to the creator on their own preview, wishlist or Secret Santa page. */
export async function AccountBanner({ kind, publicId }: { kind: AccountKind; publicId: string }) {
  if (!isAuthConfigured()) return null;

  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="mb-6 rounded-2xl bg-cream-deep p-4">
        <p className="text-sm font-semibold text-pine">Sign in to keep track of this and your purchases.</p>
        <p className="mt-1 text-sm text-ink/70">
          Optional. You&apos;ll find it later under &ldquo;My stuff&rdquo; on any phone.
        </p>
        <div className="mt-3">
          <SignInButton next={pathFor(kind, publicId)} label="Sign in with Google" />
        </div>
      </div>
    );
  }

  const info = await getOwnerInfo(kind, publicId);
  if (!info) return null;
  if (info.ownerUserId === user.id) {
    return (
      <p className="mb-6 rounded-2xl bg-cream-deep p-4 text-sm font-semibold text-pine">
        Saved to your account ✓{" "}
        <Link href="/account" className="underline">
          My stuff
        </Link>
      </p>
    );
  }
  if (info.ownerUserId === null) return <ClaimButton kind={kind} publicId={publicId} />;
  return null; // belongs to another account: show nothing
}