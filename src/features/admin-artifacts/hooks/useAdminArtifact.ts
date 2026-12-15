"use client";

import { useCallback, useEffect, useState } from "react";
import type { AdminArtifact } from "../models/artifact";
import { fetchAdminArtifact } from "../services/adminArtifactsClient";

export function useAdminArtifact(resourceApplicationCode: string, artifactId: string) {
  const [artifact, setArtifact] = useState<AdminArtifact | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!resourceApplicationCode || !artifactId) return;
    let active = true;
    setLoading(true);
    setError(null);
    fetchAdminArtifact(resourceApplicationCode, artifactId)
      .then((data) => {
        if (active) setArtifact(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "No se pudo cargar el artefacto");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [resourceApplicationCode, artifactId, reloadKey]);

  const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

  return { artifact, loading, error, refresh };
}
