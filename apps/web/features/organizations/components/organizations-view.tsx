"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { CreateOrganizationDialog } from "@/features/organizations/components/create-organization-dialog";
import { useActiveOrganization } from "@/features/organizations/hooks/use-active-organization";
import { OrganizationList } from "@/features/organizations/components/organization-list";

export function OrganizationsView() {
  const [isCreating, setIsCreating] = useState(false);
  const { organizations } = useActiveOrganization();
  const openDialog = () => setIsCreating(true);

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        title="Organizations"
        description="You work in one organization at a time. Its projects and secrets stay separate from the others."
        actions={
          // The empty state has its own button.
          organizations.length > 0 && (
            <Button onClick={openDialog}>
              <Plus className="h-4 w-4" aria-hidden="true" /> New organization
            </Button>
          )
        }
      />
      <OrganizationList onCreate={openDialog} />
      <CreateOrganizationDialog isOpen={isCreating} onClose={() => setIsCreating(false)} />
    </div>
  );
}
