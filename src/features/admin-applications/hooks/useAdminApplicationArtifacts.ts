"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ARTIFACT_BRANCHES,
  ARTIFACT_PLATFORMS,
  buildResourceApplicationCode,
  compareVersions,
  type AdminArtifact,
  type ArtifactBranch,
  type ArtifactPlatform,
} from "@/features/admin-artifacts/models/artifact";
import { fetchAdminArtifacts } from "@/features/admin-artifacts/services/adminArtifactsClient";

export function latestKey(platform: ArtifactPlatform, branch: ArtifactBranch) {
  return `${platform}.${branch}`;
}

export function useAdminApplicationArtifacts(applicationCode: string) {
  const [artifacts, setArtifacts] = useState<AdminArtifact[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!applicationCode) return;
    let active = true;
    setLoading(true);
    // The admin API lists artifacts per resourceApplicationCode ({code}.{platform}.{branch}), so every
    // platform/branch combination the backend supports is queried; missing combinations simply fail.
    const requests = ARTIFACT_PLATFORMS.flatMap((platform) =>
      ARTIFACT_BRANCHES.map((branch) =>
        fetchAdminArtifacts(buildResourceApplicationCode(applicationCode, platform.value, branch.value)),
      ),
    );
    Promise.allSettled(requests)
      .then((results) => {
        if (!active) return;
        setArtifacts(results.flatMap((result) => (result.status === "fulfilled" ? result.value ?? [] : [])));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applicationCode]);

  // Latest version per platform + branch (an artifact is always tied to both).
  const latestByResource = useMemo(() => {
    const map = new Map<string, AdminArtifact>();
    artifacts.forEach((art) => {
      const key = latestKey(art.platform, art.branch as ArtifactBranch);
      const existing = map.get(key);
      if (!existing || compareVersions(art.version, existing.version) > 0) {
        map.set(key, art);
      }
    });
    return map;
  }, [artifacts]);

  return { artifacts, latestByResource, loading };
}
