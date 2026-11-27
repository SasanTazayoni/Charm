import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";
import Home, { generateMetadata } from "./page";
import { homeMetadata } from "@/lib/siteMetadata";

const section = vi.hoisted(() => (name: string) => ({
  default: () => <div data-section={name} />,
}));

vi.mock("@/components/Navbar", () => section("Navbar"));
vi.mock("@/components/LanguageToggle", () => section("LanguageToggle"));
vi.mock("@/components/Hero", () => section("Hero"));
vi.mock("@/components/About", () => section("About"));
vi.mock("@/components/Divider", () => section("Divider"));
vi.mock("@/components/Pricing", () => section("Pricing"));
vi.mock("@/components/Gallery", () => section("Gallery"));
vi.mock("@/components/Contact", () => section("Contact"));
vi.mock("@/components/Footer", () => section("Footer"));
vi.mock("@/components/ScrollToTop", () => section("ScrollToTop"));

describe("Home page", () => {
  it.each([
    ["en", "English"],
    ["sr", "Serbian"],
  ] as const)("uses the %s URL to pick the %s metadata", async (lang, language) => {
    expect(await generateMetadata({ params: Promise.resolve({ lang }) })).toEqual(homeMetadata(language));
  });

  it("falls back to English metadata for an unknown language", async () => {
    expect(await generateMetadata({ params: Promise.resolve({ lang: "de" }) })).toEqual(homeMetadata("English"));
  });

  it("shows every section in order, with dividers between the main sections", () => {
    const { container } = render(<Home />);
    const order = [...container.querySelectorAll("[data-section]")].map((section) => section.getAttribute("data-section"));
    expect(order).toEqual([
      "Navbar",
      "LanguageToggle",
      "Hero",
      "About",
      "Divider",
      "Pricing",
      "Divider",
      "Gallery",
      "Divider",
      "Contact",
      "Footer",
      "ScrollToTop",
    ]);
  });
});
