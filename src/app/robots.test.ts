import { describe, it, expect } from "vitest";
import robots from "./robots";

describe("robots", () => {
  it("lets search engines crawl the public site", () => {
    expect(robots().rules).toMatchObject({ userAgent: "*", allow: "/" });
  });

  it("keeps the admin pages in every language out of search results", () => {
    expect(robots().rules).toMatchObject({ disallow: ["/admin", "/sr/admin"] });
  });
});
