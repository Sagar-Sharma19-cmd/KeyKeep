import type { ReactNode } from "react";

export function AuthHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div>
      <h1 className="font-display text-title font-semibold">{title}</h1>
      {children && <p className="mt-1.5 text-body text-muted-foreground [overflow-wrap:anywhere]">{children}</p>}
    </div>
  );
}
