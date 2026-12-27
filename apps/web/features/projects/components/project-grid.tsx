import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Diamond, Monogram } from "@/components/brand/diamond";
import { Skeleton } from "@/components/ui/skeleton";
import type { Project } from "@/features/projects/types";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format-date";

const GRID = "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3";

export function ProjectGrid({ projects }: { projects: Project[] }) {
  return (
    <ul className={GRID}>
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </ul>
  );
}

/** The link covers the whole card. */
function ProjectCard({ project }: { project: Project }) {
  const isArchived = project.status === "ARCHIVED";

  return (
    <li className="group relative flex min-w-0 flex-col rounded-lg border border-border bg-card transition-colors focus-within:border-input hover:border-input">
      <div className="flex-1 p-5">
        <div className="flex items-start gap-3.5">
          <Monogram
            name={project.name}
            className={cn("h-10 w-10 text-heading", isArchived && "bg-secondary text-secondary-foreground")}
          />
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-heading font-semibold">
              <Link
                href={`/projects/${project.id}`}
                title={project.name}
                className="line-clamp-1 outline-none [overflow-wrap:anywhere] after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
              >
                {project.name}
              </Link>
            </h3>
            <p className="truncate font-mono text-meta text-muted-foreground">{project.slug}</p>
          </div>
          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
            aria-hidden="true"
          />
        </div>
        <p className="mt-4 line-clamp-2 min-h-11 text-body text-muted-foreground [overflow-wrap:anywhere]">
          {project.description ?? "No description"}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border px-5 py-3 text-meta text-muted-foreground">
        <ul aria-label="Environments" className="flex flex-wrap gap-x-3 gap-y-1">
          {project.environments.map((environment) => (
            <li key={environment.id} className="flex items-center gap-1.5">
              <Diamond className={cn("h-2 w-2", !isArchived && "text-primary")} /> {environment.name}
            </li>
          ))}
        </ul>
        <p>Created {formatDate(project.createdAt)}</p>
      </div>
    </li>
  );
}

export function ProjectGridSkeleton() {
  return (
    <div role="status" className={GRID}>
      <span className="sr-only">Loading projects</span>
      {[0, 1, 2].map((index) => (
        <div key={index} className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center gap-3.5">
            <Skeleton className="cut-corner h-10 w-10 shrink-0 rounded-none" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-40 max-w-full" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="mt-5 h-4" />
          <Skeleton className="mt-9 h-3 w-3/4" />
        </div>
      ))}
    </div>
  );
}
