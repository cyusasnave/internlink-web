import type { MetadataRoute } from "next";

/** Lets students and companies add InternLink to their home screen and open it like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UR InternLink",
    short_name: "InternLink",
    description: "ICT internships for School of ICT students at the University of Rwanda.",
    start_url: "/login",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#F7F7F7",
    theme_color: "#1B2126",
    lang: "en",
    categories: ["education", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Find internships", url: "/student/internships" },
      { name: "My applications", url: "/student/applications" },
      { name: "Messages", url: "/student/messages" },
    ],
  };
}
