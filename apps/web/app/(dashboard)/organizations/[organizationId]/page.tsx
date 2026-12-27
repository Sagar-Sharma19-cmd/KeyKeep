import type { Metadata } from "next";
import { OrganizationPage } from "@/features/organizations";

export const metadata: Metadata = { title: "Organization" };

export default async function OrganizationDetailPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;
  return <OrganizationPage organizationId={organizationId} />;
}
