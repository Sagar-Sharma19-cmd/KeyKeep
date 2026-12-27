import type { Metadata } from "next";
import { UpcomingFeature } from "@/components/ui/upcoming-feature";
import { AuditPreview } from "@/features/preview";

export const metadata: Metadata = { title: "Audit logs" };

export default function AuditPage() {
  return (
    <UpcomingFeature
      title="Audit logs"
      heading="Know who touched a secret, and when."
      description="Every reveal and change of a secret is already recorded. You can't view the entries here yet."
      preview={<AuditPreview />}
      plans={[
        { title: "Every read and write", description: "Revealing, changing and archiving a secret each leave an entry." },
        { title: "People and pipelines", description: "Entries name the person or the service token behind them." },
        { title: "Append-only", description: "Entries can't be edited afterwards." },
      ]}
    />
  );
}
