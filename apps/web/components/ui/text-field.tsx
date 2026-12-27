import type { ComponentProps, ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
}

export interface TextFieldProps extends ComponentProps<"input">, FieldProps {
  id: string;
  /** A control placed inside the right edge of the input. */
  trailing?: ReactNode;
}

interface TextAreaFieldProps extends ComponentProps<"textarea">, FieldProps {
  id: string;
  /** A control placed at the end of the label row. */
  action?: ReactNode;
}

// 16px text on small screens stops iOS from zooming in on focus.
const CONTROL =
  "w-full rounded-md border border-input bg-card px-3 text-base text-foreground transition-colors placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-60 sm:text-body";
const CONTROL_ERROR = "border-destructive focus:border-destructive focus:ring-destructive";

/** Connects a control to its hint or error for screen readers. */
function describe({ id, hint, error }: FieldProps) {
  return {
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  };
}

export function TextField({ id, label, hint, error, trailing, className, ...props }: TextFieldProps) {
  const field = { id, label, hint, error };

  return (
    <FieldFrame {...field}>
      <div className="relative">
        <input
          id={id}
          {...describe(field)}
          className={cn(CONTROL, "h-11 sm:h-10", error && CONTROL_ERROR, trailing && "pr-11", className)}
          {...props}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>
    </FieldFrame>
  );
}

export function TextAreaField({ id, label, hint, error, action, className, ...props }: TextAreaFieldProps) {
  const field = { id, label, hint, error };

  return (
    <FieldFrame {...field} action={action}>
      <textarea
        id={id}
        rows={3}
        {...describe(field)}
        className={cn(CONTROL, "block resize-y py-2.5", error && CONTROL_ERROR, className)}
        {...props}
      />
    </FieldFrame>
  );
}

interface FieldFrameProps extends FieldProps {
  action?: ReactNode;
  children: ReactNode;
}

function FieldFrame({ id, label, hint, error, action, children }: FieldFrameProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-end justify-between gap-4">
        <label htmlFor={id} className="block text-small font-medium text-foreground">
          {label}
        </label>
        {action}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="flex items-start gap-1.5 text-small text-destructive">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-small text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
