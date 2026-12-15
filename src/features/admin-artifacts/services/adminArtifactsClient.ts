import { authClient } from "@/shared/api/clients/authClient";
import { bffRequest, buildQuery } from "@/shared/api/core/bff";
import type { AdminArtifact, AdminArtifactCreateDTO, AdminArtifactFilterDTO } from "../models/artifact";

function artifactsPath(resourceApplicationCode: string) {
  return `/api/admin/application/${encodeURIComponent(resourceApplicationCode)}/artifact`;
}

export async function fetchAdminArtifacts(resourceApplicationCode: string, filters: AdminArtifactFilterDTO = {}): Promise<AdminArtifact[]> {
  return bffRequest<AdminArtifact[]>(() => authClient.get(`${artifactsPath(resourceApplicationCode)}${buildQuery(filters)}`));
}

export async function fetchAdminArtifact(resourceApplicationCode: string, artifactId: string): Promise<AdminArtifact> {
  return bffRequest<AdminArtifact>(() => authClient.get(`${artifactsPath(resourceApplicationCode)}/${encodeURIComponent(artifactId)}`));
}

export async function createAdminArtifact(payload: AdminArtifactCreateDTO): Promise<string> {
  return bffRequest<string>(() => authClient.post("/api/admin/artifact", payload));
}

export async function uploadAdminArtifactBinary(
  resourceApplicationCode: string,
  artifactId: string,
  file: File,
  onProgress?: (percent: number) => void,
): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  return bffRequest<string>(() =>
    authClient.post(`${artifactsPath(resourceApplicationCode)}/${encodeURIComponent(artifactId)}`, form, {
      onUploadProgress: (event) => {
        if (onProgress && event.total) onProgress(Math.round((event.loaded / event.total) * 100));
      },
    }),
  );
}
