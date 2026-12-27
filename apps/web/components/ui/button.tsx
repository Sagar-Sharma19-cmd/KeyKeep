import type { ComponentProps } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const VARIANTS = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-hover",
  secondary: "border border-border bg-card text-foreground shadow-raised hover:border-input hover:bg-muted",
  ghost: "text-muted-foreground hover:bg-muted hover:text-foreground",
};

const SIZES = {
  sm: "h-10 px-3 text-small sm:h-8",
  md: "h-10 px-4 text-body",
  lg: "h-11 px-5 text-body",
  icon: "h-10 w-10",
};

interface ButtonStyle {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  className?: string;
}

/** Button styling for elements that are not buttons, such as links. */
export function buttonStyles({ variant = "primary", size = "md", className }: ButtonStyle = {}) {
  return cn(
    "focus-ring inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60",
    VARIANTS[variant],
    SIZES[size],
    className
  );
}

interface ButtonProps extends ComponentProps<"button">, ButtonStyle {
  isLoading?: boolean;
}

export function Button({
  variant,
  size,
  className,
  isLoading = false,
  disabled,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={buttonStyles({ variant, size, className })}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
