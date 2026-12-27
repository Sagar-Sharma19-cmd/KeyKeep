"use client";

import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { Monogram } from "@/components/brand/diamond";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { MENU_ITEM } from "@/components/ui/menu";
import { useActiveOrganization } from "@/features/organizations/hooks/use-active-organization";
import { ROLE_LABELS } from "@/features/organizations/types";
import { showToast } from "@/lib/toast";
import { cn } from "@/lib/utils/cn";

const LIMIT = 4;

/** The user's other organizations, one click away. */
export function OrganizationQuickList({ onCreate }: { onCreate: () => void }) {
  const { organizations, activeOrganization, selectOrganization } = useActiveOrganization();
  const others = organizations.filter(({ id }) => id !== activeOrganization?.id);

  return (
    <Card aria-labelledby="other-organizations-heading">
      <CardHeader id="other-organizations-heading" title="Other organizations">
        <Button variant="ghost" size="sm" aria-label="New organization" onClick={onCreate}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" /> New
        </Button>
      </CardHeader>
      {others.length === 0 ? (
        <p className="p-5 text-body text-muted-foreground">
          This is your only one. Create another to keep a client or a side project separate.
        </p>
      ) : (
        <ul className="p-2">
          {others.slice(0, LIMIT).map(({ id, name, role }) => (
            <li key={id}>
              <button
                type="button"
                title={name}
                aria-label={`Switch to ${name}, ${ROLE_LABELS[role]}`}
                onClick={() => {
                  selectOrganization(id);
                  showToast(`Switched to ${name}`);
                }}
                className={cn(MENU_ITEM, "h-12 px-3 text-body hover:bg-muted")}
              >
                <Monogram name={name} className="bg-secondary text-secondary-foreground" />
                <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
                <span className="shrink-0 text-small text-muted-foreground">{ROLE_LABELS[role]}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {others.length > LIMIT && (
        <Link
          href="/organizations"
          className="focus-ring flex h-11 items-center justify-between rounded-b-lg border-t border-border px-5 text-small font-medium text-primary transition-colors hover:bg-muted focus-visible:-outline-offset-2"
        >
          All {organizations.length} organizations <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </Card>
  );
}
