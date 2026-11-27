import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import RootLayout, { generateStaticParams, metadata } from "./layout";
import { useLanguage } from "@/context/LanguageContext";
import { baseMetadata } from "@/lib/siteMetadata";

vi.mock("@/lib/fonts", () => ({ fontClassNames: "test-fonts" }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

function LanguageProbe() {
  const { language } = useLanguage();
  return <p id="probe">{language}</p>;
}

const renderLayout = async (lang: string) => {
  const element = await RootLayout({ children: <LanguageProbe />, params: Promise.resolve({ lang }) });
  return new DOMParser().parseFromString(renderToStaticMarkup(element), "text/html");
};

describe("RootLayout", () => {
  it("builds exactly the English and Serbian versions", () => {
    expect(generateStaticParams()).toEqual([{ lang: "en" }, { lang: "sr" }]);
  });

  it("uses the shared base metadata", () => {
    expect(metadata).toBe(baseMetadata);
  });

  it.each([
    ["en", "en", "English"],
    ["sr", "sr-Latn", "Serbian"],
  ])("renders /%s with lang=%j and gives its pages the %s language", async (lang, htmlLang, language) => {
    const doc = await renderLayout(lang);
    expect(doc.documentElement.getAttribute("lang")).toBe(htmlLang);
    expect(doc.getElementById("probe")?.textContent).toBe(language);
  });

  it("applies the site fonts to the body", async () => {
    const doc = await renderLayout("en");
    expect(doc.body.className).toContain("test-fonts");
  });

  it("includes the business details for search engines", async () => {
    const doc = await renderLayout("sr");
    const script = doc.querySelector('script[type="application/ld+json"]');
    const data = JSON.parse(script?.textContent ?? "{}");
    expect(data).toMatchObject({ "@type": "BeautySalon", name: "Charm", address: { addressLocality: "Bijeljina" } });
  });

  it("refuses an unknown language", async () => {
    await expect(renderLayout("de")).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
