"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

// The margins are important because a parent's space-y utility would override them.
const PLACEMENTS = {
  center:
    "dialog-center !m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-border bg-popover p-5 text-popover-foreground sm:p-6",
  left: "dialog-left !m-0 h-dvh max-h-none w-72 max-w-[85vw] border-r border-sidebar-border bg-sidebar p-0 text-sidebar-foreground",
};

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  placement?: keyof typeof PLACEMENTS;
  children: ReactNode;
}

/**
 * A modal built on the native <dialog>, which traps focus, closes on Escape and
 * returns focus to the element that opened it. Children stay mounted while it is closed.
 * Focus starts on the element marked `data-autofocus`, or else on the first control.
 */
export function Dialog({
  isOpen,
  onClose,
  title,
  description,
  placement = "center",
  children,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const isDrawer = placement === "left";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && !dialog?.open) {
      dialog?.showModal();
      dialog?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    } else if (!isOpen && dialog?.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={(event) => {
        // close events from a nested dialog bubble through React
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      onClick={(event) => {
        // The dialog itself is the target only when its backdrop or padding is clicked.
        if (event.target !== event.currentTarget) {
          return;
        }
        const box = event.currentTarget.getBoundingClientRect();
        const isInside =
          event.clientX >= box.left &&
          event.clientX <= box.right &&
          event.clientY >= box.top &&
          event.clientY <= box.bottom;
        if (!isInside) {
          onClose();
        }
      }}
      className={cn("dialog overflow-y-auto shadow-overlay", PLACEMENTS[placement])}
    >
      <div className={cn("flex items-start justify-between gap-4", isDrawer && "sr-only")}>
        <div className="min-w-0">
          <h2 id={titleId} className="text-heading font-semibold">
            {title}
          </h2>
          {description && (
            <p id={descriptionId} className="mt-1 text-body text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {!isDrawer && (
          <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose} className="-mr-2 -mt-2">
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>
      {children}
    </dialog>
  );
}
