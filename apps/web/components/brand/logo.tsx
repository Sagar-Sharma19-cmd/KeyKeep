import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils/cn";

/** The K, whose arms close around the diamond. app/icon.svg repeats both paths. */
const K_PATH = "M2 3h7v26H2zM23.5 3H32L19 16l13 13h-8.5l-13-13z";
const DIAMOND_PATH = "m27 11.2 4.8 4.8-4.8 4.8-4.8-4.8z";

/**
 * The K takes the current text color and the diamond takes the primary color.
 * With `isMonochrome`, both take the text color.
 */
export function LogoMark({ className, isMonochrome = false }: { className?: string; isMonochrome?: boolean }) {
  return (
    <svg viewBox="1 0 32 32" className={cn("h-6 w-6", className)} fill="currentColor" aria-hidden="true">
      <path d={K_PATH} />
      <path d={DIAMOND_PATH} className={isMonochrome ? undefined : "fill-primary"} />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-foreground", className)}>
      <LogoMark className="h-[22px] w-[22px]" />
      <span className="font-display text-[1.375rem] font-semibold leading-none tracking-[-0.035em]">
        {siteConfig.name}
      </span>
    </span>
  );
}
