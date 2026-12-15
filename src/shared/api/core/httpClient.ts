import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

type RetriableRequest = InternalAxiosRequestConfig & { _retry?: boolean };

const SESSION_ENDPOINTS = ['/auth/login', '/auth/refresh', '/auth/logout'];

export const createHttpClient = (baseURL: string) => {
  const client = axios.create({
    baseURL,
    withCredentials: true
  });

  // Shared across concurrent 401s so the session is refreshed only once.
  let refreshing: Promise<unknown> | null = null;

  client.interceptors.response.use(
    res => res,
    async (error: AxiosError) => {
      const request = error.config as RetriableRequest | undefined;
      const isSessionRequest = SESSION_ENDPOINTS.includes(request?.url ?? '');

      if (error.response?.status !== 401 || !request || request._retry || isSessionRequest) {
        return Promise.reject(error);
      }

      request._retry = true;
      try {
        refreshing ??= client.post('/auth/refresh').finally(() => { refreshing = null; });
        await refreshing;
      } catch {
        window.location.href = '/login';
        return Promise.reject(error);
      }
      return client(request);
    }
  );

  return client;
};
