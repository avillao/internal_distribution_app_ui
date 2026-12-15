import { isAxiosError } from "axios";

export interface BffResponse<T> {
  data: T;
  error: boolean;
  message: string;
}

export function bffData<T>(response: { data: BffResponse<T> }) {
  if (response.data.error) {
    throw new Error(response.data.message || "No se pudo cargar la información");
  }
  return response.data.data;
}

/** Unwraps a ResponseDTO. Business errors arrive as non-2xx responses wrapping a ResponseDTO, so their message is surfaced instead of axios' generic one. */
export async function bffRequest<T>(call: () => Promise<{ data: BffResponse<T> }>) {
  try {
    return bffData<T>(await call());
  } catch (err) {
    if (isAxiosError<BffResponse<unknown>>(err) && err.response?.data?.message) {
      throw new Error(err.response.data.message);
    }
    throw err;
  }
}

export function buildQuery(params: object) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.append(key, String(value));
  });
  return search.toString() ? `?${search.toString()}` : "";
}
