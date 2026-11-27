import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE = "admin_auth";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

const TOKEN_VERSION = "v1";

export const ADMIN_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: SESSION_MAX_AGE_SECONDS,
  path: "/",
} as const;

/** The signing secret, or null when it is missing so callers fail closed. */
export function getAdminSecret(): string | null {
  const secret = process.env.ADMIN_SECRET;
  return secret ? secret : null;
}

function sign(payload: string, secret: string): Buffer {
  return createHmac("sha256", secret).update(payload).digest();
}

/**
 * Creates a session token of the form `v1.<expiry>.<signature>`.
 * The secret itself never leaves the server, and the expiry is enforced on verify.
 */
export function createSessionToken(secret: string, now = Date.now()): string {
  const expiresAt = Math.floor(now / 1000) + SESSION_MAX_AGE_SECONDS;
  const payload = `${TOKEN_VERSION}.${expiresAt}`;
  return `${payload}.${sign(payload, secret).toString("base64url")}`;
}

export function verifySessionToken(
  token: string | undefined,
  secret: string | null,
  now = Date.now(),
): boolean {
  if (!token || !secret) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [version, expiresAtRaw, signatureRaw] = parts;
  if (version !== TOKEN_VERSION || !/^\d+$/.test(expiresAtRaw)) return false;
  if (Number(expiresAtRaw) * 1000 <= now) return false;

  const expected = sign(`${version}.${expiresAtRaw}`, secret);
  const actual = Buffer.from(signatureRaw, "base64url");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function isAdminRequest(request: NextRequest): boolean {
  return verifySessionToken(request.cookies.get(ADMIN_COOKIE)?.value, getAdminSecret());
}
