import { describe, it, expect } from "vitest";
import { POST } from "./route";
import { ADMIN_COOKIE } from "@/lib/auth";

describe("POST /api/admin/logout", () => {
  it("returns 200", async () => {
    const response = await POST();
    expect(response.status).toBe(200);
  });

  it("deletes the admin session cookie", async () => {
    const response = await POST();
    const cookie = response.cookies.get(ADMIN_COOKIE);
    expect(cookie?.value).toBe("");
  });
});
