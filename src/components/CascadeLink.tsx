"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useCascade, type CascadeVariant } from "@/hooks/useCascade";

type Props = ComponentProps<typeof Link> & {
  variant: CascadeVariant;
};

export default function CascadeLink({ children, className = "", variant, ...props }: Props) {
  const attachCascade = useCascade<HTMLAnchorElement>(variant);

  return (
    <Link ref={attachCascade} className={`cascade-button ${className}`} {...props}>
      <span className="cascade-button-content">{children}</span>
    </Link>
  );
}
