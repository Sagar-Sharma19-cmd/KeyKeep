import { cn } from "@/lib/utils/cn";

/**
 * The logo at architectural scale, for ink stages. Position it with `className`
 * so that the stage crops it, and show the diamond only where nothing covers it.
 * It is decorative.
 */
export function HeldK({ className, hasDiamond = false }: { className?: string; hasDiamond?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("pointer-events-none absolute -z-10", className)}>
      <defs>
        <linearGradient id="held-k-arm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="hsl(247 85% 66%)" />
          <stop offset="1" stopColor="hsl(247 70% 38%)" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id="held-k-stem" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="hsl(247 60% 45%)" stopOpacity="0.55" />
          <stop offset="1" stopColor="hsl(247 60% 40%)" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      <path fill="url(#held-k-stem)" d="M2 3h7v26H2z" />
      <path fill="url(#held-k-arm)" d="M23.5 3H32L19 16l-4.25 4.25L10.5 16z" />
      <path fill="url(#held-k-arm)" opacity="0.55" d="m10.5 16 4.25 4.25L19 16l13 13h-8.5z" />
      {hasDiamond && (
        <>
          <path fill="hsl(247 100% 86%)" d="m27 11.2 4.8 4.8H22.2z" />
          <path fill="hsl(247 95% 72%)" d="M22.2 16h9.6L27 20.8z" />
        </>
      )}
    </svg>
  );
}
