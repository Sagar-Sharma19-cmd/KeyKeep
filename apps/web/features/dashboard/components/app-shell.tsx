"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Menu, PanelLeft } from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Breadcrumbs } from "@/features/dashboard/components/breadcrumbs";
import { Sidebar } from "@/features/dashboard/components/sidebar";
import { sidebarPreference } from "@/features/dashboard/sidebar-preference";
import { cn } from "@/lib/utils/cn";

/** The sidebar and the frame are one surface. The page lies on it as a raised sheet. */
export function AppShell({ children }: { children: ReactNode }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = () => setIsMenuOpen(false);
  const isCollapsed =
    useSyncExternalStore(sidebarPreference.subscribe, sidebarPreference.get, () => null) === "true";

  // The desktop sidebar replaces the drawer at Tailwind's lg breakpoint.
  useEffect(() => {
    const desktop = matchMedia("(min-width: 1024px)");
    const onChange = () => setIsMenuOpen(false);
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  return (
    <div
      className={cn(
        "min-h-dvh lg:grid lg:bg-sidebar",
        isCollapsed ? "lg:grid-cols-[4rem_minmax(0,1fr)]" : "lg:grid-cols-[16rem_minmax(0,1fr)]"
      )}
    >
      <a
        href="#content"
        className="focus-ring sr-only z-50 rounded-md bg-primary px-4 py-2 text-body font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      {/* z-20 keeps the sidebar's menus above the page */}
      <aside className="sticky top-0 z-20 hidden h-dvh min-w-0 text-sidebar-foreground lg:block">
        <Sidebar isCollapsed={isCollapsed} />
      </aside>

      <Dialog isOpen={isMenuOpen} onClose={closeMenu} title="Menu" placement="left">
        <Sidebar onNavigate={closeMenu} />
      </Dialog>

      <div className="min-w-0 bg-background lg:mt-2 lg:rounded-tl-xl lg:border-l lg:border-t">
        <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b border-border bg-background px-4 sm:px-6 lg:rounded-tl-xl lg:px-4">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open menu"
            aria-haspopup="dialog"
            onClick={() => setIsMenuOpen(true)}
            className="-ml-2 lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => sidebarPreference.set(isCollapsed ? null : "true")}
            className="h-9 w-9 max-lg:hidden"
          >
            <PanelLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Breadcrumbs />
          <ThemeToggle />
        </header>
        <main
          id="content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[76rem] px-4 pb-12 pt-6 outline-none sm:px-6 sm:pt-8 lg:px-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
