"use client";

import { useState } from "react";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { ProjectHero } from "@/features/dashboard/components/project-hero";
import { ProtectionSummary } from "@/features/dashboard/components/protection-summary";
import { WorkspaceProjects } from "@/features/dashboard/components/workspace-projects";
import {
  CreateOrganizationDialog,
  CreateOrganizationForm,
  OrganizationFacts,
  OrganizationHeader,
  OrganizationHeaderSkeleton,
  OrganizationLoader,
  OrganizationQuickList,
  OrganizationsError,
  useActiveOrganization,
} from "@/features/organizations";

export function DashboardOverview() {
  const { activeOrganization, isPending, isError, refetch } = useActiveOrganization();
  const [isCreating, setIsCreating] = useState(false);

  if (isPending) {
    return <DashboardSkeleton />;
  }

  if (isError) {
    return <OrganizationsError message="We couldn't load your organizations." onRetry={() => refetch()} />;
  }

  if (!activeOrganization) {
    return (
      <div className="space-y-6 sm:space-y-8">
        <PageHeader title="Welcome to KeyKeep" description="One step, and your workspace is ready." />
        <ProjectHero
          title="Start with an organization"
          description="It's the space your team works in, and it will hold your projects and their environments. You'll be its owner."
          hasOrganization={false}
        >
          <CreateOrganizationForm />
        </ProjectHero>
      </div>
    );
  }

  return (
    <>
      <OrganizationLoader organizationId={activeOrganization.id} skeleton={<DashboardSkeleton />}>
        {(organization) => (
          <div className="space-y-6 sm:space-y-8">
            <OrganizationHeader
              organization={organization}
              actions={
                <Link
                  href={`/organizations/${organization.id}`}
                  className={buttonStyles({ variant: "secondary" })}
                >
                  View organization
                </Link>
              }
            />
            <WorkspaceProjects organization={organization} />
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <Card aria-labelledby="facts-heading">
                <CardHeader id="facts-heading" title="Organization details" />
                <OrganizationFacts organization={organization} />
              </Card>
              <OrganizationQuickList onCreate={() => setIsCreating(true)} />
            </div>
            <ProtectionSummary />
          </div>
        )}
      </OrganizationLoader>
      <CreateOrganizationDialog isOpen={isCreating} onClose={() => setIsCreating(false)} />
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div role="status" className="space-y-6 sm:space-y-8">
      <span className="sr-only">Loading your workspace</span>
      <OrganizationHeaderSkeleton />
      <Skeleton className="h-60" />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
    </div>
  );
}
