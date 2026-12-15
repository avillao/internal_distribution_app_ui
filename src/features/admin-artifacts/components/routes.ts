import type { ArtifactBranch, ArtifactPlatform } from "../models/artifact";

export function artifactDetailHref(resourceApplicationCode: string, artifactId: string) {
  return `/dashboard/admin/artefactos/${encodeURIComponent(resourceApplicationCode)}/${encodeURIComponent(artifactId)}`;
}

export function artifactsExplorerHref(applicationCode?: string, platform?: ArtifactPlatform, branch?: ArtifactBranch) {
  const search = new URLSearchParams();
  if (applicationCode) search.set("applicationCode", applicationCode);
  if (platform) search.set("platform", platform);
  if (branch) search.set("branch", branch);
  const query = search.toString();
  return `/dashboard/admin/artefactos${query ? `?${query}` : ""}`;
}

export function newArtifactHref(applicationCode?: string, platform?: ArtifactPlatform, branch?: ArtifactBranch) {
  return artifactsExplorerHref(applicationCode, platform, branch).replace("/artefactos", "/artefactos/nuevo");
}
