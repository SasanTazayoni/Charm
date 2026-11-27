import { useCallback, useEffect, useRef, useState } from "react";

export const MODAL_TRANSITION_MS = 300;

export function useModalState() {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const frameRef = useRef<number | undefined>(undefined);

  const cancelPending = useCallback(() => {
    clearTimeout(closeTimerRef.current);
    if (frameRef.current !== undefined) cancelAnimationFrame(frameRef.current);
    closeTimerRef.current = undefined;
    frameRef.current = undefined;
  }, []);

  useEffect(() => cancelPending, [cancelPending]);

  const open = useCallback(() => {
    cancelPending();
    setIsOpen(true);
    frameRef.current = requestAnimationFrame(() => setIsVisible(true));
  }, [cancelPending]);

  const close = useCallback(() => {
    cancelPending();
    setIsVisible(false);
    closeTimerRef.current = setTimeout(() => setIsOpen(false), MODAL_TRANSITION_MS);
  }, [cancelPending]);

  return { isOpen, isVisible, open, close };
}
