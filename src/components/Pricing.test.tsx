import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import Pricing from "./Pricing";
import { LanguageProvider, type Language } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";

const renderPricing = (language: Language = "English") =>
  render(
    <LanguageProvider language={language}>
      <Pricing />
    </LanguageProvider>,
  );

const optimised = (path: string) => `url=${encodeURIComponent(path)}`;

describe("Pricing", () => {
  it.each(["English", "Serbian"] as const)("shows the %s price list image, with the phone version only on narrow screens", (language) => {
    const { container } = renderPricing(language);
    const source = container.querySelector("picture source");
    const image = container.querySelector("picture img");

    expect(source).toHaveAttribute("media", "(max-width: 428px)");
    expect(source?.getAttribute("srcset")).toContain(optimised(tr.pricing.imageSrcSmall[language]));
    expect(image?.getAttribute("src")).toContain(optimised(tr.pricing.imageSrcLarge[language]));
    expect(image?.getAttribute("srcset")).not.toContain("small");
  });

  it("gives both images their own size so the page does not jump while they load", () => {
    const { container } = renderPricing();
    expect(container.querySelector("picture source")).toHaveAttribute("width", "428");
    expect(container.querySelector("picture source")).toHaveAttribute("height", "620");
    expect(container.querySelector("picture img")).toHaveAttribute("width", "480");
    expect(container.querySelector("picture img")).toHaveAttribute("height", "600");
  });

  it("lets the browser choose the image from the server-rendered HTML, so phones download only one", () => {
    const html = renderToStaticMarkup(<LanguageProvider><Pricing /></LanguageProvider>);
    expect(html).toContain('<source media="(max-width: 428px)"');
    expect(html).toContain(optimised("/pricing-small.png"));
    expect(html).toContain(optimised("/pricing.jpg"));
  });

  it.each(["English", "Serbian"] as const)("lists every price as text in %s for screen readers and search engines", (language) => {
    renderPricing(language);
    expect(screen.getByRole("heading", { name: tr.pricing.category[language] })).toBeInTheDocument();
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual(
      tr.pricing.services.map(({ name, price }) => `${name[language]}: ${price} KM`),
    );
  });

  it("hides the image from screen readers, since the text list already gives the prices", () => {
    const { container } = renderPricing();
    expect(container.querySelector("picture img")).toHaveAttribute("alt", "");
  });
});
