"use client";

import { useSyncExternalStore } from "react";
import { ChevronsUpDown, LogOut } from "lucide-react";
import { endSession, getStoredUser, subscribeToUser, type SessionUser } from "@/lib/auth/session";
import { clearOrganizationPreference } from "@/features/organizations/organization-preference";
import { MENU_ITEM, MENU_PANEL } from "@/components/ui/menu";
import { usePopover } from "@/lib/hooks/use-popover";
import { cn } from "@/lib/utils/cn";

function parseUser(value: string | null): Partial<SessionUser> | null {
  try {
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

/** `isCompact` shows only the initial, for the collapsed sidebar. */
export function UserMenu({ isCompact = false }: { isCompact?: boolean }) {
  const user = parseUser(useSyncExternalStore(subscribeToUser, getStoredUser, () => null));
  const { isOpen, toggle, containerRef, triggerRef, panelId } = usePopover();

  // Google sign-in stores no profile, so the name can be missing.
  const name = user?.name ?? "Signed in";

  const signOut = () => {
    clearOrganizationPreference();
    endSession(); // AuthGuard then redirects to the login page
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={`Account: ${name}`}
        onClick={toggle}
        title={isCompact ? name : undefined}
        className={cn(
          "focus-ring flex items-center gap-3 rounded-md text-left transition-colors hover:bg-sidebar-accent aria-expanded:bg-sidebar-accent",
          isCompact ? "h-10 w-10 justify-center" : "w-full p-2"
        )}
      >
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent text-small font-semibold uppercase text-accent-foreground"
        >
          {name.trim().charAt(0)}
        </span>
        {!isCompact && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-small font-medium text-sidebar-accent-foreground">{name}</span>
              {user?.email && <span className="block truncate text-meta">{user.email}</span>}
            </span>
            <ChevronsUpDown className="h-4 w-4 shrink-0" aria-hidden="true" />
          </>
        )}
      </button>

      <div
        id={panelId}
        hidden={!isOpen}
        className={cn(MENU_PANEL, "bottom-full left-0 mb-2 p-1", isCompact ? "w-64" : "w-full")}
      >
        {user?.email && (
          <p className="border-b border-border px-2.5 py-2 text-small text-muted-foreground [overflow-wrap:anywhere]">
            Signed in as <span className="text-foreground">{user.email}</span>
          </p>
        )}
        <button
          type="button"
          onClick={signOut}
          className={cn(MENU_ITEM, "mt-1")}
        >
          <LogOut className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </div>
  );
}
