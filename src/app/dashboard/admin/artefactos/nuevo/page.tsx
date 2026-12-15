import ArtifactForm from "@/features/admin-artifacts/components/ArtifactForm";
import { parseArtifactSearchParams, type ArtifactSearchParams } from "@/features/admin-artifacts/models/searchParams";

export default async function NewAdminArtifactPage({ searchParams }: { searchParams: ArtifactSearchParams }) {
  const { applicationCode, platform, branch } = await parseArtifactSearchParams(searchParams);
  return <ArtifactForm initialApplicationCode={applicationCode} initialPlatform={platform} initialBranch={branch} />;
}
