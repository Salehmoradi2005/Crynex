
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Crynex",
    short_name: "Crynex",
    description: "Crypto market tracker",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#000000ff",
    theme_color: "#000000ff",
    icons: [
      {
        src: "/icons/logo-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/logo-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
