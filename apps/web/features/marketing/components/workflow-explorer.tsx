"use client";

import { useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { MaskedValue, Monogram } from "@/components/brand/diamond";
import {
  EXAMPLE_ENVIRONMENTS,
  EXAMPLE_PROJECTS,
  secretsIn,
  type ExampleEnvironment,
} from "@/features/preview/example-data";
import { cn } from "@/lib/utils/cn";

/** Lets visitors walk from an organization down to its secrets, using example data. */
export function WorkflowExplorer() {
  const [project, setProject] = useState(EXAMPLE_PROJECTS[0].name);
  const [environment, setEnvironment] = useState<ExampleEnvironment>("Production");
  const secrets = secretsIn(project, environment);

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="grid divide-y divide-border md:grid-cols-2 md:divide-y-0 lg:grid-cols-[13rem_15rem_13rem_minmax(0,1fr)] lg:divide-x">
        <Column title="Organization" note="Your team">
          <div className="flex items-center gap-3 rounded-md bg-accent p-2 text-accent-foreground">
            <Monogram name="Acme" />
            <span className="text-body font-medium">Acme</span>
          </div>
        </Column>

        <Column title="Project" note="One application">
          {EXAMPLE_PROJECTS.map(({ name }) => (
            <Choice key={name} isSelected={name === project} onSelect={() => setProject(name)}>
              <span className="font-mono text-small">{name}</span>
            </Choice>
          ))}
        </Column>

        <Column title="Environment" note="One stage of it">
          {EXAMPLE_ENVIRONMENTS.map((name) => (
            <Choice key={name} isSelected={name === environment} onSelect={() => setEnvironment(name)}>
              {name}
            </Choice>
          ))}
        </Column>

        <Column title="Secrets" note={`${secrets.length} in ${environment.toLowerCase()}`} isLive>
          <ul className="min-h-[15.5rem] divide-y divide-border">
            {secrets.map(({ name, mask }) => (
              <li key={name} className="flex h-[2.6rem] items-center justify-between gap-4 px-2">
                <span className="truncate font-mono text-small">{name}</span>
                <MaskedValue count={mask} className="shrink-0 text-primary max-sm:max-w-20" />
              </li>
            ))}
          </ul>
        </Column>
      </div>
      <p className="border-t border-border bg-muted px-5 py-3 text-small text-muted-foreground">
        Example data. All four levels are available today.
      </p>
    </div>
  );
}

interface ColumnProps {
  title: string;
  note: string;
  isLive?: boolean;
  children: ReactNode;
}

function Column({ title, note, isLive, children }: ColumnProps) {
  return (
    <section aria-label={title} className="p-3">
      <div className="px-2 pb-3 pt-1">
        <h3 className="font-display text-heading font-semibold">{title}</h3>
        <p role={isLive ? "status" : undefined} className="text-small text-muted-foreground">
          {note}
        </p>
      </div>
      <div className="space-y-0.5">{children}</div>
    </section>
  );
}

function Choice({
  isSelected,
  onSelect,
  children,
}: {
  isSelected: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelect}
      className={cn(
        "focus-ring flex h-11 w-full items-center justify-between gap-2 rounded-md px-3 text-left text-body transition-colors focus-visible:-outline-offset-2",
        isSelected
          ? "bg-accent font-medium text-accent-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      {children}
      {isSelected && <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />}
    </button>
  );
}
