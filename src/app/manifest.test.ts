import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import manifest from "./manifest";

describe("manifest", () => {
  it("has every field browsers need to install the site", () => {
    expect(manifest()).toMatchObject({
      name: "Charm by Mirjana",
      short_name: "Charm",
      start_url: "/",
      display: "standalone",
      theme_color: "#061711",
      background_color: "#061711",
    });
  });

  it("provides 192px and 512px icons that exist", () => {
    const icons = manifest().icons ?? [];
    expect(icons.map((icon) => icon.sizes)).toEqual(["192x192", "512x512"]);
    for (const icon of icons) {
      expect(existsSync(join(process.cwd(), "public", icon.src))).toBe(true);
    }
  });
});
