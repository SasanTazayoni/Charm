import { describe, it, expect } from "vitest";
import { POST } from "./route";
import { ADMIN_COOKIE } from "@/lib/auth";

describe("POST /api/admin/logout", () => {
  it("succeeds and deletes the admin session cookie", async () => {
    const response = await POST();
    expect(response.status).toBe(200);
    expect(response.cookies.get(ADMIN_COOKIE)?.value).toBe("");
  });
});
