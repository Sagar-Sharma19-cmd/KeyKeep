import { FactList } from "@/components/ui/fact-list";
import type { Organization } from "@/features/organizations/types";
import { formatDate } from "@/lib/utils/format-date";

export function OrganizationFacts({ organization }: { organization: Organization }) {
  return (
    <FactList
      facts={[
        { label: "Name", value: organization.name },
        { label: "Slug", value: organization.slug, copyText: organization.slug },
        { label: "ID", value: organization.id, copyText: organization.id },
        { label: "Created", value: formatDate(organization.createdAt) },
      ]}
    />
  );
}
