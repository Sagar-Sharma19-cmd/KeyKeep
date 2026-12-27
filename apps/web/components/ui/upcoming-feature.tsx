import type { ReactNode } from "react";
import { Diamond } from "@/components/brand/diamond";
import { HeldK } from "@/components/brand/held-k";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";

interface UpcomingFeatureProps {
  title: string;
  heading: string;
  description: string;
  plans: { title: string; description: string }[];
  /** A picture of the planned interface. It is always captioned as an example. */
  preview?: ReactNode;
}

/** A page for a feature that is not built yet. It must not suggest that anything works. */
export function UpcomingFeature({ title, heading, description, plans, preview }: UpcomingFeatureProps) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} badge={<Badge>In development</Badge>} />

      <section aria-labelledby="upcoming-heading" className="dark stage rounded-lg border border-border px-5 pb-6 pt-8 sm:px-9 sm:pt-10">
        <HeldK className="-right-12 -top-16 h-[34rem] opacity-80 max-xl:-right-72 max-md:hidden" />
        <h2 id="upcoming-heading" className="max-w-xl text-balance font-display text-title font-semibold">
          {heading}
        </h2>
        <p className="mt-2 max-w-xl text-body text-muted-foreground">{description}</p>
        {preview && (
          <figure className="mt-8 max-w-4xl">
            {preview}
            <figcaption className="mt-4 text-small text-muted-foreground">
              Design preview with example data. This isn&apos;t connected to your organization.
            </figcaption>
          </figure>
        )}
      </section>

      <section aria-labelledby="plans-heading">
        <h2 id="plans-heading" className="font-display text-heading font-semibold">
          What we&apos;re planning
        </h2>
        <ul className="mt-3 border-t border-foreground">
          {plans.map((plan) => (
            <li
              key={plan.title}
              className="grid gap-x-8 gap-y-1 border-b border-border py-4 sm:grid-cols-[16rem_minmax(0,1fr)]"
            >
              <h3 className="flex items-center gap-2.5 text-body font-medium">
                <Diamond isFilled={false} className="text-primary" /> {plan.title}
              </h3>
              <p className="max-w-prose pl-[22px] text-body text-muted-foreground sm:pl-0">{plan.description}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
