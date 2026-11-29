import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import GlobalNotFound from "./global-not-found";
import { translations as tr } from "@/constants/translations";

vi.mock("@/lib/fonts", () => ({ fontClassNames: "" }));
vi.mock("next/link", () => ({
  default: ({ children, ...props }: React.ComponentProps<"a">) => <a {...props}>{children}</a>,
}));

const page = () => {
  const html = renderToStaticMarkup(<GlobalNotFound />);
  return new DOMParser().parseFromString(html, "text/html");
};

describe("GlobalNotFound", () => {
  it("is a complete English document", () => {
    expect(page().documentElement.getAttribute("lang")).toBe("en");
  });

  it("explains the problem in English with a single main heading", () => {
    const doc = page();
    const headings = doc.querySelectorAll("h1");
    expect(headings).toHaveLength(1);
    expect(headings[0]?.textContent).toBe(tr.notFound.heading.English);
    expect(doc.body.textContent).toContain(tr.notFound.text.English);
  });

  it("repeats the message in Serbian, marked as Serbian for screen readers", () => {
    const serbian = page().querySelector('[lang="sr-Latn"]');
    expect(serbian?.textContent).toContain(tr.notFound.heading.Serbian);
    expect(serbian?.textContent).toContain(tr.notFound.text.Serbian);
  });

  it("links to both home pages", () => {
    const links = [...page().querySelectorAll("a")];
    const english = links.find((link) => link.textContent === tr.notFound.button.English);
    const serbian = links.find((link) => link.textContent === tr.notFound.button.Serbian);
    expect(english?.getAttribute("href")).toBe("/");
    expect(serbian?.getAttribute("href")).toBe("/sr");
    expect(serbian?.getAttribute("lang")).toBe("sr-Latn");
  });

  it("makes the home links real links styled as buttons, with no button nested inside", () => {
    const doc = page();
    expect(doc.querySelectorAll("a button")).toHaveLength(0);
    expect(doc.querySelectorAll("a.cascade-button.not-found-button")).toHaveLength(2);
  });
});
