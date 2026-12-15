"use client";

import { useCallback, useEffect, useState } from "react";
import type { AdminApplication, AdminApplicationFilterDTO } from "../models/application";
import { fetchAdminApplications } from "../services/adminApplicationsClient";

export function useAdminApplications(initialFilters: AdminApplicationFilterDTO = {}) {
  const [applications, setApplications] = useState<AdminApplication[]>([]);
  const [filters, setFilters] = useState<AdminApplicationFilterDTO>(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (nextFilters: AdminApplicationFilterDTO = filters) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminApplications(nextFilters);
      setApplications(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar las aplicaciones");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load(filters);
  }, [filters]); // load defined with filters in deps but we also call with it - better call load() and have load depend on filters properly

  const updateFilters = useCallback((next: Partial<AdminApplicationFilterDTO>) => {
    setFilters((prev) => ({ ...prev, ...next }));
  }, []);

  const refresh = useCallback(() => load(filters), [load, filters]);

  return { applications, filters, updateFilters, loading, error, refresh };
}
