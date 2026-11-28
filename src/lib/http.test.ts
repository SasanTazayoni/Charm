import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { HttpError, httpStatusOf, request, sendJson } from "./http";
import { jsonResponse, stubFetch } from "@/test/fetch";

describe("http helpers", () => {
  let fetchMock: ReturnType<typeof stubFetch>;

  beforeEach(() => {
    fetchMock = stubFetch();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the parsed JSON body of a successful response", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { url: "https://example.com/a.jpg" }));
    expect(await request("/api/upload", { method: "POST" })).toEqual({ url: "https://example.com/a.jpg" });
    expect(fetchMock).toHaveBeenCalledWith("/api/upload", { method: "POST" });
  });

  it("returns nothing for an empty 204 response", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(204));
    expect(await request("/api/admin/session")).toBeUndefined();
  });

  it.each([400, 401, 409, 413, 500])("throws an HttpError carrying status %i", async (status) => {
    fetchMock.mockResolvedValueOnce(jsonResponse(status, { error: "nope" }));
    const error = await request("/api/upload").catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(HttpError);
    expect(httpStatusOf(error)).toBe(status);
  });

  it("lets network failures through unchanged so callers can tell them apart", async () => {
    const networkError = new TypeError("Failed to fetch");
    fetchMock.mockRejectedValueOnce(networkError);
    await expect(request("/api/upload")).rejects.toBe(networkError);
    expect(httpStatusOf(networkError)).toBeUndefined();
  });

  it("sends JSON with the right method and content type", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { success: true }));
    await sendJson("/api/delete", "DELETE", { url: "https://example.com/a.jpg" });
    expect(fetchMock).toHaveBeenCalledWith("/api/delete", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: "https://example.com/a.jpg" }),
    });
  });
});
