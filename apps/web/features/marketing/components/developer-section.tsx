import type { ReactNode } from "react";
import { Diamond } from "@/components/brand/diamond";
import { cn } from "@/lib/utils/cn";

export function DeveloperSection() {
  return (
    <section id="workflow" aria-labelledby="workflow-heading" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-20">
        <h2 id="workflow-heading" className="text-balance font-display text-headline font-semibold">
          Change it once. Read it from anywhere.
        </h2>
        <p className="max-w-lg self-end text-lead text-muted-foreground">
          People manage secrets in the dashboard today. Pipelines will read them through the API, and your
          terminal through a CLI, all with the same permissions.
        </p>
      </div>

      <div className="dark mt-12 grid overflow-hidden rounded-lg border border-border bg-background text-foreground lg:grid-cols-2">
        <Snippet title="API" status="Organizations available today" isAvailable>
          <Line prompt>curl https://your-host/api/v1/organizations \</Line>
          <Line>{'  -H "Authorization: Bearer $TOKEN"'}</Line>
          <Line isDim>{"[{"}</Line>
          <Line isDim>{'  "name": "Acme",'}</Line>
          <Line isDim>{'  "slug": "acme",'}</Line>
          <Line isDim>{'  "role": "OWNER"'}</Line>
          <Line isDim>{"}]"}</Line>
        </Snippet>
        <Snippet
          title="CLI"
          status="Planned"
          className="border-t border-border lg:border-l lg:border-t-0"
        >
          <Line isDim># The commands may change before release</Line>
          <Line prompt>keykeep login</Line>
          <Line prompt>keykeep use storefront-api --env staging</Line>
          <Line prompt>keykeep run -- npm start</Line>
          <Line isDim># Starts your app with its secrets,</Line>
          <Line isDim># without writing a .env file</Line>
        </Snippet>
      </div>
    </section>
  );
}

interface SnippetProps {
  title: string;
  status: string;
  isAvailable?: boolean;
  className?: string;
  children: ReactNode;
}

function Snippet({ title, status, isAvailable = false, className, children }: SnippetProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
        <h3 className="font-display text-heading font-semibold">{title}</h3>
        <p className={cn("flex items-center gap-2 text-small", isAvailable ? "text-success" : "text-muted-foreground")}>
          <Diamond isFilled={isAvailable} /> {status}
        </p>
      </div>
      <pre
        tabIndex={0}
        aria-label={`${title} example`}
        className="focus-ring overflow-x-auto p-5 font-mono text-small leading-7 focus-visible:-outline-offset-2 sm:p-6"
      >
        <code>{children}</code>
      </pre>
    </div>
  );
}

function Line({ prompt, isDim, children }: { prompt?: boolean; isDim?: boolean; children: ReactNode }) {
  return (
    <span className={cn("block", isDim && "text-muted-foreground")}>
      {prompt && <span className="select-none text-primary">$ </span>}
      {children}
    </span>
  );
}
