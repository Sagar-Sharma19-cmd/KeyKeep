import type { Metadata } from "next";
import { ProjectPage } from "@/features/projects";

export const metadata: Metadata = { title: "Project" };

export default async function ProjectDetailPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  // The key keeps one project's open dialogs from carrying over to the next.
  return <ProjectPage key={projectId} projectId={projectId} />;
}
