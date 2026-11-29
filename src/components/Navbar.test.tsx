import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import Navbar, { MOBILE_NAV_QUERY } from "./Navbar";
import { LanguageProvider, type Language } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";

vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => <img alt={alt} />,
}));
vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: { children: ReactNode; href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

let intersectionCallback: IntersectionObserverCallback | null = null;
let observe: ReturnType<typeof vi.fn>;
let mobileNavMatches = true;
let mediaListener: (() => void) | undefined;

const renderNavbar = (language: Language = "English") =>
  render(
    <LanguageProvider language={language}>
      <Navbar />
      <button>Outside the navbar</button>
    </LanguageProvider>,
  );

const menuButton = () => document.querySelector(".navbar-hamburger") as HTMLButtonElement;
const mobileMenu = () => document.getElementById("mobile-menu");
const withinMobileMenu = () => {
  const menu = mobileMenu();
  if (!menu) throw new Error("The mobile menu is not open");
  return within(menu);
};
const mobileMenuLink = (name: string) => withinMobileMenu().getByRole("link", { name });
const openMenu = () => userEvent.click(screen.getByRole("button", { name: tr.navbar.openMenu.English }));
const intersect = (id: string, isIntersecting: boolean) =>
  act(() => {
    intersectionCallback?.(
      [{ isIntersecting, target: { id } }] as unknown as IntersectionObserverEntry[],
      {} as IntersectionObserver,
    );
  });

describe("Navbar", () => {
  beforeEach(() => {
    intersectionCallback = null;
    mobileNavMatches = true;
    mediaListener = undefined;
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => callback(0));
    observe = vi.fn();
    window.IntersectionObserver = class {
      observe = observe;
      disconnect = vi.fn();
      constructor(callback: IntersectionObserverCallback) {
        intersectionCallback = callback;
      }
    } as unknown as typeof IntersectionObserver;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      get matches() {
        return query === MOBILE_NAV_QUERY && mobileNavMatches;
      },
      media: query,
      addEventListener: (_event: string, listener: () => void) => {
        mediaListener = listener;
      },
      removeEventListener: vi.fn(),
    }));
  });

  describe("links", () => {
    it.each(["English", "Serbian"] as const)("shows the section links in %s", (language) => {
      renderNavbar(language);
      const nav = screen.getByRole("navigation", { name: tr.navbar.mainNavigation[language] });
      const labels = within(nav).getAllByRole("link").map((link) => link.textContent);
      expect(labels).toEqual([
        tr.navbar.about[language],
        tr.navbar.pricing[language],
        tr.navbar.gallery[language],
        tr.navbar.contact[language],
      ]);
    });

    it("links to the matching sections of the page", () => {
      renderNavbar();
      expect(screen.getByRole("link", { name: tr.navbar.gallery.English })).toHaveAttribute("href", "#gallery");
    });
  });

  describe("mobile menu", () => {
    it.each(["English", "Serbian"] as const)("has a %s menu button that says the menu is closed", (language) => {
      renderNavbar(language);
      const button = screen.getByRole("button", { name: tr.navbar.openMenu[language] });
      expect(button).toHaveAttribute("aria-expanded", "false");
      expect(button).toHaveAttribute("aria-controls", "mobile-menu");
      expect(mobileMenu()).toBeNull();
    });

    it("opens, and the button announces that it is open", async () => {
      renderNavbar();
      await openMenu();

      const button = screen.getByRole("button", { name: tr.navbar.closeMenu.English });
      expect(button).toHaveAttribute("aria-expanded", "true");
      expect(withinMobileMenu().getAllByRole("link")).toHaveLength(4);
    });

    it("closes when the button is clicked again", async () => {
      renderNavbar();
      await openMenu();
      await userEvent.click(screen.getByRole("button", { name: tr.navbar.closeMenu.English }));

      await waitFor(() => expect(mobileMenu()).toBeNull());
      expect(menuButton()).toHaveAttribute("aria-expanded", "false");
    });

    it("closes on Escape and puts focus back on the menu button", async () => {
      renderNavbar();
      await openMenu();
      mobileMenuLink(tr.navbar.pricing.English).focus();

      await userEvent.keyboard("{Escape}");

      await waitFor(() => expect(mobileMenu()).toBeNull());
      expect(menuButton()).toHaveFocus();
    });

    it("closes when focus leaves the navigation", async () => {
      renderNavbar();
      await openMenu();
      mobileMenuLink(tr.navbar.contact.English).focus();

      await userEvent.tab();

      expect(screen.getByRole("button", { name: "Outside the navbar" })).toHaveFocus();
      await waitFor(() => expect(mobileMenu()).toBeNull());
    });

    it("stays open while focus moves between its own links", async () => {
      renderNavbar();
      await openMenu();
      mobileMenuLink(tr.navbar.about.English).focus();

      await userEvent.tab();

      expect(mobileMenuLink(tr.navbar.pricing.English)).toHaveFocus();
      expect(menuButton()).toHaveAttribute("aria-expanded", "true");
    });

    it("closes after a link is chosen", async () => {
      renderNavbar();
      await openMenu();
      await userEvent.click(mobileMenuLink(tr.navbar.contact.English));
      await waitFor(() => expect(mobileMenu()).toBeNull());
    });

    it("closes when the backdrop is clicked", async () => {
      renderNavbar();
      await openMenu();
      fireEvent.click(document.querySelector(".navbar-mobile-backdrop")!);
      await waitFor(() => expect(mobileMenu()).toBeNull());
    });

    it("closes when the window grows to desktop width", async () => {
      renderNavbar();
      await openMenu();

      mobileNavMatches = false;
      act(() => mediaListener?.());

      await waitFor(() => expect(mobileMenu()).toBeNull());
    });

    it("stays open when the window changes size but is still mobile", async () => {
      renderNavbar();
      await openMenu();

      act(() => mediaListener?.());

      expect(menuButton()).toHaveAttribute("aria-expanded", "true");
    });

    it("only listens for screen-size changes while it is open", () => {
      renderNavbar();
      expect(mediaListener).toBeUndefined();
    });
  });

  it("renders on the server without the backdrop, which needs the browser's document", () => {
    const html = renderToString(
      <LanguageProvider>
        <Navbar />
      </LanguageProvider>,
    );
    expect(html).toContain(tr.navbar.about.English);
    expect(html).not.toContain("navbar-mobile-backdrop");
  });

  describe("highlighting the current section", () => {
    it("watches each section the navbar links to", async () => {
      const sections = ["about", "pricing", "gallery", "contact"].map((id) => {
        const section = document.createElement("section");
        section.id = id;
        document.body.appendChild(section);
        return section;
      });

      renderNavbar();
      await waitFor(() => expect(intersectionCallback).not.toBeNull());
      expect(observe).toHaveBeenCalledTimes(4);

      sections.forEach((section) => section.remove());
    });

    it("marks the link for the section in view, in both menus", async () => {
      renderNavbar();
      await openMenu();
      intersect("gallery", true);

      const current = screen.getAllByRole("link", { current: "location" });
      expect(current).toHaveLength(2);
      current.forEach((link) => {
        expect(link).toHaveAttribute("href", "#gallery");
        expect(link).toHaveClass("nav-link-active");
      });
    });

    it("clears the mark when that section leaves the view", () => {
      renderNavbar();
      intersect("about", true);
      intersect("about", false);
      expect(screen.queryAllByRole("link", { current: "location" })).toHaveLength(0);
    });

    it("keeps the mark when a different section leaves the view", () => {
      renderNavbar();
      intersect("about", true);
      intersect("pricing", false);
      expect(screen.getByRole("link", { current: "location" })).toHaveAttribute("href", "#about");
    });

    it("clears the mark near the top of the page", () => {
      renderNavbar();
      intersect("about", true);
      Object.defineProperty(window, "scrollY", { value: 50, writable: true, configurable: true });
      fireEvent.scroll(window);
      expect(screen.queryAllByRole("link", { current: "location" })).toHaveLength(0);
    });

    it("keeps the mark further down the page", () => {
      renderNavbar();
      intersect("about", true);
      Object.defineProperty(window, "scrollY", { value: 200, writable: true, configurable: true });
      fireEvent.scroll(window);
      expect(screen.getByRole("link", { current: "location" })).toHaveAttribute("href", "#about");
    });
  });
});
