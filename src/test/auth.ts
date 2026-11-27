import { createSessionToken } from "@/lib/auth";

export const TEST_ADMIN_SECRET = "test-admin-secret-0123456789abcdef";

export function adminToken(): string {
  return createSessionToken(TEST_ADMIN_SECRET);
}
