import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "./route";
import { ADMIN_COOKIE } from "@/lib/auth";
import { TEST_ADMIN_SECRET, adminToken } from "@/test/auth";

const makeRequest = (token?: string) => {
  const req = new NextRequest("http://localhost/api/admin/session");
  if (token) req.cookies.set(ADMIN_COOKIE, token);
  return req;
};

describe("GET /api/admin/session", () => {
  beforeEach(() => {
    process.env.ADMIN_SECRET = TEST_ADMIN_SECRET;
  });

  it("confirms a valid session with 204", () => {
    expect(GET(makeRequest(adminToken())).status).toBe(204);
  });

  it("rejects a missing or invalid session with 401", () => {
    expect(GET(makeRequest()).status).toBe(401);
    expect(GET(makeRequest("forged")).status).toBe(401);
  });

  it("is never cached", () => {
    expect(GET(makeRequest(adminToken())).headers.get("Cache-Control")).toBe("no-store");
  });
});
