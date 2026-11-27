import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { register } from "./instrumentation";
import { findEnvProblems } from "@/lib/env";

vi.mock("@/lib/env", () => ({ findEnvProblems: vi.fn() }));

describe("register", () => {
  let consoleError: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleError.mockRestore();
  });

  it("stays silent when the environment is configured", () => {
    vi.mocked(findEnvProblems).mockReturnValue([]);
    register();
    expect(consoleError).not.toHaveBeenCalled();
  });

  it("logs every problem in a single message that points to .env.example", () => {
    vi.mocked(findEnvProblems).mockReturnValue([
      "ADMIN_SECRET is not set",
      "Admin login is disabled until ADMIN_PASSWORD and ADMIN_SECRET are set",
    ]);

    register();

    expect(consoleError).toHaveBeenCalledOnce();
    expect(consoleError).toHaveBeenCalledWith(
      "[env] Environment problems found (see .env.example):\n" +
        "  - ADMIN_SECRET is not set\n" +
        "  - Admin login is disabled until ADMIN_PASSWORD and ADMIN_SECRET are set",
    );
  });

  it("does not stop the server from starting", () => {
    vi.mocked(findEnvProblems).mockReturnValue(["BLOB_READ_WRITE_TOKEN is not set"]);
    expect(() => register()).not.toThrow();
  });
});
