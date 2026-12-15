import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/menu", "/reservar", "/aviso-de-privacidad"].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === "/aviso-de-privacidad" ? "yearly" : "weekly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
