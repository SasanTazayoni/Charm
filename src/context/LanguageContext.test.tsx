import { describe, it, expect } from "vitest";
import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { LanguageProvider, useLanguage } from "./LanguageContext";

describe("LanguageContext", () => {
  it("throws if used outside of LanguageProvider", () => {
    expect(() => renderHook(() => useLanguage())).toThrow(
      "useLanguage must be used within a LanguageProvider",
    );
  });

  it("defaults to English", () => {
    const { result } = renderHook(() => useLanguage(), { wrapper: LanguageProvider });
    expect(result.current.language).toBe("English");
  });

  it("provides the language it is given", () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <LanguageProvider language="Serbian">{children}</LanguageProvider>
    );
    const { result } = renderHook(() => useLanguage(), { wrapper });
    expect(result.current.language).toBe("Serbian");
  });
});
