import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import CascadeLink from "./CascadeLink";

vi.mock("next/link", () => ({
  default: ({ children, ...props }: React.ComponentProps<"a">) => <a {...props}>{children}</a>,
}));

const setSize = (width: number, height: number) => {
  Object.defineProperty(HTMLElement.prototype, "offsetWidth", { configurable: true, get: () => width });
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", { configurable: true, get: () => height });
};

describe("CascadeLink", () => {
  it("renders a link to the given address with the button styling", () => {
    render(
      <CascadeLink href="/sr" lang="sr-Latn" variant="pink-outline" className="pink-outline-button">
        Nazad
      </CascadeLink>,
    );
    const link = screen.getByRole("link", { name: "Nazad" });
    expect(link).toHaveAttribute("href", "/sr");
    expect(link).toHaveAttribute("lang", "sr-Latn");
    expect(link).toHaveClass("cascade-button", "pink-outline-button");
    expect(link.querySelector(".cascade-button-content")).toHaveTextContent("Nazad");
  });

  it("works without an extra class", () => {
    render(<CascadeLink href="/" variant="gold">Home</CascadeLink>);
    expect(screen.getByRole("link", { name: "Home" }).className.trim()).toBe("cascade-button");
  });

  describe("cascade effect", () => {
    beforeEach(() => setSize(100, 30));
    afterEach(() => setSize(0, 0));

    it("adds the hover squares inside the link", () => {
      render(<CascadeLink href="/" variant="gold">Home</CascadeLink>);
      const link = screen.getByRole("link", { name: "Home" });
      expect(link.querySelectorAll(".cascade-square")).toHaveLength(120);
    });

    it("reveals squares when the pointer moves over the link", () => {
      render(<CascadeLink href="/" variant="gold">Home</CascadeLink>);
      const link = screen.getByRole("link", { name: "Home" });
      fireEvent.mouseEnter(link, { clientX: 0, clientY: 0 });
      expect(link.querySelector<HTMLElement>(".cascade-square")?.style.opacity).toBe("0");
    });
  });
});
