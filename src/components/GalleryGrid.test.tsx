import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GalleryGrid, { LIGHTBOX_DISABLED_QUERY } from "./GalleryGrid";
import { LanguageProvider, type Language } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import { INSTAGRAM_URL } from "@/constants/contact";
import type { Photo } from "@/types/photo";

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));
vi.mock("@/components/modals/LightboxModal", () => ({
  default: ({ isOpen, photo, alt }: { isOpen: boolean; photo: Photo | null; alt: string }) =>
    isOpen && photo ? <div role="dialog" aria-label={alt} data-url={photo.url} /> : null,
}));

const PHOTOS: [Photo, Photo, Photo] = [
  { url: "https://store.public.blob.vercel-storage.com/gallery/a.jpg", pathname: "gallery/a.jpg" },
  { url: "https://store.public.blob.vercel-storage.com/gallery/b.jpg", pathname: "gallery/b.jpg" },
  { url: "https://store.public.blob.vercel-storage.com/gallery/c.jpg", pathname: "gallery/c.jpg" },
];

let tinyScreen = false;

const renderGrid = (photos: Photo[] | null, language: Language = "English") =>
  render(
    <LanguageProvider language={language}>
      <GalleryGrid photos={photos} />
    </LanguageProvider>,
  );

describe("GalleryGrid", () => {
  beforeEach(() => {
    tinyScreen = false;
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => callback(0));
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === LIGHTBOX_DISABLED_QUERY && tinyScreen,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  it("is the gallery section the navbar links to", () => {
    const { container } = renderGrid(PHOTOS);
    expect(container.querySelector("section#gallery")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: tr.gallery.heading.English })).toBeInTheDocument();
  });

  it("shows every photo as a list item, straight away", () => {
    renderGrid(PHOTOS);
    expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(3);
  });

  it("gives each photo its own label and description", () => {
    renderGrid(PHOTOS);
    expect(screen.getByRole("button", { name: `${tr.gallery.openPhotoLabel.English} 2 of 3` })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: `${tr.gallery.photoAlt.English}, 2 of 3` })).toHaveAttribute("src", PHOTOS[1].url);
  });

  it("only puts elements that are allowed inside a button in each photo button", () => {
    const { container } = renderGrid(PHOTOS);
    expect(container.querySelectorAll(".gallery-item-button")).toHaveLength(3);
    expect(container.querySelector(".gallery-item-button div")).toBeNull();
  });

  it("labels photos in Serbian when the language is Serbian", () => {
    renderGrid(PHOTOS, "Serbian");
    expect(screen.getByRole("button", { name: `${tr.gallery.openPhotoLabel.Serbian} 1 od 3` })).toBeInTheDocument();
  });

  it("opens the chosen photo in the lightbox", async () => {
    renderGrid(PHOTOS);
    await userEvent.click(screen.getByRole("button", { name: `${tr.gallery.openPhotoLabel.English} 3 of 3` }));

    const lightbox = screen.getByRole("dialog", { name: `${tr.gallery.photoAlt.English}, 3 of 3` });
    expect(lightbox).toHaveAttribute("data-url", PHOTOS[2].url);
  });

  it("opens the lightbox from the keyboard", async () => {
    renderGrid(PHOTOS);
    await userEvent.tab();
    expect(screen.getByRole("button", { name: `${tr.gallery.openPhotoLabel.English} 1 of 3` })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(screen.getByRole("dialog")).toHaveAttribute("data-url", PHOTOS[0].url);
  });

  describe("on screens 324px wide or less", () => {
    beforeEach(() => {
      tinyScreen = true;
    });

    it("shows photos as plain images rather than buttons that do nothing", () => {
      renderGrid(PHOTOS);
      expect(screen.queryAllByRole("button")).toHaveLength(0);
      expect(screen.getAllByRole("img")).toHaveLength(3);
    });
  });

  it("shows the empty message when there are no photos", () => {
    renderGrid([]);
    expect(screen.getByText(tr.gallery.empty.English)).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("shows the error message when the photos could not be loaded", () => {
    renderGrid(null);
    expect(screen.getByText(tr.gallery.loadError.English)).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it.each([
    ["with photos", PHOTOS],
    ["when empty", []],
    ["when loading failed", null],
  ])("always links to Instagram %s", (_label, photos) => {
    renderGrid(photos);
    expect(screen.getByRole("link", { name: "Instagram" })).toHaveAttribute("href", INSTAGRAM_URL);
  });
});
