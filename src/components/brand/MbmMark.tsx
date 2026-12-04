import React from "react";

interface MbmMarkProps {
  size?: number;
  className?: string;
}

/**
 * Pure Circle ∩ Square emblem of MindsBehindMaking (logo-only mark, no wordmark).
 */
export function MbmMark({ size = 32, className = "" }: MbmMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="12 12 76 76"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M40 40 L40 64 A24 24 0 1 1 64 40 Z" fill="#F4F1EA" />
      <path d="M64 40 L84 40 L84 84 L40 84 L40 64 A24 24 0 0 0 64 40 Z" fill="#F4F1EA" />
      <path d="M40 40 L64 40 A24 24 0 0 1 40 64 Z" fill="#C8933C" />
    </svg>
  );
}
