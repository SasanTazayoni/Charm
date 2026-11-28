import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LightboxModal, { LIGHTBOX_IMAGE_SIZES } from "./LightboxModal";
import { LanguageProvider, type Language } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import { pressEscapeOn } from "@/test/dialog";
import type { Photo } from "@/types/photo";

vi.mock("next/image", () => ({
  default: ({ src, alt, sizes }: { src: string; alt: string; sizes?: string }) => <img src={src} alt={alt} sizes={sizes} />,
}));

const ALT = "Charm nail art, 3 of 12";

const PHOTO: Photo = {
  url: "https://store.public.blob.vercel-storage.com/gallery/nails.jpg",
  pathname: "gallery/nails.jpg",
};

const renderLightbox = ({
  isOpen = true,
  photo = PHOTO as Photo | null,
  onClose = vi.fn(),
  language = "English" as Language,
  alt = ALT,
} = {}) =>
  render(
    <LanguageProvider language={language}>
      <LightboxModal isOpen={isOpen} isVisible={isOpen} onClose={onClose} photo={photo} alt={alt} />
    </LanguageProvider>,
  );

describe("LightboxModal", () => {
  it("renders nothing when closed", () => {
    renderLightbox({ isOpen: false });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders nothing when open without a photo", () => {
    renderLightbox({ photo: null });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows the selected photo in a dialog named after it", () => {
    renderLightbox();
    expect(screen.getByRole("dialog", { name: ALT })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: ALT })).toHaveAttribute("src", PHOTO.url);
  });

  it("asks for an optimised image sized to the screen instead of the full original", () => {
    renderLightbox();
    expect(screen.getByRole("img")).toHaveAttribute("sizes", LIGHTBOX_IMAGE_SIZES);
  });

  it("starts with focus on the close button", () => {
    renderLightbox();
    expect(screen.getByRole("button", { name: tr.gallery.closeLabel.English })).toHaveFocus();
  });

  it("closes from the close button", async () => {
    const onClose = vi.fn();
    renderLightbox({ onClose });
    await userEvent.click(screen.getByRole("button", { name: tr.gallery.closeLabel.English }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("closes on Escape", () => {
    const onClose = vi.fn();
    renderLightbox({ onClose });
    pressEscapeOn(screen.getByRole("dialog"));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("does not close when the photo itself is clicked", async () => {
    const onClose = vi.fn();
    renderLightbox({ onClose });
    await userEvent.click(screen.getByRole("img"));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("labels the close button in Serbian when the language is Serbian", () => {
    renderLightbox({ language: "Serbian" });
    expect(screen.getByRole("button", { name: tr.gallery.closeLabel.Serbian })).toBeInTheDocument();
  });
});
