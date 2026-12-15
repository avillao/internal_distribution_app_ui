import { authClient } from "@/shared/api/clients/authClient";
import { bffRequest } from "@/shared/api/core/bff";
import type { Application, ApplicationDetail, Artifact, ArtifactBranch, ArtifactPlatform, CatalogApplication } from "../models/catalog";

export async function fetchApplications() {
    return await bffRequest<Application[]>(() => authClient.get("/api/application"));
}

export async function fetchApplicationDetail(applicationCode: string): Promise<ApplicationDetail> {
    return await bffRequest<ApplicationDetail>(() => authClient.get(`/api/application/${encodeURIComponent(applicationCode)}/detail`));
}

export async function fetchLatestArtifact(applicationCode: string, platform: ArtifactPlatform, branch: ArtifactBranch): Promise<Artifact> {
    const resourceApplicationCode = `${applicationCode}.${platform}.${branch}`;
    const artifact = await bffRequest<Artifact>(() => authClient.get(`/api/application/${encodeURIComponent(resourceApplicationCode)}/artifact/latest`));
    const downloadUrl = artifact.binaryDetail?.url ?? artifact.downloadUrl;
    return { ...artifact, downloadUrl };
}

export async function fetchCatalogApplication(applicationCode: string): Promise<CatalogApplication> {
    const detail = await fetchApplicationDetail(applicationCode);
    return { ...detail };
}
