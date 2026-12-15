import { authClient } from "@/shared/api/clients/authClient";
import { bffRequest, buildQuery } from "@/shared/api/core/bff";
import type {
  AdminApplication,
  AdminApplicationCreateDTO,
  AdminApplicationFilterDTO,
  AdminApplicationUpdateDTO,
} from "../models/application";

export async function fetchAdminApplications(filters: AdminApplicationFilterDTO = {}): Promise<AdminApplication[]> {
  return bffRequest<AdminApplication[]>(() => authClient.get(`/api/admin/application${buildQuery(filters)}`));
}

export async function fetchAdminApplication(applicationCode: string): Promise<AdminApplication> {
  return bffRequest<AdminApplication>(() => authClient.get(`/api/admin/application/${encodeURIComponent(applicationCode)}`));
}

export async function createAdminApplication(payload: AdminApplicationCreateDTO): Promise<string> {
  return bffRequest<string>(() => authClient.post("/api/admin/application", payload));
}

export async function updateAdminApplication(applicationCode: string, payload: AdminApplicationUpdateDTO): Promise<string> {
  return bffRequest<string>(() => authClient.patch(`/api/admin/application/${encodeURIComponent(applicationCode)}`, payload));
}
