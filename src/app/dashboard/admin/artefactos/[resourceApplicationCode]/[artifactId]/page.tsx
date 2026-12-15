"use client";

import { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import ArtifactDetail from "@/features/admin-artifacts/components/ArtifactDetail";
import { parseArtifactSearchParams } from "@/features/admin-artifacts/models/searchParams";

function AdminArtifact() {
  const params = useParams<{ resourceApplicationCode: string; artifactId: string }>();
  const { uploadFailed } = parseArtifactSearchParams(useSearchParams());
  return (
    <ArtifactDetail
      resourceApplicationCode={decodeURIComponent(params.resourceApplicationCode)}
      artifactId={decodeURIComponent(params.artifactId)}
      uploadFailed={uploadFailed}
    />
  );
}

export default function AdminArtifactPage() {
  return (
    <Suspense>
      <AdminArtifact />
    </Suspense>
  );
}
