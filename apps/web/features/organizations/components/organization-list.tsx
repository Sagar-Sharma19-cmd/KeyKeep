"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Diamond, Monogram } from "@/components/brand/diamond";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useActiveOrganization } from "@/features/organizations/hooks/use-active-organization";
import { OrganizationsError } from "@/features/organizations/components/organizations-error";
import { RoleBadge } from "@/features/organizations/components/role-badge";
import type { Organization } from "@/features/organizations/types";
import { showToast } from "@/lib/toast";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format-date";

/** Short lists are quicker to scan than to filter. */
const FILTER_THRESHOLD = 5;

export function OrganizationList({ onCreate }: { onCreate: () => void }) {
  const { organizations, activeOrganization, selectOrganization, isPending, isError, refetch } =
    useActiveOrganization();
  const [filter, setFilter] = useState("");

  if (isPending) {
    return <OrganizationListSkeleton />;
  }

  if (isError) {
    return <OrganizationsError message="We couldn't load your organizations." onRetry={() => refetch()} />;
  }

  if (organizations.length === 0) {
    return (
      <EmptyState
        visual={<EmptyTiles />}
        title="No organizations yet"
        description="An organization is the space your team works in. Create one to get started; you'll be its owner."
      >
        <Button onClick={onCreate}>Create an organization</Button>
      </EmptyState>
    );
  }

  const term = filter.trim().toLowerCase();
  const matches = organizations.filter(
    ({ name, slug }) => name.toLowerCase().includes(term) || slug.toLowerCase().includes(term)
  );

  const select = (event: MouseEvent<HTMLButtonElement>, { id, name }: Organization) => {
    // The button is about to disappear, so keyboard focus moves to the same row's link.
    event.currentTarget.closest("tr")?.querySelector("a")?.focus({ preventScroll: true });
    selectOrganization(id);
    showToast(`Switched to ${name}`);
  };

  return (
    <Card aria-label="Your organizations" className="overflow-hidden">
      {organizations.length >= FILTER_THRESHOLD && (
        <div className="relative border-b border-border">
          <Search
            className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Find an organization"
            placeholder="Find by name or slug"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="focus-ring h-12 w-full rounded-t-lg bg-transparent pl-12 pr-5 text-base placeholder:text-muted-foreground focus-visible:-outline-offset-2 sm:text-body"
          />
        </div>
      )}

      {matches.length > 0 && (
        <table className="w-full table-fixed text-left text-body">
          <caption className="sr-only">Your organizations</caption>
          <thead className="border-b border-border bg-muted/60 text-meta text-muted-foreground">
            <tr>
              <th scope="col" className="h-9 px-4 font-medium sm:px-5">
                Organization
              </th>
              <th scope="col" className="hidden w-28 px-3 font-medium sm:table-cell">
                Role
              </th>
              <th scope="col" className="hidden w-36 px-3 font-medium md:table-cell">
                Created
              </th>
              <th scope="col" className="w-28 px-5">
                <span className="sr-only">Selection</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {matches.map((organization) => (
              <OrganizationRow
                key={organization.id}
                organization={organization}
                isCurrent={organization.id === activeOrganization?.id}
                onSelect={(event) => select(event, organization)}
              />
            ))}
          </tbody>
        </table>
      )}
      <p role="status" className={matches.length > 0 ? "sr-only" : "px-5 py-10 text-center text-body text-muted-foreground"}>
        {matches.length === 0 && `No organizations match "${filter.trim()}".`}
      </p>
    </Card>
  );
}

interface OrganizationRowProps {
  organization: Organization;
  isCurrent: boolean;
  onSelect: (event: MouseEvent<HTMLButtonElement>) => void;
}

/** The link covers the whole row. The switch button lies above it. */
function OrganizationRow({ organization, isCurrent, onSelect }: OrganizationRowProps) {
  const { id, name, slug, role, createdAt } = organization;

  return (
    <tr
      className={cn(
        "relative transition-colors focus-within:bg-muted/60 hover:bg-muted/60",
        isCurrent && "bg-accent/40 focus-within:bg-accent/60 hover:bg-accent/60"
      )}
    >
      <th scope="row" className="py-3.5 pl-4 font-normal sm:pl-5 sm:pr-3">
        <div className="flex items-center gap-3 sm:gap-4">
          <Monogram
            name={name}
            className={cn("h-10 w-10 text-heading", !isCurrent && "bg-secondary text-secondary-foreground")}
          />
          <div className="min-w-0">
            <Link
              href={`/organizations/${id}`}
              title={name}
              className="line-clamp-2 rounded-sm font-medium outline-none [overflow-wrap:anywhere] after:absolute after:inset-0 focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring sm:line-clamp-1"
            >
              {name}
            </Link>
            <span className="mt-0.5 block truncate font-mono text-meta text-muted-foreground max-sm:hidden">{slug}</span>
            <span className="mt-1.5 block sm:hidden">
              <RoleBadge role={role} />
            </span>
          </div>
        </div>
      </th>
      <td className="hidden px-3 sm:table-cell">
        <RoleBadge role={role} />
      </td>
      <td className="hidden px-3 text-small text-muted-foreground md:table-cell">{formatDate(createdAt)}</td>
      <td className="pr-4 text-right sm:pr-5">
        {isCurrent ? (
          <span className="inline-flex h-8 items-center gap-2 text-small font-medium text-accent-foreground">
            <Diamond className="h-2.5 w-2.5" /> Current
          </span>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            aria-label={`Switch to ${name}`}
            onClick={onSelect}
            className="relative z-[1]"
          >
            Switch
          </Button>
        )}
      </td>
    </tr>
  );
}

function OrganizationListSkeleton() {
  return (
    <Card role="status" className="divide-y divide-border">
      <span className="sr-only">Loading organizations</span>
      {["w-48", "w-64", "w-40"].map((width) => (
        <div key={width} className="flex items-center gap-4 px-5 py-3.5">
          <Skeleton className="cut-corner h-10 w-10 shrink-0 rounded-none" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className={cn("h-4 max-w-full", width)} />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="h-8 w-20 shrink-0" />
        </div>
      ))}
    </Card>
  );
}

/** Three organization tiles, with the middle one waiting to be filled. */
function EmptyTiles() {
  return (
    <div className="flex items-center gap-3">
      <span className="cut-corner h-12 w-12 bg-muted" />
      <span className="cut-corner flex h-20 w-20 items-center justify-center bg-accent text-primary">
        <Diamond isFilled={false} className="h-7 w-7" />
      </span>
      <span className="cut-corner h-12 w-12 bg-muted" />
    </div>
  );
}
