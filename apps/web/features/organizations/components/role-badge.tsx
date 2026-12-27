import { Badge, type BadgeTone } from "@/components/ui/badge";
import { ROLE_LABELS, type OrganizationRole } from "@/features/organizations/types";

const ROLE_TONES: Record<OrganizationRole, BadgeTone> = {
  OWNER: "accent",
  ADMIN: "info",
  MEMBER: "neutral",
  VIEWER: "neutral",
};

export function RoleBadge({ role }: { role: OrganizationRole }) {
  return <Badge tone={ROLE_TONES[role]}>{ROLE_LABELS[role]}</Badge>;
}
