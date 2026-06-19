import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DB Tycoon",
    short_name: "DB Tycoon",
    description:
      "A local-first PWA game for learning schema design, SQL joins, and indexing.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0b1117",
    theme_color: "#0f766e",
    orientation: "any",
    categories: ["education", "developer", "productivity"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/maskable-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Continue Mission",
        short_name: "Continue",
        url: "/levels",
        icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
      },
    ],
  };
}
