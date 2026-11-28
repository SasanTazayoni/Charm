import { describe, it, expect, beforeEach, vi } from "vitest";
import { list } from "@vercel/blob";
import { cacheLife, cacheTag } from "next/cache";
import { getPhotos } from "./photos";
import { PHOTOS_CACHE_TAG } from "@/constants/blob";

vi.mock("@vercel/blob", () => ({ list: vi.fn() }));
vi.mock("next/cache", () => ({ cacheTag: vi.fn(), cacheLife: vi.fn() }));

const blob = (pathname: string) => ({
  pathname,
  url: `https://store.public.blob.vercel-storage.com/${pathname}`,
  downloadUrl: `https://store.public.blob.vercel-storage.com/${pathname}?download=1`,
  size: 100,
  uploadedAt: new Date(0),
});

const page = (pathnames: string[], cursor?: string) =>
  ({ blobs: pathnames.map(blob), cursor, hasMore: Boolean(cursor) }) as never;

describe("getPhotos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns only the url and pathname of each photo, skipping folder entries", async () => {
    vi.mocked(list).mockResolvedValueOnce(page(["gallery/photo1.jpg", "gallery/", "gallery/photo2.png"]));

    expect(await getPhotos()).toEqual([
      { pathname: "gallery/photo1.jpg", url: "https://store.public.blob.vercel-storage.com/gallery/photo1.jpg" },
      { pathname: "gallery/photo2.png", url: "https://store.public.blob.vercel-storage.com/gallery/photo2.png" },
    ]);
  });

  it("is tagged so uploads, replaces and deletes can expire it", async () => {
    vi.mocked(list).mockResolvedValueOnce(page([]));
    await getPhotos();
    expect(cacheTag).toHaveBeenCalledWith(PHOTOS_CACHE_TAG);
  });

  it("returns an empty list when the gallery is empty", async () => {
    vi.mocked(list).mockResolvedValueOnce(page([]));
    expect(await getPhotos()).toEqual([]);
  });

  it("follows the cursor until every page has been read", async () => {
    vi.mocked(list)
      .mockResolvedValueOnce(page(["gallery/a.jpg"], "cursor-2"))
      .mockResolvedValueOnce(page(["gallery/b.jpg"], "cursor-3"))
      .mockResolvedValueOnce(page(["gallery/c.jpg"]));

    const photos = await getPhotos();

    expect(photos?.map((photo) => photo.pathname)).toEqual(["gallery/a.jpg", "gallery/b.jpg", "gallery/c.jpg"]);
    expect(list).toHaveBeenNthCalledWith(2, { prefix: "gallery/", cursor: "cursor-2" });
    expect(list).toHaveBeenNthCalledWith(3, { prefix: "gallery/", cursor: "cursor-3" });
  });

  it("caches a successful list for hours", async () => {
    vi.mocked(list).mockResolvedValueOnce(page(["gallery/a.jpg"]));
    await getPhotos();
    expect(cacheLife).toHaveBeenCalledExactlyOnceWith("hours");
  });

  it("returns null and retries within minutes when storage is unreachable", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    vi.mocked(list).mockRejectedValueOnce(new Error("Blob service unavailable"));

    expect(await getPhotos()).toBeNull();
    expect(cacheLife).toHaveBeenCalledExactlyOnceWith("minutes");
  });
});
