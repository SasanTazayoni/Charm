import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CertificateModal from "./CertificateModal";
import { LanguageProvider, type Language } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import { pressEscapeOn } from "@/test/dialog";

const renderCertificate = ({ isOpen = true, onClose = vi.fn(), language = "English" as Language } = {}) =>
  render(
    <LanguageProvider initialLanguage={language}>
      <CertificateModal isOpen={isOpen} isVisible={isOpen} onClose={onClose} />
    </LanguageProvider>,
  );

describe("CertificateModal", () => {
  it("renders nothing when closed", () => {
    renderCertificate({ isOpen: false });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens a dialog named after the certificate showing the certificate image", () => {
    renderCertificate();
    const dialog = screen.getByRole("dialog", { name: tr.about.certAlt.English });
    expect(dialog).toContainElement(screen.getByRole("img", { name: tr.about.certAlt.English }));
    expect(screen.getByRole("img")).toHaveAttribute("src", "/certificate.jpeg");
  });

  it("starts with focus on the close button", () => {
    renderCertificate();
    expect(screen.getByRole("button", { name: tr.about.closeLabel.English })).toHaveFocus();
  });

  it("closes from the close button", async () => {
    const onClose = vi.fn();
    renderCertificate({ onClose });
    await userEvent.click(screen.getByRole("button", { name: tr.about.closeLabel.English }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("closes on Escape", () => {
    const onClose = vi.fn();
    renderCertificate({ onClose });
    pressEscapeOn(screen.getByRole("dialog"));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("is labelled in Serbian when the language is Serbian", () => {
    renderCertificate({ language: "Serbian" });
    expect(screen.getByRole("dialog", { name: tr.about.certAlt.Serbian })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: tr.about.closeLabel.Serbian })).toBeInTheDocument();
  });
});
