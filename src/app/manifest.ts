import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Detty Decembizzy",
    short_name: "Decembizzy",
    description: "Funny Christmas surprises from Nigerian Santa.",
    start_url: "/",
    display: "standalone",
    background_color: "#fff6e0",
    theme_color: "#053d22",
    icons: [
      { src: "/pwa-icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512?maskable=1", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}