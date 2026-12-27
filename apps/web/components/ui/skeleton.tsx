import { cn } from "@/lib/utils/cn";

/** Wrap skeletons in an element with role="status" and a screen-reader label. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-secondary", className)} />;
}
