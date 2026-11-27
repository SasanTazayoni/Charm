import { describe, it, expect, beforeEach, vi } from "vitest";
import { POST } from "./route";
import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { revalidateTag } from "next/cache";
import { validateImageFile } from "@/lib/validateImageFile";
import { ADMIN_COOKIE } from "@/lib/auth";
import { PHOTOS_CACHE_TAG } from "@/constants/blob";
import { TEST_ADMIN_SECRET, adminToken } from "@/test/auth";

vi.mock("@/lib/validateImageFile", () => ({ validateImageFile: vi.fn() }));
vi.mock("@vercel/blob", () => ({ put: vi.fn() }));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));

const UPLOADED = {
  url: "https://store.public.blob.vercel-storage.com/gallery/test.jpg",
  pathname: "gallery/test.jpg",
};

const jpeg = (name = "test.jpg") => new File(["content"], name, { type: "image/jpeg" });

const makeRequest = (fields: Record<string, File | string> = {}, token: string | null = adminToken()) => {
  const req = new NextRequest("http://localhost/api/upload", { method: "POST" });
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) formData.append(key, value);
  vi.spyOn(req, "formData").mockResolvedValue(formData);
  if (token) req.cookies.set(ADMIN_COOKIE, token);
  return req;
};

describe("POST /api/upload", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.ADMIN_SECRET = TEST_ADMIN_SECRET;
    vi.mocked(validateImageFile).mockReturnValue(null);
    vi.mocked(put).mockResolvedValue(UPLOADED as never);
  });

  describe("when the request is unauthorized", () => {
    it("returns 401 if no token is present", async () => {
      const response = await POST(makeRequest({ file: jpeg() }, null));
      expect(response.status).toBe(401);
    });

    it("returns 401 if token is invalid", async () => {
      const response = await POST(makeRequest({ file: jpeg() }, "wrong-token"));
      expect(response.status).toBe(401);
    });
  });

  describe("when the request body is unusable", () => {
    it("returns 400 if the form data cannot be parsed", async () => {
      const req = makeRequest();
      vi.spyOn(req, "formData").mockRejectedValue(new TypeError("bad multipart body"));
      const response = await POST(req);
      expect(response.status).toBe(400);
    });

    it("returns 400 if no file is provided", async () => {
      const response = await POST(makeRequest());
      expect(response.status).toBe(400);
    });

    it("returns 400 if the file field is plain text", async () => {
      const response = await POST(makeRequest({ file: "not-a-file" }));
      expect(response.status).toBe(400);
      expect(put).not.toHaveBeenCalled();
    });
  });

  it("returns the validation error without uploading", async () => {
    vi.mocked(validateImageFile).mockReturnValueOnce(
      NextResponse.json({ error: "Invalid file type" }, { status: 400 }),
    );
    const response = await POST(makeRequest({ file: jpeg("test.gif") }));
    expect(response.status).toBe(400);
    expect(put).not.toHaveBeenCalled();
  });

  describe("when the file is valid", () => {
    it("uploads under a sanitised gallery pathname and busts the photo cache", async () => {
      const file = jpeg("My Photo.JPG");
      const response = await POST(makeRequest({ file }));

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual(UPLOADED);
      expect(put).toHaveBeenCalledWith("gallery/My-Photo.jpg", file, { access: "public" });
      expect(revalidateTag).toHaveBeenCalledWith(PHOTOS_CACHE_TAG, { expire: 0 });
    });
  });

  describe("when the blob upload fails", () => {
    it("returns 409 if a photo with that name already exists", async () => {
      vi.mocked(put).mockRejectedValueOnce(new Error("Vercel Blob: This blob already exists"));
      const response = await POST(makeRequest({ file: jpeg() }));
      expect(response.status).toBe(409);
      expect(revalidateTag).not.toHaveBeenCalled();
    });

    it("returns 500 for any other storage error", async () => {
      vi.spyOn(console, "error").mockImplementationOnce(() => {});
      vi.mocked(put).mockRejectedValueOnce(new Error("Blob service unavailable"));
      const response = await POST(makeRequest({ file: jpeg() }));
      expect(response.status).toBe(500);
      expect(revalidateTag).not.toHaveBeenCalled();
    });
  });
});
