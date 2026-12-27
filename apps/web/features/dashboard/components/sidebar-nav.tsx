"use client";

import { useId } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Diamond } from "@/components/brand/diamond";
import { Tooltip } from "@/components/ui/tooltip";
import { isWithin, NAVIGATION_GROUPS } from "@/features/dashboard/navigation";
import { cn } from "@/lib/utils/cn";

interface SidebarNavProps {
  isCollapsed: boolean;
  onNavigate?: () => void;
}

export function SidebarNav({ isCollapsed, onNavigate }: SidebarNavProps) {
  const pathname = usePathname();
  const id = useId();

  return (
    <nav aria-label="Main" className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-4">
      {NAVIGATION_GROUPS.map((group, index) => (
        <div
          key={group.label}
          className={cn(index > 0 && (isCollapsed ? "mt-3 border-t border-sidebar-border pt-3" : "mt-6"))}
        >
          <h2
            id={`${id}-${index}`}
            className={isCollapsed ? "sr-only" : "mb-1.5 px-2.5 text-meta font-medium text-sidebar-foreground"}
          >
            {group.label}
          </h2>
          <ul aria-labelledby={`${id}-${index}`} className="space-y-0.5">
            {group.items.map(({ href, label, icon: Icon, isAvailable }) => {
              const isCurrent = isWithin(pathname, href);
              const link = (
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={isCurrent ? "page" : undefined}
                  className={cn(
                    "focus-ring flex h-10 min-w-0 items-center gap-3 rounded-md border border-transparent px-2.5 text-body font-medium transition-colors focus-visible:-outline-offset-2 lg:h-9",
                    isCollapsed && "lg:h-10 lg:justify-center lg:px-0",
                    isCurrent
                      ? "border-sidebar-border bg-sidebar-accent text-sidebar-accent-foreground shadow-raised"
                      : "hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
                  )}
                >
                  <Icon className={cn("h-4 w-4 shrink-0", isCurrent && "text-primary")} aria-hidden="true" />
                  <span className={isCollapsed ? "sr-only" : "min-w-0 flex-1 truncate"}>{label}</span>
                  {!isAvailable && (
                    <span
                      className={
                        isCollapsed ? "sr-only" : "flex shrink-0 items-center gap-1.5 text-meta font-normal"
                      }
                    >
                      <Diamond isFilled={false} className="h-2 w-2" /> Soon
                    </span>
                  )}
                </Link>
              );
              return (
                <li key={href}>
                  {isCollapsed ? <Tooltip label={isAvailable ? label : `${label} (soon)`}>{link}</Tooltip> : link}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
