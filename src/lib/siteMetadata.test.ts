import { describe, it, expect } from "vitest";
import { baseMetadata, homeMetadata } from "./siteMetadata";
import { translations as tr } from "@/constants/translations";

const SITE_URL = "https://charm-nail-salon.vercel.app/";

describe("baseMetadata", () => {
  it("resolves relative URLs against the live site", () => {
    expect(baseMetadata.metadataBase?.toString()).toBe(SITE_URL);
  });

  it("does not set robots rules, so 404 and admin pages can mark themselves noindex", () => {
    expect(baseMetadata.robots).toBeUndefined();
  });

  it("does not set a canonical URL that every page would inherit", () => {
    expect(baseMetadata.alternates).toBeUndefined();
  });

  it("shares the Open Graph image with every page", () => {
    expect(baseMetadata.openGraph?.images).toEqual([
      expect.objectContaining({ url: "/og-image.png", width: 1200, height: 630 }),
    ]);
  });
});

describe("homeMetadata", () => {
  it.each([
    ["English", "/", "en_US", "sr_BA"],
    ["Serbian", "/sr", "sr_BA", "en_US"],
  ] as const)("describes the %s home page at its own URL", (language, url, locale, alternateLocale) => {
    const metadata = homeMetadata(language);

    expect(metadata.title).toBe(tr.meta.title[language]);
    expect(metadata.description).toBe(tr.meta.description[language]);
    expect(metadata.alternates?.canonical).toBe(url);
    expect(metadata.openGraph).toMatchObject({
      url,
      locale,
      alternateLocale: [alternateLocale],
      title: metadata.title,
      description: metadata.description,
    });
  });

  it.each(["English", "Serbian"] as const)("keeps the %s title and description within search-result lengths", (language) => {
    const { title, description } = homeMetadata(language);
    expect(String(title).length).toBeGreaterThanOrEqual(50);
    expect(String(title).length).toBeLessThanOrEqual(60);
    expect(String(description).length).toBeGreaterThanOrEqual(120);
    expect(String(description).length).toBeLessThanOrEqual(160);
  });

  it("links every language version to every other, with English as the default", () => {
    const expectedLanguages = { en: "/", sr: "/sr", "x-default": "/" };
    expect(homeMetadata("English").alternates?.languages).toEqual(expectedLanguages);
    expect(homeMetadata("Serbian").alternates?.languages).toEqual(expectedLanguages);
  });

  it("keeps the shared Open Graph image when it replaces the base Open Graph data", () => {
    expect(homeMetadata("Serbian").openGraph?.images).toEqual(baseMetadata.openGraph?.images);
  });
});
