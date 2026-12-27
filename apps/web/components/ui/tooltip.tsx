"use client";

import { useState, type ReactNode } from "react";

/**
 * Names an icon-only control on hover and keyboard focus. The control needs its own accessible
 * name, so the tooltip is hidden from screen readers. It is fixed so that no scroll area clips it.
 */
export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const hide = () => setPosition(null);
  const show = (element: HTMLElement) => {
    const box = element.getBoundingClientRect();
    setPosition({ top: box.top + box.height / 2, left: box.right + 18 });
  };

  return (
    <div
      onPointerEnter={(event) => event.pointerType === "mouse" && show(event.currentTarget)}
      onPointerLeave={hide}
      onFocus={(event) => event.target.matches(":focus-visible") && show(event.currentTarget)}
      onBlur={hide}
      onClick={hide}
      onKeyDown={(event) => event.key === "Escape" && hide()}
    >
      {children}
      {position && (
        <span
          aria-hidden="true"
          style={position}
          className="pointer-events-none fixed z-50 -translate-y-1/2 whitespace-nowrap rounded-md bg-foreground px-2.5 py-1.5 text-meta font-medium text-background shadow-overlay"
        >
          {label}
        </span>
      )}
    </div>
  );
}
