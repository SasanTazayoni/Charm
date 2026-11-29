import { describe, it, expect } from "vitest";
import sitemap from "./sitemap";

const SITE = "https://charm-nail-salon.vercel.app";

describe("sitemap", () => {
  it("lists the English and Serbian home pages", () => {
    expect(sitemap().map((entry) => entry.url)).toEqual([SITE, `${SITE}/sr`]);
  });

  it("links each page to its other language, with English as the default", () => {
    for (const entry of sitemap()) {
      expect(entry.alternates?.languages).toEqual({ en: SITE, sr: `${SITE}/sr`, "x-default": SITE });
    }
  });

  it("leaves out the admin pages", () => {
    expect(sitemap().some((entry) => entry.url.includes("/admin"))).toBe(false);
  });
});
