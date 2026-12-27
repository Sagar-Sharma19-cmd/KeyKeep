import type { Metadata } from "next";
import { SecretsView } from "@/features/secrets";

export const metadata: Metadata = { title: "Secrets" };

interface EnvironmentPageProps {
  params: Promise<{ projectId: string; environmentId: string }>;
}

export default async function EnvironmentPage({ params }: EnvironmentPageProps) {
  const { projectId, environmentId } = await params;
  // The key starts each environment with an empty search and closed dialogs.
  return <SecretsView key={environmentId} projectId={projectId} environmentId={environmentId} />;
}
