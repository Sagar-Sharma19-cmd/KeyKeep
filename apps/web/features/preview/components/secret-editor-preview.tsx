import { Eye, FolderGit2, History, Search } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { EXAMPLE_ENVIRONMENTS, EXAMPLE_PROJECTS, secretsIn } from "@/features/preview/example-data";
import { cn } from "@/lib/utils/cn";

const PROJECT = "storefront-api";

/** A picture of the planned secret editor. Nothing in it is interactive. */
export function SecretEditorPreview({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="Design preview of the planned secret editor, showing example projects, three environments and a list of secrets with hidden values."
      className={cn("overflow-hidden rounded-lg border border-border bg-card shadow-overlay", className)}
    >
      <div aria-hidden="true" className="grid sm:grid-cols-[11.5rem_minmax(0,1fr)]">
        <div className="hidden border-r border-border bg-sidebar p-3 sm:block">
          <div className="flex items-center gap-2 px-2 py-1.5 text-small font-medium">
            <LogoMark className="h-4 w-4" /> Acme
          </div>
          <p className="mt-4 px-2 text-meta text-muted-foreground">Projects</p>
          <div className="mt-1.5 space-y-0.5">
            {EXAMPLE_PROJECTS.map(({ name }) => (
              <div
                key={name}
                className={cn(
                  "flex items-center gap-2 truncate rounded-md px-2 py-1.5 font-mono text-meta",
                  name === PROJECT ? "bg-accent text-accent-foreground" : "text-muted-foreground"
                )}
              >
                <FolderGit2 className="h-3.5 w-3.5 shrink-0" />
                {name}
              </div>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <span className="truncate font-mono text-small font-medium">{PROJECT}</span>
            <span className="hidden h-7 w-40 items-center gap-2 rounded-md border border-border px-2 text-meta text-muted-foreground md:flex">
              <Search className="h-3 w-3" /> Find a secret
            </span>
          </div>
          <div className="flex gap-5 border-b border-border px-4 text-small text-muted-foreground">
            {EXAMPLE_ENVIRONMENTS.map((name) => (
              <span
                key={name}
                className={cn(
                  "-mb-px border-b-2 border-transparent py-2.5",
                  name === "Production" && "border-primary text-foreground"
                )}
              >
                {name}
              </span>
            ))}
          </div>
          <div className="divide-y divide-border">
            {secretsIn(PROJECT, "Production").map(({ name, mask, version }) => (
              <div
                key={name}
                className={cn(
                  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3 md:grid-cols-[minmax(0,1fr)_11rem_5rem]",
                  name === "STRIPE_SECRET_KEY" && "bg-muted"
                )}
              >
                <span className="truncate font-mono text-meta font-medium sm:text-small">{name}</span>
                <span
                  className={cn(
                    "mask-diamonds max-w-[110px] sm:max-w-none",
                    name === "STRIPE_SECRET_KEY" ? "text-primary" : "text-muted-foreground"
                  )}
                  style={{ width: mask * 10 }}
                />
                <span className="hidden items-center justify-end gap-2.5 font-mono text-meta text-muted-foreground md:flex">
                  v{version} <History className="h-3.5 w-3.5" /> <Eye className="h-3.5 w-3.5" />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
