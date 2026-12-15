"use client";

import { useState } from "react";
import { createAdminApplication, updateAdminApplication } from "../services/adminApplicationsClient";
import type { AdminApplicationCreateDTO, AdminApplicationUpdateDTO } from "../models/application";

export function useAdminApplicationForm() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async (payload: AdminApplicationCreateDTO) => {
    setSubmitting(true);
    setError(null);
    try {
      await createAdminApplication(payload);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear la aplicación");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const update = async (applicationCode: string, payload: AdminApplicationUpdateDTO) => {
    setSubmitting(true);
    setError(null);
    try {
      await updateAdminApplication(applicationCode, payload);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar la aplicación");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  return { create, update, submitting, error };
}
