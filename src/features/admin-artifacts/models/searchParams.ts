import { ARTIFACT_BRANCHES, ARTIFACT_PLATFORMS, type ArtifactBranch, type ArtifactPlatform } from "./artifact";

export type ArtifactSearchParams = Promise<Record<string, string | string[] | undefined>>;

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function parseArtifactSearchParams(searchParams: ArtifactSearchParams) {
  const params = await searchParams;
  const platform = single(params.platform);
  const branch = single(params.branch);
  return {
    applicationCode: single(params.applicationCode) ?? "",
    platform: (ARTIFACT_PLATFORMS.some((item) => item.value === platform) ? platform : "android") as ArtifactPlatform,
    branch: (ARTIFACT_BRANCHES.some((item) => item.value === branch) ? branch : "qa") as ArtifactBranch,
    uploadFailed: single(params.upload) === "failed",
  };
}
