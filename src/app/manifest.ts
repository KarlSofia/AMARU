import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Amaru Restaurant & Bar",
    short_name: "Amaru",
    description: "Speakeasy de cortes a la ceniza y coctelería de autor en San Pedro Garza García.",
    start_url: "/",
    display: "browser",
    background_color: "#0b0a09",
    theme_color: "#0b0a09",
    lang: "es-MX",
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/apple-icon", type: "image/png", sizes: "180x180" },
    ],
  };
}
