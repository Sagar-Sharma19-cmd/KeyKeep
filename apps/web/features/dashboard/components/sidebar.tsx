import Link from "next/link";
import { X } from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { UserMenu } from "@/features/auth/components/user-menu";
import { SidebarNav } from "@/features/dashboard/components/sidebar-nav";
import { OrganizationSwitcher } from "@/features/organizations";
import { cn } from "@/lib/utils/cn";

interface SidebarProps {
  /** Shows icons only. Used by the desktop column, never by the drawer. */
  isCollapsed?: boolean;
  /** Set by the drawer, which closes after a choice. */
  onNavigate?: () => void;
}

/**
 * Sidebar contents, shared by the desktop column and the mobile drawer. Only the navigation
 * scrolls, and only vertically, so the menus above and below it are never clipped.
 */
export function Sidebar({ isCollapsed = false, onNavigate }: SidebarProps) {
  return (
    <div className="flex h-full min-w-0 flex-col">
      <div className={cn("flex h-16 shrink-0 items-center justify-between", isCollapsed ? "px-3" : "pl-5 pr-3")}>
        <Link
          href="/dashboard"
          onClick={onNavigate}
          aria-label={`${siteConfig.name} dashboard`}
          className={cn("focus-ring rounded-sm", isCollapsed && "flex h-10 w-10 items-center justify-center text-foreground")}
        >
          {isCollapsed ? <LogoMark /> : <Logo />}
        </Link>
        {onNavigate && (
          <Button variant="ghost" size="icon" aria-label="Close menu" onClick={onNavigate}>
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>
      <div className="shrink-0 px-3">
        <OrganizationSwitcher isCompact={isCollapsed} onNavigate={onNavigate} />
      </div>
      <SidebarNav isCollapsed={isCollapsed} onNavigate={onNavigate} />
      <div className="shrink-0 border-t border-sidebar-border p-3">
        <UserMenu isCompact={isCollapsed} />
      </div>
    </div>
  );
}
