import { cn } from "@/lib/utils/cn";

/** Filled means available or done. Outlined means planned. Always pair it with text. */
export function Diamond({ isFilled = true, className }: { isFilled?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" className={cn("h-3 w-3 shrink-0", className)}>
      <path
        d="M6 1l5 5-5 5-5-5z"
        fill={isFilled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.25"
      />
    </svg>
  );
}

/** A hidden value. The width does not reveal the real length, so pass any count. */
export function MaskedValue({ count = 12, className }: { count?: number; className?: string }) {
  return (
    <span
      role="img"
      aria-label="Hidden value"
      className={cn("mask-diamonds max-w-full", className)}
      style={{ width: count * 10 }}
    />
  );
}

/** An organization's initial in the brand's cut-corner tile. */
export function Monogram({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "cut-corner flex h-8 w-8 shrink-0 items-center justify-center bg-primary font-display text-body font-semibold uppercase text-primary-foreground",
        className
      )}
    >
      {name.trim().charAt(0)}
    </span>
  );
}
