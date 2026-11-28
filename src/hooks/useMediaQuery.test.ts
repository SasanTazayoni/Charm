import { describe, it, expect, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { createElement } from "react";
import { useMediaQuery } from "./useMediaQuery";

function stubMatchMedia(initiallyMatches: boolean) {
  let matches = initiallyMatches;
  let listener: (() => void) | undefined;
  const removeEventListener = vi.fn();
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    get matches() {
      return matches;
    },
    media: query,
    addEventListener: (_event: string, callback: () => void) => {
      listener = callback;
    },
    removeEventListener,
  }));
  return {
    change(nextMatches: boolean) {
      matches = nextMatches;
      listener?.();
    },
    removeEventListener,
  };
}

describe("useMediaQuery", () => {
  it("reports whether the query matches", () => {
    stubMatchMedia(true);
    const { result } = renderHook(() => useMediaQuery("(max-width: 324px)"));
    expect(result.current).toBe(true);
  });

  it("updates when the screen size crosses the breakpoint", () => {
    const media = stubMatchMedia(false);
    const { result } = renderHook(() => useMediaQuery("(max-width: 324px)"));
    expect(result.current).toBe(false);

    act(() => media.change(true));
    expect(result.current).toBe(true);
  });

  it("stops listening when the component unmounts", () => {
    const media = stubMatchMedia(false);
    const { unmount } = renderHook(() => useMediaQuery("(max-width: 324px)"));
    unmount();
    expect(media.removeEventListener).toHaveBeenCalledWith("change", expect.any(Function));
  });

  it("assumes a large screen when rendering on the server", () => {
    function Probe() {
      return createElement("span", null, String(useMediaQuery("(max-width: 324px)")));
    }
    expect(renderToString(createElement(Probe))).toContain("false");
  });
});
