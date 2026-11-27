import { describe, it, expect } from "vitest";
import { isBlobAlreadyExistsError } from "./blobErrors";

describe("isBlobAlreadyExistsError", () => {
  it("recognises the error Vercel Blob throws for an existing pathname", () => {
    const error = new Error(
      "Vercel Blob: This blob already exists, use `allowOverwrite: true` if you want to overwrite it.",
    );
    expect(isBlobAlreadyExistsError(error)).toBe(true);
  });

  it.each([
    ["another storage error", new Error("Vercel Blob: Store not found")],
    ["a non-error value", "already exists"],
    ["undefined", undefined],
  ])("returns false for %s", (_label, value) => {
    expect(isBlobAlreadyExistsError(value)).toBe(false);
  });
});
