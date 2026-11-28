import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import AdminPage from "./page";
import { getPhotos } from "@/lib/photos";
import type { Photo } from "@/types/photo";

vi.mock("@/lib/photos", () => ({ getPhotos: vi.fn() }));
vi.mock("./AdminPanel", () => ({
  default: ({ initialPhotos }: { initialPhotos: Photo[] | null }) => (
    <p data-testid="panel">{initialPhotos === null ? "failed" : String(initialPhotos.length)}</p>
  ),
}));

describe("AdminPage", () => {
  it("loads the photos on the server and hands them to the panel", async () => {
    vi.mocked(getPhotos).mockResolvedValueOnce([
      { url: "https://store.public.blob.vercel-storage.com/gallery/a.jpg", pathname: "gallery/a.jpg" },
    ]);
    render(await AdminPage());
    expect(screen.getByTestId("panel")).toHaveTextContent("1");
  });

  it("tells the panel when the photos could not be loaded", async () => {
    vi.mocked(getPhotos).mockResolvedValueOnce(null);
    render(await AdminPage());
    expect(screen.getByTestId("panel")).toHaveTextContent("failed");
  });
});
