import { renderIcon } from "@/lib/pwa-icon";

export async function GET(req: Request, { params }: { params: Promise<{ size: string }> }) {
  const { size } = await params;
  const px = size === "192" ? 192 : size === "512" ? 512 : null;
  if (!px) return new Response("Not found", { status: 404 });
  const maskable = new URL(req.url).searchParams.get("maskable") === "1";
  return renderIcon(px, maskable);
}