"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ArtifactsExplorer from "@/features/admin-artifacts/components/ArtifactsExplorer";
import { parseArtifactSearchParams } from "@/features/admin-artifacts/models/searchParams";

function AdminArtifacts() {
  const { applicationCode, platform, branch } = parseArtifactSearchParams(useSearchParams());
  return <ArtifactsExplorer applicationCode={applicationCode} platform={platform} branch={branch} />;
}

export default function AdminArtifactsPage() {
  return (
    <Suspense>
      <AdminArtifacts />
    </Suspense>
  );
}
