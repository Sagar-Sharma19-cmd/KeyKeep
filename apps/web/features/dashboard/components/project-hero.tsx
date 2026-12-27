import type { ReactNode } from "react";
import { Diamond } from "@/components/brand/diamond";
import { EnvironmentStack } from "@/features/preview";
import { cn } from "@/lib/utils/cn";

type StepState = "done" | "current" | "upcoming";

const STATES: Record<StepState, { label: string; className: string }> = {
  done: { label: "Done", className: "text-success" },
  current: { label: "Do this next", className: "text-primary" },
  upcoming: { label: "Next", className: "text-muted-foreground" },
};

interface ProjectHeroProps {
  title: string;
  description: string;
  hasOrganization: boolean;
  /** The next action: a link or a form. */
  children: ReactNode;
}

/** The dashboard's ink stage: what a project will be, and how far setup has come. */
export function ProjectHero({ title, description, hasOrganization, children }: ProjectHeroProps) {
  const steps: { name: string; state: StepState }[] = [
    { name: "Account", state: "done" },
    { name: "Organization", state: hasOrganization ? "done" : "current" },
    { name: "First project", state: hasOrganization ? "current" : "upcoming" },
    { name: "First secret", state: "upcoming" },
  ];

  return (
    <section aria-labelledby="hero-heading" className="dark stage rounded-lg border border-border">
      <div className="grid items-center gap-8 px-5 pb-8 pt-8 sm:px-8 md:grid-cols-2 lg:gap-12 lg:px-10 lg:py-9">
        <div>
          <h2 id="hero-heading" className="max-w-md text-balance font-display text-title font-semibold">
            {title}
          </h2>
          <p className="mt-3 max-w-md text-body text-muted-foreground">{description}</p>
          <div className="mt-6 max-w-md">{children}</div>
        </div>
        <EnvironmentStack className="mx-auto max-w-[25rem]" />
      </div>

      <ol
        aria-label="Setup"
        className="grid grid-cols-2 gap-x-4 gap-y-5 border-t border-border bg-background/40 px-5 py-5 sm:px-8 md:grid-cols-4 lg:px-10"
      >
        {steps.map(({ name, state }) => (
          <li key={name} aria-current={state === "current" ? "step" : undefined} className="flex gap-3">
            <Diamond isFilled={state === "done"} className={cn("mt-1 h-3.5 w-3.5", STATES[state].className)} />
            <div>
              <p className="text-body font-medium">{name}</p>
              <p className={cn("text-small", STATES[state].className)}>{STATES[state].label}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
