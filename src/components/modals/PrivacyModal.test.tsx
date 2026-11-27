import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PrivacyModal from "./PrivacyModal";
import { LanguageProvider, type Language } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import { pressEscapeOn } from "@/test/dialog";

const renderPrivacy = ({ isOpen = true, onClose = vi.fn(), language = "English" as Language } = {}) =>
  render(
    <LanguageProvider initialLanguage={language}>
      <PrivacyModal isOpen={isOpen} isVisible={isOpen} onClose={onClose} />
    </LanguageProvider>,
  );

describe("PrivacyModal", () => {
  it("renders nothing when closed", () => {
    renderPrivacy({ isOpen: false });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens a dialog named by its heading", () => {
    renderPrivacy();
    expect(screen.getByRole("dialog", { name: tr.footer.privacyHeading.English })).toBeInTheDocument();
  });

  it("shows each paragraph of the notice separately", () => {
    renderPrivacy();
    const paragraphs = tr.footer.privacyBody.English.split("\n\n");
    paragraphs.forEach((paragraph) => expect(screen.getByText(paragraph)).toBeInTheDocument());
  });

  it("starts with focus on the close button", () => {
    renderPrivacy();
    expect(screen.getByRole("button", { name: tr.footer.privacyClose.English })).toHaveFocus();
  });

  it("closes from the close button", async () => {
    const onClose = vi.fn();
    renderPrivacy({ onClose });
    await userEvent.click(screen.getByRole("button", { name: tr.footer.privacyClose.English }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("closes on Escape", () => {
    const onClose = vi.fn();
    renderPrivacy({ onClose });
    pressEscapeOn(screen.getByRole("dialog"));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("does not close when the notice text is clicked", async () => {
    const onClose = vi.fn();
    renderPrivacy({ onClose });
    await userEvent.click(screen.getByRole("heading", { name: tr.footer.privacyHeading.English }));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("is shown in Serbian when the language is Serbian", () => {
    renderPrivacy({ language: "Serbian" });
    expect(screen.getByRole("dialog", { name: tr.footer.privacyHeading.Serbian })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: tr.footer.privacyClose.Serbian })).toBeInTheDocument();
  });
});
