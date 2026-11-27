import { describe, it, expect, beforeEach, vi } from "vitest";
import { GET } from "./route";
import { list } from "@vercel/blob";
import { cacheTag } from "next/cache";
import { PHOTOS_CACHE_TAG } from "@/constants/blob";

vi.mock("@vercel/blob", () => ({ list: vi.fn() }));
vi.mock("next/cache", () => ({ cacheTag: vi.fn() }));

const blob = (pathname: string) => ({
  pathname,
  url: `https://store.public.blob.vercel-storage.com/${pathname}`,
  downloadUrl: `https://store.public.blob.vercel-storage.com/${pathname}?download=1`,
  size: 100,
  uploadedAt: new Date(0),
});

const page = (pathnames: string[], cursor?: string) =>
  ({ blobs: pathnames.map(blob), cursor, hasMore: Boolean(cursor) }) as never;

describe("GET /api/photos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns only the url and pathname of each photo, skipping folder entries", async () => {
    vi.mocked(list).mockResolvedValueOnce(page(["gallery/photo1.jpg", "gallery/", "gallery/photo2.png"]));

    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([
      { pathname: "gallery/photo1.jpg", url: "https://store.public.blob.vercel-storage.com/gallery/photo1.jpg" },
      { pathname: "gallery/photo2.png", url: "https://store.public.blob.vercel-storage.com/gallery/photo2.png" },
    ]);
    expect(cacheTag).toHaveBeenCalledWith(PHOTOS_CACHE_TAG);
  });

  it("returns an empty array when the gallery is empty", async () => {
    vi.mocked(list).mockResolvedValueOnce(page([]));
    expect(await (await GET()).json()).toEqual([]);
  });

  it("follows the cursor until every page has been read", async () => {
    vi.mocked(list)
      .mockResolvedValueOnce(page(["gallery/a.jpg"], "cursor-2"))
      .mockResolvedValueOnce(page(["gallery/b.jpg"], "cursor-3"))
      .mockResolvedValueOnce(page(["gallery/c.jpg"]));

    const data: { pathname: string }[] = await (await GET()).json();

    expect(data.map((photo) => photo.pathname)).toEqual(["gallery/a.jpg", "gallery/b.jpg", "gallery/c.jpg"]);
    expect(list).toHaveBeenNthCalledWith(1, { prefix: "gallery/", cursor: undefined });
    expect(list).toHaveBeenNthCalledWith(2, { prefix: "gallery/", cursor: "cursor-2" });
    expect(list).toHaveBeenNthCalledWith(3, { prefix: "gallery/", cursor: "cursor-3" });
  });

  it("returns 500 when listing fails", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    vi.mocked(list).mockRejectedValueOnce(new Error("Blob service unavailable"));
    const response = await GET();
    expect(response.status).toBe(500);
  });
});
