import type { ReactNode } from "react";
import { CopyButton } from "@/components/ui/copy-button";

export interface Fact {
  label: string;
  value: ReactNode;
  /** For identifiers: shows the value in monospace with a button that copies this text. */
  copyText?: string;
}

/** Labels and values, shown in full so that they can be read and copied. */
export function FactList({ facts }: { facts: Fact[] }) {
  return (
    <dl className="divide-y divide-border">
      {facts.map(({ label, value, copyText }) => (
        <div
          key={label}
          className="grid min-h-12 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 py-2.5 pl-5 pr-3 sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:py-2"
        >
          <dt className="text-small text-muted-foreground">{label}</dt>
          <dd
            className={`col-start-1 text-small [overflow-wrap:anywhere] sm:col-start-2 ${copyText ? "font-mono" : ""}`}
          >
            {value}
          </dd>
          {copyText && (
            <dd className="col-start-2 row-span-2 row-start-1 sm:col-start-3 sm:row-span-1">
              <CopyButton value={copyText} label={label} />
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
