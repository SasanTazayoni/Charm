import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PHONE, INSTAGRAM_URL } from "@/constants/contact";
import { LanguageProvider } from "@/context/LanguageContext";
import { HTML_LANG, LOCALES, isLocale, languageFromLocale } from "@/lib/i18n";
import { baseMetadata } from "@/lib/siteMetadata";
import { fontClassNames } from "@/lib/fonts";
import "../globals.css";

type Props = {
  children: ReactNode;
  params: Promise<{ lang: string }>;
};

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

async function languageFromParams(params: Props["params"]) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return languageFromLocale(lang);
}

export const metadata: Metadata = baseMetadata;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "BeautySalon",
  name: "Charm",
  description:
    "Professional nail artist based in Bijeljina, Bosnia & Herzegovina, specialising in nail art, gel nails, and manicure.",
  telephone: PHONE,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Trnjaci Glavna",
    addressLocality: "Bijeljina",
    addressCountry: "BA",
  },
  sameAs: [INSTAGRAM_URL],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Nail Services",
    itemListElement: [
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Nail Art" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Gel Nails" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Gel Lac" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Manicure" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Acrylic Nails" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Rubber Base" } },
    ],
  },
};

export default async function RootLayout({ children, params }: Props) {
  const language = await languageFromParams(params);

  return (
    <html lang={HTML_LANG[language]}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${fontClassNames} antialiased`}
      >
        <LanguageProvider language={language}>{children}</LanguageProvider>
      </body>
    </html>
  );
}
