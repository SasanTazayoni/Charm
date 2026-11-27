import { describe, it, expect } from "vitest";
import { findEnvProblems } from "./env";

const complete = {
  BLOB_READ_WRITE_TOKEN: "blob-token",
  ADMIN_PASSWORD: "password",
  ADMIN_SECRET: "a".repeat(32),
};

describe("findEnvProblems", () => {
  it("reports nothing when every variable is set", () => {
    expect(findEnvProblems(complete)).toEqual([]);
  });

  it("reports each missing variable", () => {
    expect(findEnvProblems({})).toEqual([
      "BLOB_READ_WRITE_TOKEN is not set",
      "ADMIN_PASSWORD is not set",
      "ADMIN_SECRET is not set",
      "Admin login is disabled until ADMIN_PASSWORD and ADMIN_SECRET are set",
    ]);
  });

  it("treats an empty value as missing", () => {
    expect(findEnvProblems({ ...complete, ADMIN_SECRET: "" })).toEqual([
      "ADMIN_SECRET is not set",
      "Admin login is disabled until ADMIN_PASSWORD and ADMIN_SECRET are set",
    ]);
  });

  it("does not claim admin login is disabled when only the blob token is missing", () => {
    expect(findEnvProblems({ ...complete, BLOB_READ_WRITE_TOKEN: undefined })).toEqual([
      "BLOB_READ_WRITE_TOKEN is not set",
    ]);
  });

  it("warns when ADMIN_SECRET is too short", () => {
    const problems = findEnvProblems({ ...complete, ADMIN_SECRET: "short" });
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(/shorter than 32 characters/);
  });
});
