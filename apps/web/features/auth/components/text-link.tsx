import type { ComponentProps } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";

export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "focus-ring rounded-sm font-medium text-primary underline-offset-4 hover:underline",
        className
      )}
      {...props}
    />
  );
}
