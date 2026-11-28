import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Gallery from "./Gallery";
import { getPhotos } from "@/lib/photos";
import type { Photo } from "@/types/photo";

vi.mock("@/lib/photos", () => ({ getPhotos: vi.fn() }));
vi.mock("@/components/GalleryGrid", () => ({
  default: ({ photos }: { photos: Photo[] | null }) => (
    <p data-testid="grid">{photos === null ? "failed" : photos.map((photo) => photo.pathname).join(",")}</p>
  ),
}));

describe("Gallery", () => {
  it("loads the photos on the server and hands them to the grid", async () => {
    vi.mocked(getPhotos).mockResolvedValueOnce([
      { url: "https://store.public.blob.vercel-storage.com/gallery/a.jpg", pathname: "gallery/a.jpg" },
    ]);
    render(await Gallery());
    expect(screen.getByTestId("grid")).toHaveTextContent("gallery/a.jpg");
  });

  it("tells the grid when the photos could not be loaded", async () => {
    vi.mocked(getPhotos).mockResolvedValueOnce(null);
    render(await Gallery());
    expect(screen.getByTestId("grid")).toHaveTextContent("failed");
  });
});
