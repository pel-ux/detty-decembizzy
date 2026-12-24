import type { TreeThemeId } from "@/features/wishlists/constants";

const PALETTES: Record<TreeThemeId, { tiers: [string, string, string]; ornaments: string[]; star: string; garland: string; lights: string }> = {
  classic: { tiers: ["#0b6b3a", "#0f7d44", "#0a5a30"], ornaments: ["#d90429", "#ffc83d", "#ffffff"], star: "#ffc83d", garland: "#ffc83d", lights: "#fff3b0" },
  gold: { tiers: ["#0a4f2c", "#0b6b3a", "#073d22"], ornaments: ["#ffc83d", "#f5b301", "#ffe082"], star: "#ffd54a", garland: "#ffe082", lights: "#ffe9a8" },
  snowy: { tiers: ["#2d6a4f", "#40916c", "#1b4332"], ornaments: ["#a9d2ec", "#ffffff", "#7fb3d5"], star: "#ffffff", garland: "#ffffff", lights: "#dff1ff" },
  candy: { tiers: ["#0b6b3a", "#12a150", "#0a5a30"], ornaments: ["#d90429", "#ffffff", "#ff6b81"], star: "#ff6b81", garland: "#ffd6dc", lights: "#ffd6dc" },
};

const ORNAMENTS: ReadonlyArray<readonly [number, number]> = [
  [100, 64], [86, 82], [114, 80], [82, 112], [118, 108], [100, 132], [66, 142], [134, 140],
  [60, 180], [100, 170], [140, 182], [40, 198], [84, 196], [122, 198], [160, 196],
];

const GARLANDS = ["M72 84 Q100 98 128 84", "M54 138 Q100 160 146 138", "M34 192 Q100 218 166 192"];

const LIGHTS: ReadonlyArray<readonly [number, number]> = [
  [72, 84], [86, 89], [100, 91], [114, 89], [128, 84],
  [54, 138], [77, 146], [100, 149], [123, 146], [146, 138],
  [34, 192], [67, 202], [100, 205], [133, 202], [166, 192],
];

export function ChristmasTree({ theme, className }: { theme: TreeThemeId; className?: string }) {
  const p = PALETTES[theme];
  return (
    <svg viewBox="0 0 200 240" className={className} role="img" aria-label="A decorated Christmas tree">
      <ellipse cx="100" cy="232" rx="72" ry="6" fill="rgba(0,0,0,0.18)" />
      <rect x="88" y="206" width="24" height="24" rx="2" fill="#7b4a2a" />
      <polygon points="100,100 182,206 18,206" fill={p.tiers[2]} />
      <polygon points="100,62 160,150 40,150" fill={p.tiers[1]} />
      <polygon points="100,28 138,90 62,90" fill={p.tiers[0]} />
      {GARLANDS.map((d) => (
        <path key={d} d={d} fill="none" stroke={p.garland} strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
      ))}
      {ORNAMENTS.map(([x, y], i) => (
        <circle key={`o${i}`} cx={x} cy={y} r="5" fill={p.ornaments[i % p.ornaments.length]} stroke="rgba(0,0,0,0.2)" strokeWidth="0.8" />
      ))}
      {LIGHTS.map(([x, y], i) => (
        <circle
          key={`l${i}`}
          cx={x}
          cy={y}
          r="2.4"
          fill={p.lights}
          className="motion-safe:animate-pulse"
          style={{ animationDelay: `${(i % 5) * 0.35}s` }}
        />
      ))}
      <polygon
        points="100,8 105,22 120,22 108,31 112,46 100,37 88,46 92,31 80,22 95,22"
        fill={p.star}
        stroke="rgba(0,0,0,0.15)"
        strokeWidth="0.8"
      />
    </svg>
  );
}