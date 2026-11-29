"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ProjectSubmissionForm } from "@/components/projects/ProjectSubmissionForm";

function CreateProjectInner() {
  const searchParams = useSearchParams();
  const editId = searchParams?.get("edit") || undefined;
  return <ProjectSubmissionForm editProjectId={editId} />;
}

export default function CreatePublicProjectPage() {
  return (
    <Suspense fallback={<div className="py-32 text-center text-sm text-slate-500">Loading...</div>}>
      <CreateProjectInner />
    </Suspense>
  );
}
