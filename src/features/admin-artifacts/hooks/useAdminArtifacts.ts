"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { compareVersions, type AdminArtifact } from "../models/artifact";
import { fetchAdminArtifacts } from "../services/adminArtifactsClient";

export function useAdminArtifacts(resourceApplicationCode: string | null) {
  const [artifacts, setArtifacts] = useState<AdminArtifact[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!resourceApplicationCode) {
      setArtifacts([]);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    fetchAdminArtifacts(resourceApplicationCode)
      .then((data) => {
        if (active) setArtifacts(data ?? []);
      })
      .catch((err) => {
        if (!active) return;
        setArtifacts([]);
        setError(err instanceof Error ? err.message : "No se pudo cargar los artefactos");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [resourceApplicationCode, reloadKey]);

  const sorted = useMemo(() => [...artifacts].sort((a, b) => compareVersions(b.version, a.version)), [artifacts]);
  const latestVersion = sorted[0]?.version ?? null;

  const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

  return { artifacts: sorted, latestVersion, loading, error, refresh };
}
