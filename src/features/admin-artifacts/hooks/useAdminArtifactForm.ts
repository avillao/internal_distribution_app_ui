"use client";

import { useState } from "react";
import { buildResourceApplicationCode, type AdminArtifactCreateDTO } from "../models/artifact";
import { createAdminArtifact, uploadAdminArtifactBinary } from "../services/adminArtifactsClient";

export type ArtifactFormStep = "idle" | "creating" | "uploading";

export function useAdminArtifactForm() {
  const [step, setStep] = useState<ArtifactFormStep>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const upload = async (resourceApplicationCode: string, artifactId: string, file: File) => {
    setStep("uploading");
    setProgress(0);
    setError(null);
    try {
      await uploadAdminArtifactBinary(resourceApplicationCode, artifactId, file, setProgress);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo subir el binario");
      return false;
    } finally {
      setStep("idle");
    }
  };

  /** Creates the artifact and, if a file is given, uploads its binary. */
  const create = async (payload: AdminArtifactCreateDTO, file?: File | null) => {
    const resourceApplicationCode = buildResourceApplicationCode(payload.applicationCode, payload.platform, payload.branch);
    setStep("creating");
    setError(null);
    let artifactId: string | undefined;
    try {
      artifactId = await createAdminArtifact(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear el artefacto");
      setStep("idle");
      return { ok: false, resourceApplicationCode, artifactId };
    }

    if (file && artifactId) {
      const uploaded = await upload(resourceApplicationCode, artifactId, file);
      return { ok: true, uploaded, resourceApplicationCode, artifactId };
    }

    setStep("idle");
    return { ok: true, uploaded: false, resourceApplicationCode, artifactId };
  };

  return { create, upload, step, submitting: step !== "idle", progress, error };
}
