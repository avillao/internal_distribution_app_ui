import { ARTIFACT_BRANCHES, ARTIFACT_PLATFORMS, type ArtifactBranch, type ArtifactPlatform } from "./artifact";

export function parseArtifactSearchParams(params: { get(name: string): string | null }) {
  const platform = params.get("platform");
  const branch = params.get("branch");
  return {
    applicationCode: params.get("applicationCode") ?? "",
    platform: (ARTIFACT_PLATFORMS.some((item) => item.value === platform) ? platform : "android") as ArtifactPlatform,
    branch: (ARTIFACT_BRANCHES.some((item) => item.value === branch) ? branch : "qa") as ArtifactBranch,
    uploadFailed: params.get("upload") === "failed",
  };
}
