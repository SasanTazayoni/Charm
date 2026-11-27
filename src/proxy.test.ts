import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { proxy } from "./proxy";
import { NextRequest } from "next/server";
import { ADMIN_COOKIE } from "@/lib/auth";
import { LANGUAGE_COOKIE } from "@/lib/i18n";
import { TEST_ADMIN_SECRET, adminToken } from "@/test/auth";

const ORIGIN = "http://localhost";

const makeRequest = (pathname: string, cookies: Record<string, string> = {}) => {
  const req = new NextRequest(`${ORIGIN}${pathname}`);
  for (const [name, value] of Object.entries(cookies)) req.cookies.set(name, value);
  return req;
};

const rewrittenTo = (response: Response) => {
  const header = response.headers.get("x-middleware-rewrite");
  return header ? new URL(header).pathname : null;
};

const expectRedirect = (response: Response, pathname: string, status = 307) => {
  expect(response.status).toBe(status);
  expect(response.headers.get("location")).toBe(`${ORIGIN}${pathname}`);
};

describe("proxy", () => {
  const original = process.env.ADMIN_SECRET;

  beforeEach(() => {
    process.env.ADMIN_SECRET = TEST_ADMIN_SECRET;
  });

  afterEach(() => {
    process.env.ADMIN_SECRET = original;
  });

  describe("language routing", () => {
    it("serves English pages at unprefixed URLs", () => {
      expect(rewrittenTo(proxy(makeRequest("/")))).toBe("/en");
      expect(rewrittenTo(proxy(makeRequest("/admin/login")))).toBe("/en/admin/login");
    });

    it("serves Serbian pages under /sr as they are", () => {
      const response = proxy(makeRequest("/sr"));
      expect(response.status).toBe(200);
      expect(rewrittenTo(response)).toBeNull();
    });

    it("permanently redirects /en URLs to their single English address", () => {
      expectRedirect(proxy(makeRequest("/en")), "/", 308);
      expectRedirect(proxy(makeRequest("/en/admin/login")), "/admin/login", 308);
    });

    it("sends visitors who chose Serbian from an English URL to the Serbian page", () => {
      expectRedirect(proxy(makeRequest("/", { [LANGUAGE_COOKIE]: "Serbian" })), "/sr");
    });

    it("leaves visitors who chose English, or sent an unknown value, on English", () => {
      expect(rewrittenTo(proxy(makeRequest("/", { [LANGUAGE_COOKIE]: "English" })))).toBe("/en");
      expect(rewrittenTo(proxy(makeRequest("/", { [LANGUAGE_COOKIE]: "Klingon" })))).toBe("/en");
    });

    it("never overrides an explicit /sr URL with the saved choice", () => {
      const response = proxy(makeRequest("/sr", { [LANGUAGE_COOKIE]: "English" }));
      expect(response.status).toBe(200);
    });
  });

  describe("admin protection", () => {
    it("redirects to the English login without a session", () => {
      expectRedirect(proxy(makeRequest("/admin")), "/admin/login");
    });

    it("redirects to the Serbian login from a Serbian admin URL", () => {
      expectRedirect(proxy(makeRequest("/sr/admin")), "/sr/admin/login");
    });

    it("redirects an invalid or old-format session", () => {
      expectRedirect(proxy(makeRequest("/admin", { [ADMIN_COOKIE]: "wrong-token" })), "/admin/login");
      expectRedirect(proxy(makeRequest("/admin", { [ADMIN_COOKIE]: TEST_ADMIN_SECRET })), "/admin/login");
    });

    it("protects nested admin pages", () => {
      expectRedirect(proxy(makeRequest("/admin/dashboard")), "/admin/login");
    });

    it("lets a valid session through", () => {
      const cookies = { [ADMIN_COOKIE]: adminToken() };
      expect(rewrittenTo(proxy(makeRequest("/admin", cookies)))).toBe("/en/admin");
      expect(proxy(makeRequest("/sr/admin", cookies)).status).toBe(200);
    });

    it("lets visitors without a session reach the login page", () => {
      expect(rewrittenTo(proxy(makeRequest("/admin/login")))).toBe("/en/admin/login");
      expect(proxy(makeRequest("/sr/admin/login")).status).toBe(200);
    });

    it("sends an already logged-in admin from the login page to the admin page", () => {
      const cookies = { [ADMIN_COOKIE]: adminToken() };
      expectRedirect(proxy(makeRequest("/admin/login", cookies)), "/admin");
      expectRedirect(proxy(makeRequest("/sr/admin/login", cookies)), "/sr/admin");
    });

    it("does not treat lookalike paths as admin pages", () => {
      expect(rewrittenTo(proxy(makeRequest("/administrator")))).toBe("/en/administrator");
    });

    describe("when ADMIN_SECRET is not configured", () => {
      it("redirects a request with no cookie instead of letting it through", () => {
        delete process.env.ADMIN_SECRET;
        expectRedirect(proxy(makeRequest("/admin")), "/admin/login");
      });

      it("redirects even a token that was valid under the old secret", () => {
        const token = adminToken();
        delete process.env.ADMIN_SECRET;
        expectRedirect(proxy(makeRequest("/admin", { [ADMIN_COOKIE]: token })), "/admin/login");
      });
    });
  });
});
