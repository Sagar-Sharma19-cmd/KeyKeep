import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export function Card({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn("rounded-lg border border-border bg-card text-card-foreground", className)}
      {...props}
    />
  );
}

/** A card's title row. Give the card `aria-labelledby` with the same id. */
export function CardHeader({ id, title, children }: { id: string; title: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-14 items-center justify-between gap-4 border-b border-border py-2 pl-5 pr-3">
      <h2 id={id} className="font-display text-heading font-semibold">
        {title}
      </h2>
      {children}
    </div>
  );
}
