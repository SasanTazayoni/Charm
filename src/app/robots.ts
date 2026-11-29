import type { MetadataRoute } from "next";
import { SITE_URL } from "@/constants/site";
import { LANGUAGES, localizedPath } from "@/lib/i18n";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: LANGUAGES.map((language) => localizedPath(language, "/admin")),
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
