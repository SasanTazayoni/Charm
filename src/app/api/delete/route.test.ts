import { describe, it, expect, beforeEach, vi } from "vitest";
import { DELETE } from "./route";
import { NextRequest } from "next/server";
import { del } from "@vercel/blob";
import { revalidateTag } from "next/cache";
import { ADMIN_COOKIE } from "@/lib/auth";
import { PHOTOS_CACHE_TAG } from "@/constants/blob";
import { TEST_ADMIN_SECRET, adminToken } from "@/test/auth";

vi.mock("@vercel/blob", () => ({ del: vi.fn() }));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));

const PHOTO_URL = "https://store.public.blob.vercel-storage.com/gallery/test.jpg";

const makeRequest = (body: string, token: string | null = adminToken()) => {
  const req = new NextRequest("http://localhost/api/delete", {
    method: "DELETE",
    body,
    headers: { "Content-Type": "application/json" },
  });
  if (token) req.cookies.set(ADMIN_COOKIE, token);
  return req;
};

const deleteUrl = (url: unknown, token?: string | null) => makeRequest(JSON.stringify({ url }), token);

describe("DELETE /api/delete", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.ADMIN_SECRET = TEST_ADMIN_SECRET;
    vi.mocked(del).mockResolvedValue(undefined);
  });

  describe("when the request is unauthorized", () => {
    it("returns 401 if no token is present", async () => {
      expect((await DELETE(deleteUrl(PHOTO_URL, null))).status).toBe(401);
    });

    it("returns 401 if token is invalid", async () => {
      expect((await DELETE(deleteUrl(PHOTO_URL, "wrong-token"))).status).toBe(401);
    });
  });

  describe("when the request body is unusable", () => {
    it("returns 400 for invalid JSON", async () => {
      expect((await DELETE(makeRequest("not-json"))).status).toBe(400);
    });

    it("returns 400 if no URL is provided", async () => {
      expect((await DELETE(makeRequest("{}"))).status).toBe(400);
    });

    it.each([
      ["outside the gallery folder", "https://store.public.blob.vercel-storage.com/private/x.jpg"],
      ["on another host", "https://evil.example.com/gallery/test.jpg"],
    ])("returns 400 for a url %s without deleting anything", async (_label, url) => {
      expect((await DELETE(deleteUrl(url))).status).toBe(400);
      expect(del).not.toHaveBeenCalled();
    });
  });

  it("deletes the photo and busts the photo cache", async () => {
    const response = await DELETE(deleteUrl(PHOTO_URL));
    expect(response.status).toBe(200);
    expect(del).toHaveBeenCalledExactlyOnceWith(PHOTO_URL);
    expect(revalidateTag).toHaveBeenCalledWith(PHOTOS_CACHE_TAG, { expire: 0 });
  });

  it("returns 500 if the blob delete fails", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    vi.mocked(del).mockRejectedValueOnce(new Error("Blob error"));
    const response = await DELETE(deleteUrl(PHOTO_URL));
    expect(response.status).toBe(500);
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});
