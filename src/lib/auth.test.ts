import { describe, it, expect, afterEach } from "vitest";
import { NextRequest } from "next/server";
import {
  ADMIN_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  getAdminSecret,
  isAdminRequest,
  verifySessionToken,
} from "./auth";

const SECRET = "unit-test-secret-0123456789abcdef";
const NOW = Date.UTC(2026, 10, 27, 12, 0, 0);

describe("createSessionToken / verifySessionToken", () => {
  it("accepts a freshly created token", () => {
    const token = createSessionToken(SECRET, NOW);
    expect(verifySessionToken(token, SECRET, NOW)).toBe(true);
  });

  it("never puts the secret itself in the token", () => {
    expect(createSessionToken(SECRET, NOW)).not.toContain(SECRET);
  });

  it("accepts a token just before it expires", () => {
    const token = createSessionToken(SECRET, NOW);
    const justBefore = NOW + SESSION_MAX_AGE_SECONDS * 1000 - 1000;
    expect(verifySessionToken(token, SECRET, justBefore)).toBe(true);
  });

  it("rejects an expired token", () => {
    const token = createSessionToken(SECRET, NOW);
    const afterExpiry = NOW + SESSION_MAX_AGE_SECONDS * 1000;
    expect(verifySessionToken(token, SECRET, afterExpiry)).toBe(false);
  });

  it("rejects a token signed with a different secret", () => {
    const token = createSessionToken("another-secret-0123456789abcdefgh", NOW);
    expect(verifySessionToken(token, SECRET, NOW)).toBe(false);
  });

  it("rejects a token whose expiry was extended without re-signing", () => {
    const [version, expiresAt, signature] = createSessionToken(SECRET, NOW).split(".");
    const forged = `${version}.${Number(expiresAt) + 60 * 60 * 24 * 365}.${signature}`;
    expect(verifySessionToken(forged, SECRET, NOW)).toBe(false);
  });

  it("rejects the raw secret used as a token (the old cookie format)", () => {
    expect(verifySessionToken(SECRET, SECRET, NOW)).toBe(false);
  });

  it.each([
    ["undefined", undefined],
    ["an empty string", ""],
    ["too few parts", "v1.123"],
    ["too many parts", "v1.123.abc.def"],
    ["an unknown version", "v2.9999999999.abc"],
    ["a non-numeric expiry", "v1.soon.abc"],
  ])("rejects %s", (_label, token) => {
    expect(verifySessionToken(token, SECRET, NOW)).toBe(false);
  });

  it("rejects every token when the secret is missing", () => {
    const token = createSessionToken(SECRET, NOW);
    expect(verifySessionToken(token, null, NOW)).toBe(false);
  });
});

describe("getAdminSecret", () => {
  const original = process.env.ADMIN_SECRET;
  afterEach(() => {
    process.env.ADMIN_SECRET = original;
  });

  it("returns null when ADMIN_SECRET is unset", () => {
    delete process.env.ADMIN_SECRET;
    expect(getAdminSecret()).toBeNull();
  });

  it("returns null when ADMIN_SECRET is empty", () => {
    process.env.ADMIN_SECRET = "";
    expect(getAdminSecret()).toBeNull();
  });
});

describe("isAdminRequest", () => {
  const original = process.env.ADMIN_SECRET;
  afterEach(() => {
    process.env.ADMIN_SECRET = original;
  });

  const requestWith = (token?: string) => {
    const req = new NextRequest("http://localhost/api/upload");
    if (token !== undefined) req.cookies.set(ADMIN_COOKIE, token);
    return req;
  };

  it("accepts a request carrying a valid session cookie", () => {
    process.env.ADMIN_SECRET = SECRET;
    expect(isAdminRequest(requestWith(createSessionToken(SECRET)))).toBe(true);
  });

  it("rejects a request without a cookie", () => {
    process.env.ADMIN_SECRET = SECRET;
    expect(isAdminRequest(requestWith())).toBe(false);
  });

  it("fails closed when ADMIN_SECRET is unset and there is no cookie", () => {
    delete process.env.ADMIN_SECRET;
    expect(isAdminRequest(requestWith())).toBe(false);
  });
});
