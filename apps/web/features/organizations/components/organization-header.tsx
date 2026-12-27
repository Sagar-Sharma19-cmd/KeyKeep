import type { ReactNode } from "react";
import { Monogram } from "@/components/brand/diamond";
import { RoleBadge } from "@/features/organizations/components/role-badge";
import type { Organization } from "@/features/organizations/types";

/** The page heading for one organization. A long name is cut here, so show it in full elsewhere. */
export function OrganizationHeader({ organization, actions }: { organization: Organization; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
      <div className="flex min-w-0 items-center gap-4">
        <Monogram name={organization.name} className="h-12 w-12 text-page" />
        <div className="min-w-0">
          <h1
            title={organization.name}
            className="line-clamp-2 font-display text-page font-semibold [overflow-wrap:anywhere] sm:line-clamp-1"
          >
            {organization.name}
          </h1>
          <div className="mt-0.5 flex min-w-0 items-center gap-2.5">
            <RoleBadge role={organization.role} />
            <span title={organization.slug} className="truncate font-mono text-meta text-muted-foreground">
              {organization.slug}
            </span>
          </div>
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
