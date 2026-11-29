import type { MetadataRoute } from "next";
import { translations as tr } from "@/constants/translations";
import { BRAND_NAME, SITE_NAME, THEME_COLOR } from "@/constants/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND_NAME,
    short_name: SITE_NAME,
    description: tr.meta.description.English,
    lang: "en",
    start_url: "/",
    display: "standalone",
    background_color: THEME_COLOR,
    theme_color: THEME_COLOR,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
