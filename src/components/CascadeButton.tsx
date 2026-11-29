"use client";

import type { ButtonHTMLAttributes } from "react";
import { useCascade, type CascadeVariant } from "@/hooks/useCascade";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant: CascadeVariant;
};

export default function CascadeButton({ children, className = "", variant, ...props }: Props) {
  const attachCascade = useCascade<HTMLButtonElement>(variant);

  return (
    <button ref={attachCascade} className={`cascade-button ${className}`} {...props}>
      <span className="cascade-button-content">{children}</span>
    </button>
  );
}
