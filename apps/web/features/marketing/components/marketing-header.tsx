"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button, buttonStyles } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { usePopover } from "@/lib/hooks/use-popover";

const SECTIONS = [
  { href: "#product", label: "Product" },
  { href: "#features", label: "Features" },
  { href: "#security", label: "Security" },
  { href: "#workflow", label: "Developers" },
];

export function MarketingHeader() {
  const { isOpen, toggle, close, containerRef, triggerRef, panelId } = usePopover();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <div
        ref={containerRef}
        className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8"
      >
        <Link href="/" aria-label={`${siteConfig.name} home`} className="focus-ring rounded-sm">
          <Logo />
        </Link>

        <nav aria-label="Sections" className="hidden lg:block">
          <ul className="flex gap-1">
            {SECTIONS.map(({ href, label }) => (
              <li key={href}>
                <a
                  href={href}
                  className="focus-ring flex h-10 items-center rounded-md px-3 text-body text-muted-foreground transition-colors hover:text-foreground"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          <Link
            href="/login"
            className={buttonStyles({ variant: "ghost", className: "hidden text-foreground sm:inline-flex" })}
          >
            Sign in
          </Link>
          <Link href="/register" className={buttonStyles()}>
            Get started
          </Link>
          <Button
            ref={triggerRef}
            variant="ghost"
            size="icon"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={toggle}
            className="-mr-2 lg:hidden"
          >
            {isOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </Button>
        </div>

        <div
          id={panelId}
          hidden={!isOpen}
          className="absolute inset-x-3 top-full mt-2 animate-pop-in rounded-lg border border-border bg-popover p-2 shadow-overlay lg:hidden"
        >
          <ul>
            {[...SECTIONS, { href: "/login", label: "Sign in" }].map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={close}
                  className="focus-ring flex h-11 items-center rounded-md px-3 text-body font-medium hover:bg-secondary focus-visible:-outline-offset-2"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-2 border-t border-border p-3 sm:hidden">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
