import type { MetadataRoute } from "next";
import { SITE_URL } from "@/constants/site";
import { DEFAULT_LANGUAGE, LANGUAGES, localeFromLanguage, localizedPath } from "@/lib/i18n";

function absoluteUrl(path: string) {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const homePages = Object.fromEntries(
    LANGUAGES.map((language) => [localeFromLanguage(language), absoluteUrl(localizedPath(language, "/"))]),
  );
  const languages = { ...homePages, "x-default": absoluteUrl(localizedPath(DEFAULT_LANGUAGE, "/")) };

  return LANGUAGES.map((language) => ({
    url: absoluteUrl(localizedPath(language, "/")),
    alternates: { languages },
  }));
}
