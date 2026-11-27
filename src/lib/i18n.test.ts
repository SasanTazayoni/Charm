import { describe, it, expect } from "vitest";
import { isLocale, localizedPath, parseLanguage, splitLocale } from "./i18n";

describe("parseLanguage", () => {
  it.each([
    ["English", "English"],
    ["Serbian", "Serbian"],
  ])("accepts %s", (value, expected) => {
    expect(parseLanguage(value)).toBe(expected);
  });

  it.each([["english"], ["French"], [""], [undefined]])("rejects %j", (value) => {
    expect(parseLanguage(value)).toBeNull();
  });
});

describe("isLocale", () => {
  it("accepts the supported locales only", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("sr")).toBe(true);
    expect(isLocale("de")).toBe(false);
    expect(isLocale("admin")).toBe(false);
  });
});

describe("splitLocale", () => {
  it.each([
    ["/", null, "/"],
    ["/admin", null, "/admin"],
    ["/sr", "sr", "/"],
    ["/sr/", "sr", "/"],
    ["/sr/admin/login", "sr", "/admin/login"],
    ["/en/admin", "en", "/admin"],
    ["/srpski", null, "/srpski"],
    ["", null, ""],
  ])("splits %j into locale %j and path %j", (pathname, locale, path) => {
    expect(splitLocale(pathname)).toEqual({ locale, path });
  });
});

describe("localizedPath", () => {
  it.each([
    ["English", "/", "/"],
    ["English", "/admin/login", "/admin/login"],
    ["Serbian", "/", "/sr"],
    ["Serbian", "/admin/login", "/sr/admin/login"],
    ["Serbian", "admin", "/sr/admin"],
  ] as const)("gives %s %j as %j", (language, path, expected) => {
    expect(localizedPath(language, path)).toBe(expected);
  });
});
