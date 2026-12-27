import { Diamond } from "@/components/brand/diamond";
import { cn } from "@/lib/utils/cn";

const EVENTS = [
  { actor: "Priya", action: "revealed", target: "DATABASE_URL", place: "production", time: "09:41:07" },
  { actor: "ci-deploy", action: "read", target: "STRIPE_SECRET_KEY", place: "production", time: "09:38:52" },
  { actor: "Tom", action: "changed", target: "SESSION_SECRET", place: "staging", time: "09:12:30" },
  { actor: "Priya", action: "deleted", target: "OLD_API_TOKEN", place: "development", time: "08:57:14" },
];

/** A picture of the planned audit log. */
export function AuditPreview({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="Design preview of the planned audit log, showing example events with a person, an action, a secret name and a time."
      className={cn("overflow-hidden rounded-lg border border-border bg-card shadow-overlay", className)}
    >
      <div aria-hidden="true" className="divide-y divide-border">
        {EVENTS.map(({ actor, action, target, place, time }) => (
          <div key={time} className="flex items-start gap-3 px-4 py-3.5 text-small sm:items-center">
            <Diamond className="mt-1 text-primary sm:mt-0" />
            <span className="min-w-0 flex-1">
              <span className="font-medium">{actor}</span>{" "}
              <span className="text-muted-foreground">{action}</span>{" "}
              <span className="break-all font-mono text-meta">{target}</span>{" "}
              <span className="text-muted-foreground">in {place}</span>
            </span>
            <span className="font-mono text-meta text-muted-foreground">{time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
