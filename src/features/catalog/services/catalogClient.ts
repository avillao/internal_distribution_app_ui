import { authClient } from "@/shared/api/clients/authClient";
import { bffRequest } from "@/shared/api/core/bff";
import type { Application, ApplicationDetail, Artifact, ArtifactBranch, ArtifactPlatform, CatalogApplication } from "../models/catalog";

function normalizeBranch(branch: string): ArtifactBranch {
    return branch === "prd" ? "prod" : branch as ArtifactBranch;
}

export async function fetchApplications() {
    return await bffRequest<Application[]>(() => authClient.get("/api/application"));
}

export async function fetchApplicationDetail(applicationCode: string): Promise<ApplicationDetail> {
    const detail = await bffRequest<ApplicationDetail>(() => authClient.get(`/api/application/${encodeURIComponent(applicationCode)}/detail`));
    return { ...detail, branches: detail.branches.map(normalizeBranch) };
}

export async function fetchLatestArtifact(applicationCode: string, platform: ArtifactPlatform, branch: ArtifactBranch): Promise<Artifact> {
    const apiBranch = branch === "prod" ? "prd" : branch;
    const resourceApplicationCode = `${applicationCode}.${platform}.${apiBranch}`;
    const artifact = await bffRequest<Omit<Artifact, "branch"> & { branch: string }>(() => authClient.get(`/api/application/${encodeURIComponent(resourceApplicationCode)}/artifact/latest`));
    const downloadUrl = artifact.binaryDetail?.url ?? artifact.downloadUrl;
    return { ...artifact, branch: normalizeBranch(artifact.branch), downloadUrl };
}

export async function fetchCatalogApplication(applicationCode: string): Promise<CatalogApplication> {
    const detail = await fetchApplicationDetail(applicationCode);
    return { ...detail };
}