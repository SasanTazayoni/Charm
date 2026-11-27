import { describe, it, expect, beforeEach, vi } from "vitest";
import { DELETE } from "./route";
import { NextRequest } from "next/server";
import { ADMIN_COOKIE } from "@/lib/auth";
import { TEST_ADMIN_SECRET, adminToken } from "@/test/auth";
import * as blob from "@vercel/blob";
import * as cache from "next/cache";

vi.mock("@vercel/blob", () => ({
  del: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("next/cache", () => ({
  revalidateTag: vi.fn(),
}));

describe("DELETE /api/delete", () => {
  const makeRequest = (body: Record<string, unknown>, token?: string) => {
    const req = new NextRequest("http://localhost/api/delete", {
      method: "DELETE",
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
    });
    if (token) req.cookies.set(ADMIN_COOKIE, token);
    return req;
  };

  beforeEach(() => {
    process.env.ADMIN_SECRET = TEST_ADMIN_SECRET;
  });

  describe("when the request is unauthorized", () => {
    it("returns 401 if no token is present", async () => {
      const response = await DELETE(makeRequest({ url: "https://blob.vercel.com/gallery/test.jpg" }));
      expect(response.status).toBe(401);
    });

    it("returns 401 if token is incorrect", async () => {
      const response = await DELETE(makeRequest({ url: "https://blob.vercel.com/gallery/test.jpg" }, "wrong-token"));
      expect(response.status).toBe(401);
    });
  });

  describe("when the request body is malformed", () => {
    it("returns 400 for invalid JSON", async () => {
      const req = new NextRequest("http://localhost/api/delete", {
        method: "DELETE",
        body: "not-json",
        headers: { "Content-Type": "application/json" },
      });
      req.cookies.set(ADMIN_COOKIE, adminToken());
      const response = await DELETE(req);
      expect(response.status).toBe(400);
    });
  });

  describe("when no URL is provided", () => {
    it("returns 400", async () => {
      const response = await DELETE(makeRequest({}, adminToken()));
      expect(response.status).toBe(400);
    });
  });

  describe("when the request is valid", () => {
    it("returns 200 and busts the photo cache", async () => {
      const response = await DELETE(makeRequest({ url: "https://blob.vercel.com/gallery/test.jpg" }, adminToken()));
      expect(response.status).toBe(200);
      expect(cache.revalidateTag).toHaveBeenCalledWith("photos", {});
    });
  });

  describe("when the blob operation fails", () => {
    it("returns 500 if del throws", async () => {
      vi.spyOn(blob, "del").mockRejectedValueOnce(new Error("Blob error"));
      const response = await DELETE(makeRequest({ url: "https://blob.vercel.com/gallery/test.jpg" }, adminToken()));
      expect(response.status).toBe(500);
    });
  });
});
