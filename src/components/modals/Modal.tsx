"use client";

import { useLayoutEffect, useRef, type ReactNode, type SyntheticEvent } from "react";
import { restoreFocus } from "@/lib/focus";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type Props = {
  isOpen: boolean;
  isVisible: boolean;
  onClose: () => void;
  className: string;
  children: ReactNode;
} & ({ labelledBy: string; label?: never } | { label: string; labelledBy?: never });

export default function Modal({ isOpen, isVisible, onClose, className, labelledBy, label, children }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;

    const previouslyFocused = document.activeElement;
    dialog.showModal();
    if (!dialog.contains(document.activeElement)) {
      (dialog.querySelector<HTMLElement>(FOCUSABLE) ?? dialog).focus();
    }

    return () => {
      if (dialog.open) dialog.close();
      restoreFocus(previouslyFocused);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className={`modal ${className} ${isVisible ? "modal-visible" : ""}`}
      aria-labelledby={labelledBy}
      aria-label={label}
      tabIndex={-1}
      onCancel={handleCancel}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
