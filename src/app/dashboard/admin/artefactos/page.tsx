import ArtifactsExplorer from "@/features/admin-artifacts/components/ArtifactsExplorer";
import { parseArtifactSearchParams, type ArtifactSearchParams } from "@/features/admin-artifacts/models/searchParams";

export default async function AdminArtifactsPage({ searchParams }: { searchParams: ArtifactSearchParams }) {
  const { applicationCode, platform, branch } = await parseArtifactSearchParams(searchParams);
  return <ArtifactsExplorer applicationCode={applicationCode} platform={platform} branch={branch} />;
}
