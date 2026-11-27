import type { Metadata } from "next";
import { translations as tr } from "@/constants/translations";
import {
  DEFAULT_LANGUAGE,
  LANGUAGES,
  OPEN_GRAPH_LOCALE,
  localeFromLanguage,
  localizedPath,
  type Language,
} from "@/lib/i18n";

const OPEN_GRAPH_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Charm - Professional Nail Artist",
};

export const baseMetadata: Metadata = {
  metadataBase: new URL("https://charm-nail-salon.vercel.app"),
  title: "Charm",
  keywords: [
    "Charm",
    "Charm by Mirjana",
    "Charm nail salon",
    "Mirjana Vuković",
    "nail artist Bijeljina",
    "nail salon Bijeljina",
    "professional nail artist",
    "nail art Bosnia",
    "nail artist Bosnia Herzegovina",
    "Bijeljina",
    "Bosnia Herzegovina",
    "Republika Srpska",
    "nail art",
    "gel nails",
    "gel lac",
    "gel manicure",
    "acrylic nails",
    "manicure",
    "custom nail art",
    "nail designs",
    "nail technician",
    "nail artist",
    "beauty salon Bijeljina",
    "nokti Bijeljina",
    "manikir Bijeljina",
    "gel nokti",
    "uljepšavanje nokti",
  ],
  authors: [{ name: "Mirjana Vuković Đorđić" }],
  creator: "Mirjana Vuković Đorđić",
  openGraph: {
    type: "website",
    siteName: "Charm",
    images: [OPEN_GRAPH_IMAGE],
  },
};

export function homeMetadata(language: Language): Metadata {
  const title = `Charm | ${tr.hero.subtitle[language]}`;
  const description = tr.meta.description[language];
  const url = localizedPath(language, "/");

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        ...Object.fromEntries(
          LANGUAGES.map((alternate) => [localeFromLanguage(alternate), localizedPath(alternate, "/")]),
        ),
        "x-default": localizedPath(DEFAULT_LANGUAGE, "/"),
      },
    },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: "Charm",
      locale: OPEN_GRAPH_LOCALE[language],
      alternateLocale: LANGUAGES.filter((other) => other !== language).map((other) => OPEN_GRAPH_LOCALE[other]),
      images: [OPEN_GRAPH_IMAGE],
    },
  };
}
