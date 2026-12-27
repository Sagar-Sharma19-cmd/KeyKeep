import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

const TONES = {
  neutral: "bg-secondary text-secondary-foreground",
  accent: "bg-accent text-accent-foreground",
  info: "bg-info-subtle text-info",
  success: "bg-success-subtle text-success",
};

export type BadgeTone = keyof typeof TONES;

export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-0.5 text-meta font-medium",
        TONES[tone]
      )}
    >
      {children}
    </span>
  );
}
