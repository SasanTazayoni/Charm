import { describe, it, expect } from "vitest";
import { contentSecurityPolicy, securityHeaders } from "./securityHeaders";

const directive = (policy: string, name: string) =>
  policy.split("; ").find((part) => part.startsWith(`${name} `)) ?? "";

describe("contentSecurityPolicy", () => {
  const production = contentSecurityPolicy(false);

  it("stops other sites from embedding the pages, so the admin panel cannot be clickjacked", () => {
    expect(directive(production, "frame-ancestors")).toBe("frame-ancestors 'none'");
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
    const development = contentSecurityPolicy(true);
    expect(directive(development, "script-src")).toContain("'unsafe-eval'");
    expect(directive(development, "connect-src")).toContain("ws:");
    expect(development).not.toContain("upgrade-insecure-requests");
  });
});

describe("securityHeaders", () => {
  it("sends the full set of protective headers", () => {
    const headers = Object.fromEntries(securityHeaders(false).map(({ key, value }) => [key, value]));
    expect(headers).toEqual({
      "Content-Security-Policy": contentSecurityPolicy(false),
      "X-Frame-Options": "DENY",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=(), browsing-topics=()",
    });
  });
});
