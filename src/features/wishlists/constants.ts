export const TREE_THEME_IDS = ["classic", "gold", "snowy", "candy"] as const;
export type TreeThemeId = (typeof TREE_THEME_IDS)[number];

export const TREE_THEMES: ReadonlyArray<{ id: TreeThemeId; label: string }> = [
  { id: "classic", label: "Classic" },
  { id: "gold", label: "Gold" },
  { id: "snowy", label: "Snowy" },
  { id: "candy", label: "Candy" },
];

export const GIFT_TAG_VIBES = [
  { id: "funny", label: "Funny" },
  { id: "wholesome", label: "Wholesome" },
  { id: "mysterious", label: "Mysterious" },
] as const;
export type GiftTagVibe = (typeof GIFT_TAG_VIBES)[number]["id"];