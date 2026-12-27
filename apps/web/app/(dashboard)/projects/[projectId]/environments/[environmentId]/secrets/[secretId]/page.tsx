import type { Metadata } from "next";
import { SecretPage } from "@/features/secrets";

export const metadata: Metadata = { title: "Secret" };

interface SecretDetailPageProps {
  params: Promise<{ projectId: string; environmentId: string; secretId: string }>;
}

export default async function SecretDetailPage({ params }: SecretDetailPageProps) {
  const { projectId, environmentId, secretId } = await params;
  // The key makes sure a revealed value never carries over to another secret.
  return <SecretPage key={secretId} projectId={projectId} environmentId={environmentId} secretId={secretId} />;
}
