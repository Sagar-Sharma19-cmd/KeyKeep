import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

interface EmptyStateProps {
  /** A decorative picture of what will fill the space. */
  visual: ReactNode;
  title: string;
  description: string;
  children?: ReactNode;
}

export function EmptyState({ visual, title, description, children }: EmptyStateProps) {
  return (
    <Card className="flex flex-col items-center px-5 py-12 text-center sm:py-16">
      <div aria-hidden="true">{visual}</div>
      <h2 className="mt-8 font-display text-lead font-semibold tracking-[-0.015em]">{title}</h2>
      <p className="mt-1 max-w-sm text-body text-muted-foreground">{description}</p>
      {children && <div className="mt-6">{children}</div>}
    </Card>
  );
}
