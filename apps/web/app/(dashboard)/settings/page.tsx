import type { Metadata } from "next";
import { UpcomingFeature } from "@/components/ui/upcoming-feature";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <UpcomingFeature
      title="Settings"
      heading="Members and tokens will be managed here."
      description="There's nothing to configure yet. You can already change the theme from the header and switch organizations from the sidebar."
      plans={[
        { title: "Members", description: "Invite people and choose their roles." },
        { title: "Service tokens", description: "Give CI/CD pipelines access to the API." },
      ]}
    />
  );
}
