import { Diamond } from "@/components/brand/diamond";
import { cn } from "@/lib/utils/cn";

/** Update this when a feature ships. Only list what the backend really does as in place. */
const ITEMS = [
  {
    title: "Members only",
    description: "The server checks your membership and role on every request for this organization.",
    isInPlace: true,
  },
  {
    title: "Encrypted secrets",
    description: "Every version of a value is encrypted with its own key before it is stored.",
    isInPlace: true,
  },
  {
    title: "Audit log",
    description: "Every reveal and change of a secret is recorded. You can't view the log here yet.",
    isInPlace: true,
  },
];

export function ProtectionSummary() {
  return (
    <section aria-labelledby="protection-heading" className="pt-2">
      <h2 id="protection-heading" className="font-display text-heading font-semibold">
        How this workspace is protected
      </h2>
      <ul className="mt-4 grid gap-6 border-t border-border pt-5 md:grid-cols-3 lg:gap-10">
        {ITEMS.map(({ title, description, isInPlace }) => (
          <li key={title}>
            <h3 className="text-body font-medium">{title}</h3>
            <p className="mt-1 text-body text-muted-foreground">{description}</p>
            <p
              className={cn(
                "mt-2 flex items-center gap-2 text-small",
                isInPlace ? "text-success" : "text-muted-foreground"
              )}
            >
              <Diamond isFilled={isInPlace} className="h-2.5 w-2.5" />
              {isInPlace ? "In place" : "In development"}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
