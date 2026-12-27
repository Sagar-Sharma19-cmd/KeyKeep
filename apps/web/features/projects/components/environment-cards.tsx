import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Project } from "@/features/projects/types";

/** The project's environments in order. Each card leads to that environment's secrets. */
export function EnvironmentCards({ project }: { project: Project }) {
  return (
    <section aria-labelledby="environments-heading">
      <h2 id="environments-heading" className="font-display text-heading font-semibold">
        Environments
      </h2>
      <p className="mt-1 max-w-prose text-body text-muted-foreground">
        Each environment keeps its own secrets, apart from the others.
      </p>
      <ol className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        {project.environments.map((environment) => (
          <li
            key={environment.id}
            className="dark stage group relative rounded-lg border border-border p-5 transition-colors focus-within:border-primary hover:border-primary"
          >
            <EnvironmentPlane />
            <h3 className="mt-5 font-display text-heading font-semibold">
              <Link
                href={`/projects/${project.id}/environments/${environment.id}`}
                className="outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
              >
                {environment.name}
              </Link>
            </h3>
            <p className="font-mono text-meta text-muted-foreground">{environment.slug}</p>
            <p
              aria-hidden="true"
              className="mt-4 flex items-center justify-between border-t border-border pt-4 text-small text-muted-foreground transition-colors group-hover:text-foreground"
            >
              Open secrets <ArrowRight className="h-4 w-4" />
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** One plane of the environment stack shown on the dashboard. */
function EnvironmentPlane() {
  return (
    <svg viewBox="0 0 136 64" aria-hidden="true" className="h-14 w-auto">
      <path
        d="M2 28v6l66 28 66-28v-6z"
        fill="hsl(238 45% 10%)"
        stroke="hsl(246 60% 55%)"
        strokeOpacity="0.5"
      />
      <path d="M68 1l66 27-66 27L2 28z" fill="hsl(246 52% 31%)" stroke="hsl(247 90% 74%)" />
    </svg>
  );
}
