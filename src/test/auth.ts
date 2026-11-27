import { createSessionToken } from "@/lib/auth";

export const TEST_ADMIN_SECRET = "test-admin-secret-0123456789abcdef";

/** A valid, unexpired session token signed with TEST_ADMIN_SECRET. */
export function adminToken(): string {
  return createSessionToken(TEST_ADMIN_SECRET);
}
