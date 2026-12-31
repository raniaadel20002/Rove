import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ROVE Egypt — Go beyond the ordinary.",
    short_name: "ROVE Egypt",
    description:
      "Discover Egypt through handpicked experiences, Red Sea adventures, and journeys worth remembering with ROVE Egypt.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#182321",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
