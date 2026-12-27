import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Clock, Info } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const TONES = {
  error: { box: "border-destructive/30 bg-destructive-subtle", icon: "text-destructive", Icon: AlertCircle },
  warning: { box: "border-warning/30 bg-warning-subtle", icon: "text-warning", Icon: Clock },
  success: { box: "border-success/30 bg-success-subtle", icon: "text-success", Icon: CheckCircle2 },
  info: { box: "border-info/30 bg-info-subtle", icon: "text-info", Icon: Info },
};

interface AlertProps {
  tone: keyof typeof TONES;
  title?: string;
  children: ReactNode;
  action?: ReactNode;
}

/** Errors interrupt screen readers. Every other tone is announced politely. */
export function Alert({ tone, title, children, action }: AlertProps) {
  const { box, icon, Icon } = TONES[tone];

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex flex-wrap items-center gap-3 rounded-md border p-3 text-small text-foreground", box)}
    >
      <div className="flex min-w-0 flex-1 basis-56 items-start gap-2.5">
        <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", icon)} aria-hidden="true" />
        <div className="min-w-0 break-words">
          {title && <p className="font-medium">{title}</p>}
          {children}
        </div>
      </div>
      {action}
    </div>
  );
}
