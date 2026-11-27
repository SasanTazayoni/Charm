import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { PUT } from "./route";
import { NextRequest, NextResponse } from "next/server";
import { put, del } from "@vercel/blob";
import { revalidateTag } from "next/cache";
import { validateImageFile } from "@/lib/validateImageFile";
import { ADMIN_COOKIE } from "@/lib/auth";
import { PHOTOS_CACHE_TAG } from "@/constants/blob";
import { TEST_ADMIN_SECRET, adminToken } from "@/test/auth";

vi.mock("@/lib/validateImageFile", () => ({ validateImageFile: vi.fn() }));
vi.mock("@vercel/blob", () => ({ put: vi.fn(), del: vi.fn() }));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));

const OLD_URL = "https://store.public.blob.vercel-storage.com/gallery/old.jpg";
const NEW_BLOB = {
  url: "https://store.public.blob.vercel-storage.com/gallery/new.jpg",
  pathname: "gallery/new.jpg",
};

const jpeg = (name = "new.jpg") => new File(["content"], name, { type: "image/jpeg" });

const makeRequest = (fields: Record<string, File | string> = {}, token: string | null = adminToken()) => {
  const req = new NextRequest("http://localhost/api/replace", { method: "PUT" });
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) formData.append(key, value);
  vi.spyOn(req, "formData").mockResolvedValue(formData);
  if (token) req.cookies.set(ADMIN_COOKIE, token);
  return req;
};

describe("PUT /api/replace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.ADMIN_SECRET = TEST_ADMIN_SECRET;
    vi.mocked(validateImageFile).mockReturnValue(null);
    vi.mocked(put).mockResolvedValue(NEW_BLOB as never);
    vi.mocked(del).mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.mocked(console.error).mockRestore?.();
  });

  describe("when the request is unauthorized", () => {
    it("returns 401 if no token is present", async () => {
      const response = await PUT(makeRequest({ file: jpeg(), url: OLD_URL }, null));
      expect(response.status).toBe(401);
    });

    it("returns 401 if token is invalid", async () => {
      const response = await PUT(makeRequest({ file: jpeg(), url: OLD_URL }, "wrong-token"));
      expect(response.status).toBe(401);
    });
  });

  describe("when the request body is unusable", () => {
    it("returns 400 if the form data cannot be parsed", async () => {
      const req = makeRequest();
      vi.spyOn(req, "formData").mockRejectedValue(new TypeError("bad multipart body"));
      expect((await PUT(req)).status).toBe(400);
    });

    it("returns 400 if no file is provided", async () => {
      expect((await PUT(makeRequest({ url: OLD_URL }))).status).toBe(400);
    });

    it("returns 400 if no url is provided", async () => {
      expect((await PUT(makeRequest({ file: jpeg() }))).status).toBe(400);
    });

    it("returns 400 if the file field is plain text", async () => {
      expect((await PUT(makeRequest({ file: "not-a-file", url: OLD_URL }))).status).toBe(400);
    });
  });

  describe("when the url is not a gallery photo", () => {
    it.each([
      ["outside the gallery folder", "https://store.public.blob.vercel-storage.com/private/x.jpg"],
      ["on another host", "https://evil.example.com/gallery/old.jpg"],
      ["not a url", "gallery/old.jpg"],
    ])("returns 400 for a url %s without touching storage", async (_label, url) => {
      const response = await PUT(makeRequest({ file: jpeg(), url }));
      expect(response.status).toBe(400);
      expect(put).not.toHaveBeenCalled();
      expect(del).not.toHaveBeenCalled();
    });
  });

  it("returns the validation error without touching storage", async () => {
    vi.mocked(validateImageFile).mockReturnValueOnce(
      NextResponse.json({ error: "Invalid file type" }, { status: 400 }),
    );
    const response = await PUT(makeRequest({ file: jpeg("new.gif"), url: OLD_URL }));
    expect(response.status).toBe(400);
    expect(put).not.toHaveBeenCalled();
  });

  describe("when the request is valid", () => {
    it("uploads the new photo, deletes the old one and busts the photo cache", async () => {
      const file = jpeg();
      const response = await PUT(makeRequest({ file, url: OLD_URL }));

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual(NEW_BLOB);
      expect(put).toHaveBeenCalledWith("gallery/new.jpg", file, { access: "public", addRandomSuffix: false });
      expect(del).toHaveBeenCalledExactlyOnceWith(OLD_URL);
      expect(revalidateTag).toHaveBeenCalledWith(PHOTOS_CACHE_TAG, { expire: 0 });
    });

    it("gives a same-named replacement a fresh URL instead of failing", async () => {
      const file = jpeg("old.jpg");
      const response = await PUT(makeRequest({ file, url: OLD_URL }));

      expect(response.status).toBe(200);
      expect(put).toHaveBeenCalledWith("gallery/old.jpg", file, { access: "public", addRandomSuffix: true });
      expect(del).toHaveBeenCalledExactlyOnceWith(OLD_URL);
    });
  });

  describe("when uploading the new photo fails", () => {
    it("returns 409 if another photo already has that name", async () => {
      vi.mocked(put).mockRejectedValueOnce(new Error("Vercel Blob: This blob already exists"));
      const response = await PUT(makeRequest({ file: jpeg(), url: OLD_URL }));
      expect(response.status).toBe(409);
      expect(del).not.toHaveBeenCalled();
    });

    it("returns 500 and keeps the old photo", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      vi.mocked(put).mockRejectedValueOnce(new Error("Blob service unavailable"));
      const response = await PUT(makeRequest({ file: jpeg(), url: OLD_URL }));
      expect(response.status).toBe(500);
      expect(del).not.toHaveBeenCalled();
    });
  });

  describe("when deleting the old photo fails", () => {
    beforeEach(() => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      vi.mocked(del).mockRejectedValueOnce(new Error("Blob service unavailable"));
    });

    it("rolls back the new upload and returns 500", async () => {
      const response = await PUT(makeRequest({ file: jpeg(), url: OLD_URL }));
      expect(response.status).toBe(500);
      expect(del).toHaveBeenLastCalledWith(NEW_BLOB.url);
      expect(revalidateTag).not.toHaveBeenCalled();
    });

    it("busts the photo cache if the rollback also fails", async () => {
      vi.mocked(del).mockRejectedValueOnce(new Error("Still unavailable"));
      const response = await PUT(makeRequest({ file: jpeg(), url: OLD_URL }));
      expect(response.status).toBe(500);
      expect(revalidateTag).toHaveBeenCalledWith(PHOTOS_CACHE_TAG, { expire: 0 });
    });
  });
});
