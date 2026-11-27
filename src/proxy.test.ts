import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { proxy } from "./proxy";
import { NextRequest } from "next/server";
import { ADMIN_COOKIE } from "@/lib/auth";
import { TEST_ADMIN_SECRET, adminToken } from "@/test/auth";

describe("proxy", () => {
  const original = process.env.ADMIN_SECRET;

  beforeEach(() => {
    process.env.ADMIN_SECRET = TEST_ADMIN_SECRET;
  });

  afterEach(() => {
    process.env.ADMIN_SECRET = original;
  });

  const makeRequest = (pathname: string, token?: string) => {
    const req = new NextRequest(`http://localhost${pathname}`);
    if (token) req.cookies.set(ADMIN_COOKIE, token);
    return req;
  };

  const expectRedirectToLogin = (response: Response) => {
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost/admin/login");
  };

  describe("when accessing a protected admin route", () => {
    it("redirects to /admin/login if no token is present", () => {
      expectRedirectToLogin(proxy(makeRequest("/admin")));
    });

    it("redirects to /admin/login if token is invalid", () => {
      expectRedirectToLogin(proxy(makeRequest("/admin", "wrong-token")));
    });

    it("redirects when the raw secret is sent as the cookie (old format)", () => {
      expectRedirectToLogin(proxy(makeRequest("/admin", TEST_ADMIN_SECRET)));
    });

    it("allows access with a valid session token", () => {
      expect(proxy(makeRequest("/admin", adminToken())).status).toBe(200);
    });
  });

  describe("when ADMIN_SECRET is not configured", () => {
    it("redirects a request with no cookie instead of letting it through", () => {
      delete process.env.ADMIN_SECRET;
      expectRedirectToLogin(proxy(makeRequest("/admin")));
    });

    it("redirects even a token that was valid under the old secret", () => {
      const token = adminToken();
      delete process.env.ADMIN_SECRET;
      expectRedirectToLogin(proxy(makeRequest("/admin", token)));
    });
  });

  describe("when accessing /admin/login", () => {
    it("always allows access regardless of token", () => {
      expect(proxy(makeRequest("/admin/login")).status).toBe(200);
    });
  });

  describe("when accessing a nested admin route", () => {
    it("redirects if accessing /admin/dashboard without a token", () => {
      expectRedirectToLogin(proxy(makeRequest("/admin/dashboard")));
    });
  });
});
