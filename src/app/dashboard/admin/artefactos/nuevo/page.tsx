"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ArtifactForm from "@/features/admin-artifacts/components/ArtifactForm";
import { parseArtifactSearchParams } from "@/features/admin-artifacts/models/searchParams";

function NewAdminArtifact() {
  const { applicationCode, platform, branch } = parseArtifactSearchParams(useSearchParams());
  return <ArtifactForm initialApplicationCode={applicationCode} initialPlatform={platform} initialBranch={branch} />;
}

export default function NewAdminArtifactPage() {
  return (
    <Suspense>
      <NewAdminArtifact />
    </Suspense>
  );
}
