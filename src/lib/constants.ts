export const BRAND = {
  name: "Detty Decembizzy",
  tagline: "Your Christmas. Your Vibe. Santa's Watching.",
  description:
    "Create a funny, personalised Christmas surprise from Nigerian Santa and share it with one link.",
  // PLACEHOLDER: replace with a real inbox before launch.
  contactEmail: "hello@dettydecembizzy.com",
} as const;

export const ROUTES = {
  home: "/",
  create: "/create",
  wishlistNew: "/wishlist/new",
  secretSantaNew: "/secret-santa/new",
  privacy: "/privacy",
  terms: "/terms",
} as const;

export const NAV_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "/secret-santa/new", label: "Secret Santa" },
  { href: "/wishlist/new", label: "Secret Wishlist" },
  { href: "#pricing", label: "Free vs Premium" },
  { href: "#faq", label: "FAQ" },
] as const;