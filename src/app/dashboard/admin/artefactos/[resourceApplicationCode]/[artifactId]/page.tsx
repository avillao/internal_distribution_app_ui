import ArtifactDetail from "@/features/admin-artifacts/components/ArtifactDetail";
import { parseArtifactSearchParams, type ArtifactSearchParams } from "@/features/admin-artifacts/models/searchParams";

interface AdminArtifactPageProps {
  params: Promise<{ resourceApplicationCode: string; artifactId: string }>;
  searchParams: ArtifactSearchParams;
}

export default async function AdminArtifactPage({ params, searchParams }: AdminArtifactPageProps) {
  const { resourceApplicationCode, artifactId } = await params;
  const { uploadFailed } = await parseArtifactSearchParams(searchParams);
  return (
    <ArtifactDetail
      resourceApplicationCode={decodeURIComponent(resourceApplicationCode)}
      artifactId={decodeURIComponent(artifactId)}
      uploadFailed={uploadFailed}
    />
  );
}
