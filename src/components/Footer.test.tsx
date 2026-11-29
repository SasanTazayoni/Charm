import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Footer from "./Footer";
import { LanguageProvider, type Language } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";

const renderFooter = (language: Language = "English") =>
  render(
    <LanguageProvider language={language}>
      <Footer />
    </LanguageProvider>,
  );

describe("Footer", () => {
  beforeEach(() => {
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => callback(0));
  });

  it.each(["English", "Serbian"] as const)("shows the copyright notice in %s", (language) => {
    renderFooter(language);
    expect(screen.getByText(tr.footer.copyright[language])).toBeInTheDocument();
  });

  it("opens the privacy notice from its link", async () => {
    renderFooter();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: tr.footer.privacyLink.English }));

    expect(screen.getByRole("dialog", { name: tr.footer.privacyHeading.English })).toBeInTheDocument();
  });
});
