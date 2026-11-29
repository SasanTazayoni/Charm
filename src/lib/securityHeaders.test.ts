import { describe, it, expect } from "vitest";
import { contentSecurityPolicy, securityHeaders } from "./securityHeaders";

const directive = (policy: string, name: string) =>
  policy.split("; ").find((part) => part.startsWith(`${name} `)) ?? "";

describe("contentSecurityPolicy", () => {
  const production = contentSecurityPolicy(false, true);

  it("lets other sites embed the public pages", () => {
    expect(directive(production, "frame-ancestors")).toBe("");
  });

  it("stops other sites from embedding the admin panel, so it cannot be clickjacked", () => {
    expect(directive(contentSecurityPolicy(false, false), "frame-ancestors")).toBe("frame-ancestors 'none'");
  });

  it("only loads content from this site, plus the hero videos and their poster from Cloudinary", () => {
    expect(directive(production, "default-src")).toBe("default-src 'self'");
    expect(directive(production, "img-src")).toBe("img-src 'self' data: blob: https://res.cloudinary.com");
    expect(directive(production, "media-src")).toBe("media-src 'self' https://res.cloudinary.com");
    expect(directive(production, "connect-src")).toBe("connect-src 'self'");
  });

  it("blocks plugins and locks the base URL and form targets to this site", () => {
    expect(directive(production, "object-src")).toBe("object-src 'none'");
    expect(directive(production, "base-uri")).toBe("base-uri 'self'");
    expect(directive(production, "form-action")).toBe("form-action 'self'");
  });

  it("is strict in production: no eval, no websockets, and insecure requests are upgraded", () => {
    expect(production).not.toContain("'unsafe-eval'");
    expect(production).not.toContain("ws:");
    expect(production).toContain("upgrade-insecure-requests");
  });

  it("allows what the development tools need only in development", () => {
    const development = contentSecurityPolicy(true, true);
    expect(directive(development, "script-src")).toContain("'unsafe-eval'");
    expect(directive(development, "connect-src")).toContain("ws:");
    expect(development).not.toContain("upgrade-insecure-requests");
  });
});

describe("securityHeaders", () => {
  const toObject = (headers: { key: string; value: string }[]) =>
    Object.fromEntries(headers.map(({ key, value }) => [key, value]));

  it("sends the protective headers on public pages without blocking embedding", () => {
    expect(toObject(securityHeaders(false, true))).toEqual({
      "Content-Security-Policy": contentSecurityPolicy(false, true),
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=(), browsing-topics=()",
    });
  });

  it("also forbids framing on the admin panel", () => {
    expect(toObject(securityHeaders(false, false))).toEqual({
      "Content-Security-Policy": contentSecurityPolicy(false, false),
      "X-Frame-Options": "DENY",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=(), browsing-topics=()",
    });
  });
});
