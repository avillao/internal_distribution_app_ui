export type ArtifactPlatform = "android" | "ios";
export type ArtifactBranch = "qa" | "prd";

export const ARTIFACT_PLATFORMS: { value: ArtifactPlatform; label: string; icon: string; extension: string }[] = [
  { value: "android", label: "Android", icon: "bi-android2", extension: ".apk" },
  { value: "ios", label: "iOS", icon: "bi-apple", extension: ".ipa" },
];

export const ARTIFACT_BRANCHES: { value: ArtifactBranch; label: string }[] = [
  { value: "qa", label: "QA" },
  { value: "prd", label: "Prod" },
];

export interface BinaryDetail {
  filename: string;
  type: string;
  filesize: number;
  keypath: string;
  url?: string;
}

export interface AdminArtifact {
  resourceApplicationCode: string;
  artifactId: string;
  applicationCode: string;
  version: string;
  branch: string;
  platform: ArtifactPlatform;
  enabled: boolean;
  created: string;
  updated: string;
  binaryDetail?: BinaryDetail | null;
}

export interface AdminArtifactCreateDTO {
  applicationCode: string;
  version: string;
  platform: ArtifactPlatform;
  branch: ArtifactBranch;
}

export interface AdminArtifactFilterDTO {
  enabled?: boolean;
}

export function buildResourceApplicationCode(applicationCode: string, platform: ArtifactPlatform, branch: ArtifactBranch) {
  return `${applicationCode}.${platform}.${branch}`;
}

export function parseResourceApplicationCode(resourceApplicationCode: string) {
  const [applicationCode, platform, branch] = resourceApplicationCode.split(".");
  return { applicationCode, platform: platform as ArtifactPlatform, branch: branch as ArtifactBranch };
}

// Same rule as Artifact.compareTo in the backend: numeric comparison per segment, missing segments count as 0.
export function compareVersions(a: string, b: string) {
  const left = a.split(".").map((part) => Number.parseInt(part, 10) || 0);
  const right = b.split(".").map((part) => Number.parseInt(part, 10) || 0);
  const length = Math.max(left.length, right.length);
  for (let i = 0; i < length; i++) {
    const diff = (left[i] ?? 0) - (right[i] ?? 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  return 0;
}
