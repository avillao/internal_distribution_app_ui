"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ApplicationForm from "@/features/admin-applications/components/ApplicationForm";
import { fetchAdminApplication } from "@/features/admin-applications/services/adminApplicationsClient";
import type { AdminApplication } from "@/features/admin-applications/models/application";
import styles from "@/features/admin-applications/styles/admin-application-form.module.css";

export default function EditAdminApplicationPage() {
  const params = useParams<{ applicationCode: string }>();
  const applicationCode = params?.applicationCode ? decodeURIComponent(params.applicationCode) : "";
  const [application, setApplication] = useState<AdminApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!applicationCode) return;
    let active = true;
    setLoading(true);
    setError(null);
    fetchAdminApplication(applicationCode)
      .then((data) => {
        if (active) setApplication(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "No se pudo cargar la aplicación");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applicationCode]);

  if (loading) {
    return (
      <section className={styles.page}>
        <div className={styles.loadingState}>
          <i className="bi bi-arrow-repeat" aria-hidden="true"></i>
          <span>Cargando aplicación...</span>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className={styles.page}>
        <div className={styles.loadingState}>
          <i className="bi bi-exclamation-triangle" aria-hidden="true"></i>
          <span>{error}</span>
          <Link className={styles.ghostButton} href="/dashboard/admin/aplicaciones">
            Volver al listado
          </Link>
        </div>
      </section>
    );
  }

  return <ApplicationForm mode="edit" application={application} applicationCode={applicationCode} />;
}
