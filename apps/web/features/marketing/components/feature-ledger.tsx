import { Diamond } from "@/components/brand/diamond";
import { cn } from "@/lib/utils/cn";

const FEATURES = [
  {
    name: "Organizations",
    description: "A separate workspace for each company, team or client. Create as many as you need and switch in one click.",
    isAvailable: true,
  },
  {
    name: "Verified accounts",
    description: "Register with an email address you confirm, or continue with Google.",
    isAvailable: true,
  },
  {
    name: "Member roles",
    description: "Everyone in an organization is an owner, admin, member or viewer. Invitations come next.",
    isAvailable: true,
  },
  {
    name: "Projects and environments",
    description: "One project per application, with development, staging and production kept apart.",
    isAvailable: true,
  },
  {
    name: "Secret versions",
    description: "Every change keeps the previous value, so a bad rotation can be rolled back.",
    isAvailable: true,
  },
  {
    name: "Audit log",
    description: "Who revealed or changed a secret, and when. It is recorded today, and viewing it comes next.",
    isAvailable: false,
  },
];

export function FeatureLedger() {
  return (
    <ul className="border-t border-foreground">
      {FEATURES.map(({ name, description, isAvailable }) => (
        <li
          key={name}
          className="grid gap-x-8 gap-y-2 border-b border-border py-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_8rem] md:items-baseline md:py-7"
        >
          <h3
            className={cn(
              "font-display text-2xl font-semibold tracking-[-0.025em] sm:text-[1.75rem]",
              !isAvailable && "text-muted-foreground"
            )}
          >
            {name}
          </h3>
          <p className="max-w-prose text-base text-muted-foreground">{description}</p>
          <p
            className={cn(
              "flex items-center gap-2 text-small font-medium md:justify-self-end",
              isAvailable ? "text-success" : "text-muted-foreground"
            )}
          >
            <Diamond isFilled={isAvailable} />
            {isAvailable ? "Available" : "Planned"}
          </p>
        </li>
      ))}
    </ul>
  );
}
