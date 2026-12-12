/**
 * Client-side helpers. Links use the public site address when it's set, so a link made on a
 * preview or generated URL still works for the people you send it to.
 */
function siteBase(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  return configured && configured.length > 0 ? configured : window.location.origin;
}

export function openWhatsApp(text: string, path: string) {
  const url = `${siteBase()}${path}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank", "noopener,noreferrer");
}

export async function copyLink(path: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(`${siteBase()}${path}`);
    return true;
  } catch {
    return false;
  }
}