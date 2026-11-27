import { describe, it, expect } from "vitest";
import { galleryPathnameFromUrl, toGalleryPathname } from "./galleryPath";

describe("toGalleryPathname", () => {
  it.each([
    ["photo.jpg", "gallery/photo.jpg"],
    ["IMG_1234.JPG", "gallery/IMG_1234.jpg"],
    ["My nails (final).png", "gallery/My-nails-final.png"],
    ["Đorđić manikir.webp", "gallery/Djordjic-manikir.webp"],
    ["../../secret.jpg", "gallery/secret.jpg"],
    ["folder/inside.jpg", "gallery/folder-inside.jpg"],
    ["!!!.jpg", "gallery/photo.jpg"],
    ["no-extension", "gallery/no-extension"],
    [".hidden", "gallery/hidden"],
  ])("turns %j into %j", (fileName, expected) => {
    expect(toGalleryPathname(fileName)).toBe(expected);
  });

  it("caps very long names", () => {
    const pathname = toGalleryPathname(`${"a".repeat(300)}.jpg`);
    expect(pathname).toBe(`gallery/${"a".repeat(100)}.jpg`);
  });
});

describe("galleryPathnameFromUrl", () => {
  const STORE = "https://store.public.blob.vercel-storage.com";

  it("returns the decoded pathname of a gallery photo", () => {
    expect(galleryPathnameFromUrl(`${STORE}/gallery/my%20photo.jpg`)).toBe("gallery/my photo.jpg");
  });

  it.each([
    ["a photo outside the gallery folder", `${STORE}/private/photo.jpg`],
    ["the gallery folder itself", `${STORE}/gallery/`],
    ["a path that climbs out of the gallery", `${STORE}/gallery/%2E%2E/secret.jpg`],
    ["a different host", "https://evil.example.com/gallery/photo.jpg"],
    ["a lookalike host", "https://public.blob.vercel-storage.com.evil.com/gallery/photo.jpg"],
    ["plain http", "http://store.public.blob.vercel-storage.com/gallery/photo.jpg"],
    ["malformed escaping", `${STORE}/gallery/%E0%A4%A.jpg`],
    ["something that is not a url", "gallery/photo.jpg"],
  ])("rejects %s", (_label, url) => {
    expect(galleryPathnameFromUrl(url)).toBeNull();
  });
});
