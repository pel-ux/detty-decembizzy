export const PREMIUM_THEME_IDS = ["gold", "owambe", "midnight", "festive"] as const;
export type PremiumThemeId = (typeof PREMIUM_THEME_IDS)[number];
export type CardThemeId = "classic" | PremiumThemeId;

export const PREMIUM_THEMES: ReadonlyArray<{ id: PremiumThemeId; label: string }> = [
  { id: "gold", label: "Gold" },
  { id: "owambe", label: "Owambe" },
  { id: "midnight", label: "Midnight" },
  { id: "festive", label: "Festive" },
];

type ThemeStyle = {
  card: string;
  heading: string;
  note: string;
  noteTitle: string;
  footer: string;
  chip: string;
  sparkle: string;
};

export const THEME_STYLES: Record<CardThemeId, ThemeStyle> = {
  classic: {
    card: "border-gold bg-cream text-ink",
    heading: "text-pine",
    note: "bg-cream-deep",
    noteTitle: "text-pine",
    footer: "border-pine/30 text-ink/70",
    chip: "bg-santa text-white",
    sparkle: "text-gold",
  },
  gold: {
    card: "border-gold bg-gradient-to-br from-cream via-white to-cream-deep text-ink ring-4 ring-gold/50",
    heading: "text-pine",
    note: "bg-cream-deep",
    noteTitle: "text-pine",
    footer: "border-pine/30 text-ink/70",
    chip: "bg-santa text-white",
    sparkle: "text-gold",
  },
  owambe: {
    card: "border-gold bg-gradient-to-br from-berry via-santa-dark to-berry text-cream ring-4 ring-gold/70",
    heading: "text-gold",
    note: "bg-black/25 text-cream",
    noteTitle: "text-gold",
    footer: "border-gold/40 text-cream/80",
    chip: "bg-gold text-ink",
    sparkle: "text-gold",
  },
  midnight: {
    card: "border-gold/60 bg-gradient-to-br from-pine-dark via-ink to-pine-dark text-cream ring-2 ring-gold/40",
    heading: "text-gold",
    note: "bg-white/10 text-cream",
    noteTitle: "text-gold",
    footer: "border-cream/30 text-cream/75",
    chip: "bg-santa text-white",
    sparkle: "text-gold",
  },
  festive: {
    card: "border-santa bg-[repeating-linear-gradient(45deg,#ffffff_0px,#ffffff_14px,#ffecec_14px,#ffecec_28px)] text-ink ring-4 ring-santa/30",
    heading: "text-santa-dark",
    note: "bg-white/90",
    noteTitle: "text-santa-dark",
    footer: "border-santa/30 text-ink/70",
    chip: "bg-pine text-white",
    sparkle: "text-santa",
  },
};