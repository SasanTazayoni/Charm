import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, createEvent } from "@testing-library/react";
import ScrollToTop from "./ScrollToTop";
import { LanguageProvider, type Language } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import { REDUCED_MOTION_QUERY } from "@/constants/media";

const renderButton = (language: Language = "English") =>
  render(
    <LanguageProvider language={language}>
      <ScrollToTop />
    </LanguageProvider>,
  );

const button = (language: Language = "English") =>
  screen.getByRole("button", { name: tr.scrollToTop.label[language], hidden: true });

const scrollTo = (y: number) => {
  Object.defineProperty(window, "scrollY", { value: y, writable: true, configurable: true });
  fireEvent.scroll(window);
};

const finishTransition = (propertyName: string) => {
  const target = button();
  const event = createEvent.transitionEnd(target);
  Object.defineProperty(event, "propertyName", { value: propertyName });
  fireEvent(target, event);
};

describe("ScrollToTop", () => {
  beforeEach(() => {
    Object.defineProperty(window, "scrollY", { value: 0, writable: true, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 800, writable: true, configurable: true });
    window.scrollTo = vi.fn();
    window.requestAnimationFrame = vi.fn((callback) => {
      callback(0);
      return 0;
    });
  });

  it.each(["English", "Serbian"] as const)("is labelled in %s", (language) => {
    renderButton(language);
    expect(button(language)).toBeInTheDocument();
  });

  it("is hidden and out of reach of the keyboard and screen readers at the top of the page", () => {
    renderButton();
    expect(button()).not.toHaveClass("scroll-to-top-visible");
    expect(button()).toHaveAttribute("inert");
  });

  it("appears and becomes reachable once the visitor scrolls past the first screen", () => {
    renderButton();
    scrollTo(900);
    expect(button()).toHaveClass("scroll-to-top-visible");
    expect(button()).not.toHaveAttribute("inert");
    expect(screen.getByRole("button", { name: tr.scrollToTop.label.English })).toBeInTheDocument();
  });

  it("scrolls smoothly back to the top when clicked", () => {
    renderButton();
    scrollTo(900);
    fireEvent.click(button());
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  });

  it("jumps straight to the top for visitors who prefer reduced motion", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query) => ({ matches: query === REDUCED_MOTION_QUERY, media: query }) as MediaQueryList,
    );
    renderButton();
    scrollTo(900);
    fireEvent.click(button());
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "auto" });
    vi.restoreAllMocks();
  });

  it("starts pulsing once its fade-in has finished", () => {
    renderButton();
    scrollTo(900);
    finishTransition("opacity");
    expect(button()).toHaveClass("scroll-to-top-pulsing");
  });

  it("ignores transitions of other properties", () => {
    renderButton();
    scrollTo(900);
    finishTransition("transform");
    expect(button()).not.toHaveClass("scroll-to-top-pulsing");
  });

  it("does not pulse when a fade finishes while hidden", () => {
    renderButton();
    finishTransition("opacity");
    expect(button()).not.toHaveClass("scroll-to-top-pulsing");
  });

  it("stops pulsing and hides again when scrolled back near the top", () => {
    renderButton();
    scrollTo(900);
    finishTransition("opacity");
    scrollTo(100);
    expect(button()).not.toHaveClass("scroll-to-top-pulsing");
    expect(button()).not.toHaveClass("scroll-to-top-visible");
    expect(button()).toHaveAttribute("inert");
  });
});
