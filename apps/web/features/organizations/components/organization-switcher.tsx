"use client";

import { useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { Building2, Check, ChevronsUpDown, Plus, RotateCw, Search } from "lucide-react";
import { Monogram } from "@/components/brand/diamond";
import { MENU_ITEM, MENU_PANEL } from "@/components/ui/menu";
import { Skeleton } from "@/components/ui/skeleton";
import { CreateOrganizationDialog } from "@/features/organizations/components/create-organization-dialog";
import { ROLE_LABELS, type Organization } from "@/features/organizations/types";
import { useActiveOrganization } from "@/features/organizations/hooks/use-active-organization";
import { usePopover } from "@/lib/hooks/use-popover";
import { showToast } from "@/lib/toast";
import { cn } from "@/lib/utils/cn";

const BOX =
  "focus-ring flex w-full items-center gap-3 rounded-md border border-sidebar-border bg-sidebar-accent p-2 text-left text-small text-sidebar-accent-foreground shadow-raised transition-colors";
const COMPACT_BOX =
  "focus-ring flex h-10 w-10 items-center justify-center rounded-md transition-colors hover:bg-sidebar-accent aria-expanded:bg-sidebar-accent";
/** Short lists are quicker to scan than to filter. */
const FILTER_THRESHOLD = 5;

interface OrganizationSwitcherProps {
  /** Shows only the organization's tile, for the collapsed sidebar. */
  isCompact?: boolean;
  /** Runs after a choice is made, so that a drawer around the switcher can close. */
  onNavigate?: () => void;
}

export function OrganizationSwitcher({ isCompact = false, onNavigate }: OrganizationSwitcherProps) {
  const { organizations, activeOrganization, selectOrganization, isPending, isError, refetch } =
    useActiveOrganization();
  const { isOpen, toggle, close, closeAndRefocus, containerRef, triggerRef, panelId } = usePopover();
  const [isCreating, setIsCreating] = useState(false);

  if (isPending) {
    return (
      <div role="status">
        <span className="sr-only">Loading organizations</span>
        <Skeleton className={isCompact ? "h-10" : "h-[50px]"} />
      </div>
    );
  }

  if (isError) {
    return (
      <button type="button" onClick={() => refetch()} className={isCompact ? COMPACT_BOX : BOX}>
        {isCompact && <RotateCw className="h-4 w-4" aria-hidden="true" />}
        <span className={isCompact ? "sr-only" : undefined}>
          Organizations unavailable. <span className="font-medium underline">Try again</span>
        </span>
      </button>
    );
  }

  const select = (organization: Organization) => {
    closeAndRefocus();
    if (organization.id !== activeOrganization?.id) {
      selectOrganization(organization.id);
      showToast(`Switched to ${organization.name}`);
    }
    onNavigate?.();
  };

  return (
    <div ref={containerRef} className="relative">
      {activeOrganization ? (
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          aria-label={`Switch organization. Current: ${activeOrganization.name}, ${ROLE_LABELS[activeOrganization.role]}`}
          title={activeOrganization.name}
          onClick={toggle}
          className={isCompact ? COMPACT_BOX : cn(BOX, "hover:border-input aria-expanded:border-input")}
        >
          <Monogram name={activeOrganization.name} />
          {!isCompact && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{activeOrganization.name}</span>
                <span className="block text-meta text-sidebar-foreground">
                  {ROLE_LABELS[activeOrganization.role]}
                </span>
              </span>
              <ChevronsUpDown className="h-4 w-4 shrink-0 text-sidebar-foreground" aria-hidden="true" />
            </>
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setIsCreating(true)}
          className={isCompact ? COMPACT_BOX : cn(BOX, "min-h-11 border-dashed border-input px-3 hover:border-primary")}
        >
          <Plus className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className={isCompact ? "sr-only" : undefined}>Create an organization</span>
        </button>
      )}

      {activeOrganization && (
        <div
          id={panelId}
          hidden={!isOpen}
          className={cn(MENU_PANEL, "left-0 top-full mt-2 w-full lg:w-80")}
        >
          {isOpen && (
            <OrganizationOptions
              organizations={organizations}
              activeId={activeOrganization.id}
              onSelect={select}
            />
          )}
          <div className="border-t border-border p-1">
            <button
              type="button"
              onClick={() => {
                // Focus goes to the trigger first, so the dialog can return it there.
                closeAndRefocus();
                setIsCreating(true);
              }}
              className={MENU_ITEM}
            >
              <Plus className="h-4 w-4 text-muted-foreground" aria-hidden="true" /> New organization
            </button>
            <Link
              href="/organizations"
              onClick={() => {
                close();
                onNavigate?.();
              }}
              className={MENU_ITEM}
            >
              <Building2 className="h-4 w-4 text-muted-foreground" aria-hidden="true" /> All organizations
            </Link>
          </div>
        </div>
      )}

      <CreateOrganizationDialog
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
        onCreated={onNavigate}
      />
    </div>
  );
}

interface OrganizationOptionsProps {
  organizations: Organization[];
  activeId: string;
  onSelect: (organization: Organization) => void;
}

/** Mounted only while the switcher is open, so the filter starts empty each time. */
function OrganizationOptions({ organizations, activeId, onSelect }: OrganizationOptionsProps) {
  const [filter, setFilter] = useState("");
  const term = filter.trim().toLowerCase();
  const matches = organizations.filter(
    ({ name, slug }) => name.toLowerCase().includes(term) || slug.toLowerCase().includes(term)
  );

  // Up and Down move between the filter and the organizations.
  const moveFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) {
      return;
    }
    event.preventDefault();
    const stops = [...event.currentTarget.querySelectorAll<HTMLElement>("input, li button")];
    const next = stops.indexOf(document.activeElement as HTMLElement) + step;
    stops[Math.min(Math.max(next, 0), stops.length - 1)]?.focus();
  };

  return (
    <div onKeyDown={moveFocus}>
      {organizations.length >= FILTER_THRESHOLD && (
        <div className="relative border-b border-border">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Find an organization"
            placeholder="Find an organization"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="focus-ring h-11 w-full rounded-t-lg bg-transparent pl-10 pr-3 text-base placeholder:text-muted-foreground focus-visible:-outline-offset-2 sm:text-small"
          />
        </div>
      )}
      <ul aria-label="Your organizations" className="max-h-80 space-y-0.5 overflow-y-auto overflow-x-hidden overscroll-contain p-1">
        {matches.map((organization) => {
          const isActive = organization.id === activeId;
          return (
            <li key={organization.id}>
              <button
                type="button"
                aria-current={isActive || undefined}
                title={organization.name}
                onClick={() => onSelect(organization)}
                className={cn(MENU_ITEM, "py-2", isActive && "bg-accent text-accent-foreground hover:bg-accent")}
              >
                <Monogram
                  name={organization.name}
                  className={cn(!isActive && "bg-secondary text-secondary-foreground")}
                />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 font-medium [overflow-wrap:anywhere]">{organization.name}</span>
                  <span className={cn("block truncate text-meta", !isActive && "text-muted-foreground")}>
                    {ROLE_LABELS[organization.role]} · <span className="font-mono">{organization.slug}</span>
                  </span>
                </span>
                {isActive && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
              </button>
            </li>
          );
        })}
      </ul>
      <p role="status" className={matches.length > 0 ? "sr-only" : "px-3.5 pb-3 text-small text-muted-foreground"}>
        {matches.length === 0 && "No organizations match."}
      </p>
    </div>
  );
}
