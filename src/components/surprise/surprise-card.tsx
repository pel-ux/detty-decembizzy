import { Sparkles } from "lucide-react";
import { VIBES, type VibeId } from "@/features/surprise-creator/vibes";
import { THEME_STYLES, type PremiumThemeId } from "@/features/surprise-creator/themes";

export type SurpriseCardProps = {
  recipientName: string;
  message: string;
  vibe: VibeId;
  senderName?: string | null;
  customMessage?: string | null;
  premium?: boolean;
  theme?: PremiumThemeId;
};

/** All text is rendered as React text nodes (auto-escaped); never use dangerouslySetInnerHTML here. */
export function SurpriseCard({
  recipientName,
  message,
  vibe,
  senderName,
  customMessage,
  premium,
  theme,
}: SurpriseCardProps) {
  const vibeLabel = VIBES.find((v) => v.id === vibe)?.label ?? "";
  // Free surprises are always classic; the theme only applies once Premium is paid.
  const style = THEME_STYLES[premium ? (theme ?? "gold") : "classic"];

  return (
    <article className={`rounded-3xl border-4 p-6 text-left shadow-2xl ${style.card}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${style.chip}`}>
            {vibeLabel}
          </span>
          {premium && (
            <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink">
              Premium ✦
            </span>
          )}
        </div>
        <Sparkles aria-hidden className={`h-5 w-5 animate-twinkle ${style.sparkle}`} />
      </div>
      <p className={`mt-6 text-sm font-semibold ${style.heading}`}>For {recipientName} 🎅🏾</p>
      <p className="mt-2 font-display text-xl font-bold leading-snug">{message}</p>
      {customMessage && (
        <div className={`mt-5 rounded-xl p-4 text-sm leading-relaxed ${style.note}`}>
          <p className={`font-semibold ${style.noteTitle}`}>A personal note</p>
          <p className="mt-1 whitespace-pre-line">{customMessage}</p>
        </div>
      )}
      <p className={`mt-6 border-t border-dashed pt-4 text-sm ${style.footer}`}>
        From: {senderName || "Someone who knows you"}
      </p>
    </article>
  );
}