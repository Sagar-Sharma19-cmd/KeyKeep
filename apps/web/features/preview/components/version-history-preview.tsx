import { Diamond } from "@/components/brand/diamond";
import { cn } from "@/lib/utils/cn";

const VERSIONS = [
  { version: 7, note: "Rotated", when: "Current" },
  { version: 6, note: "Rotated", when: "12 Nov" },
  { version: 5, note: "Restored from v3", when: "30 Oct" },
];

/** A picture of the planned version history. It is decorative beside the secret editor. */
export function VersionHistoryPreview({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("w-64 rounded-lg border border-border bg-popover p-4 shadow-overlay", className)}
    >
      <p className="truncate font-mono text-meta font-medium">STRIPE_SECRET_KEY</p>
      <p className="text-meta text-muted-foreground">Version history</p>
      <div className="mt-3 space-y-3">
        {VERSIONS.map(({ version, note, when }, index) => (
          <div key={version} className="flex items-center gap-2.5 text-meta">
            <Diamond isFilled={index === 0} className={index === 0 ? "text-success" : "text-muted-foreground"} />
            <span className="font-mono">v{version}</span>
            <span className="flex-1 truncate text-muted-foreground">{note}</span>
            <span className={index === 0 ? "text-success" : "text-muted-foreground"}>{when}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
