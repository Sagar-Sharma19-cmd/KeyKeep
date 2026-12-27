"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { isWithin, NAVIGATION } from "@/features/dashboard/navigation";
import { useActiveOrganization } from "@/features/organizations";
import { useProject } from "@/features/projects";
import { useSecret } from "@/features/secrets";
import { cn } from "@/lib/utils/cn";

interface Crumb {
  label: string;
  href?: string;
  /** Left out on phones, where only the most useful crumb fits. */
  isOptional?: boolean;
}

function useCrumbs(): Crumb[] {
  const pathname = usePathname();
  const { organizations, activeOrganization } = useActiveOrganization();
  // /projects/{id}/environments/{id}/secrets/{id}
  const [, area, projectId = null, , environmentId, , secretId = null] = pathname.split("/");
  const isProject = area === "projects" && projectId !== null;
  const { data: project } = useProject(isProject ? projectId : null);
  const { data: secret } = useSecret(
    { projectId: projectId ?? "", environmentId: environmentId ?? "" },
    isProject ? secretId : null
  );
  const section = NAVIGATION.find(({ href }) => isWithin(pathname, href));

  if (!section) {
    return [];
  }

  if (section.href === "/organizations") {
    if (pathname === section.href) {
      return [{ label: section.label }];
    }
    const id = pathname.split("/")[2];
    const organization = organizations.find((candidate) => candidate.id === id);
    return [{ label: section.label, href: section.href }, { label: organization?.name ?? "Organization", isOptional: true }];
  }

  if (isProject) {
    const projectHref = `${section.href}/${projectId}`;
    const environment = project?.environments.find(({ id }) => id === environmentId);
    const trail: Crumb[] = [
      { label: section.label, href: section.href },
      { label: project?.name ?? "Project", href: projectHref },
    ];
    if (environmentId) {
      trail.push({ label: environment?.name ?? "Environment", href: `${projectHref}/environments/${environmentId}` });
    }
    if (secretId) {
      trail.push({ label: secret?.name ?? "Secret" });
    }
    // The last one is the current page. Phones only show the way back to its parent.
    return trail.map((crumb, index) => ({
      label: crumb.label,
      href: index === trail.length - 1 ? undefined : crumb.href,
      isOptional: index !== trail.length - 2,
    }));
  }

  // Every other section belongs to the active organization.
  return [
    ...(activeOrganization
      ? [{ label: activeOrganization.name, href: `/organizations/${activeOrganization.id}`, isOptional: true }]
      : []),
    { label: section.label },
  ];
}

export function Breadcrumbs() {
  const crumbs = useCrumbs();

  return (
    <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
      <ol className="flex min-w-0 items-center gap-1.5 text-small">
        {crumbs.map(({ label, href, isOptional }, index) => (
          <Fragment key={href ?? label}>
            {index > 0 && (
              <li aria-hidden="true" className="shrink-0 text-muted-foreground max-sm:hidden">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
            )}
            <li className={cn("min-w-0", href ? "max-w-56" : "max-w-sm", isOptional && "max-sm:hidden")}>
              {href ? (
                <Link
                  href={href}
                  title={label}
                  className="focus-ring block truncate rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:-outline-offset-2"
                >
                  {label}
                </Link>
              ) : (
                <span aria-current="page" title={label} className="block truncate font-medium">
                  {label}
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
