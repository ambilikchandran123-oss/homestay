import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Aveariah Homestay — Rooms in Varkala",
    short_name: "Aveariah",
    description:
      "Peaceful AC & Non-AC rooms in Varkala, Kerala with direct phone and WhatsApp enquiry.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F4EC",
    theme_color: "#153C50",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
