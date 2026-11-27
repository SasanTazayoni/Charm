import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { MODAL_TRANSITION_MS, useModalState } from "./useModalState";

describe("useModalState", () => {
  let pendingFrames: Map<number, FrameRequestCallback>;
  let nextFrameId: number;

  const flushFrames = () => {
    const callbacks = [...pendingFrames.values()];
    pendingFrames.clear();
    callbacks.forEach((callback) => callback(0));
  };

  beforeEach(() => {
    vi.useFakeTimers();
    pendingFrames = new Map();
    nextFrameId = 1;
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      const id = nextFrameId++;
      pendingFrames.set(id, callback);
      return id;
    });
    vi.stubGlobal("cancelAnimationFrame", (id: number) => pendingFrames.delete(id));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const renderOpened = () => {
    const hook = renderHook(() => useModalState());
    act(() => hook.result.current.open());
    act(() => flushFrames());
    return hook;
  };

  it("opens immediately and becomes visible on the next frame", () => {
    const { result } = renderHook(() => useModalState());

    act(() => result.current.open());
    expect(result.current.isOpen).toBe(true);
    expect(result.current.isVisible).toBe(false);

    act(() => flushFrames());
    expect(result.current.isVisible).toBe(true);
  });

  it("hides immediately on close and unmounts after the transition", () => {
    const { result } = renderOpened();

    act(() => result.current.close());
    expect(result.current.isVisible).toBe(false);
    expect(result.current.isOpen).toBe(true);

    act(() => vi.advanceTimersByTime(MODAL_TRANSITION_MS));
    expect(result.current.isOpen).toBe(false);
  });

  it("stays open when reopened before the close transition finishes", () => {
    const { result } = renderOpened();

    act(() => result.current.close());
    act(() => vi.advanceTimersByTime(MODAL_TRANSITION_MS / 2));
    act(() => result.current.open());
    act(() => flushFrames());
    act(() => vi.advanceTimersByTime(MODAL_TRANSITION_MS));

    expect(result.current.isOpen).toBe(true);
    expect(result.current.isVisible).toBe(true);
  });

  it("does not become visible when closed before the opening frame runs", () => {
    const { result } = renderHook(() => useModalState());

    act(() => result.current.open());
    act(() => result.current.close());
    act(() => flushFrames());

    expect(result.current.isVisible).toBe(false);
  });

  it("closes once after repeated close calls", () => {
    const { result } = renderOpened();

    act(() => {
      result.current.close();
      result.current.close();
      result.current.close();
    });
    expect(vi.getTimerCount()).toBe(1);

    act(() => vi.advanceTimersByTime(MODAL_TRANSITION_MS));
    expect(result.current.isOpen).toBe(false);
  });

  it("cancels pending work on unmount", () => {
    const { result, unmount } = renderOpened();

    act(() => result.current.close());
    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
