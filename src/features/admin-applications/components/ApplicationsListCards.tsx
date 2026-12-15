"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { AdminApplication } from "../models/application";
import { latestKey, useAdminApplicationArtifacts } from "../hooks/useAdminApplicationArtifacts";
import { ARTIFACT_BRANCHES, ARTIFACT_PLATFORMS } from "@/features/admin-artifacts/models/artifact";
import { artifactsExplorerHref } from "@/features/admin-artifacts/components/routes";
import styles from "../styles/admin-applications-cards.module.css";

interface ApplicationsListProps {
  applications: AdminApplication[];
  loading: boolean;
  error: string | null;
}

function ApplicationCard({ app }: { app: AdminApplication }) {
  const { latestByResource, loading } = useAdminApplicationArtifacts(app.applicationCode);

  return (
    <article className={styles.card}>
      <header className={styles.cardHeader}>
        <div className={styles.cardHeaderGroup}>
          <div className={styles.iconBadge}>
            <i className="bi bi-grid-1x2" aria-hidden="true"></i>
          </div>
          <div>
            <h3 className={styles.cardTitle}>{app.name}</h3>
            <code className={styles.cardSubtitle}>{app.applicationCode}</code>
          </div>
        </div>
        <span className={`${styles.status} ${app.enabled ? styles.statusActive : styles.statusInactive}`}>
          {app.enabled ? "Habilitada" : "Deshabilitada"}
        </span>
      </header>
      <table className={styles.versions}>
        <caption className="visually-hidden">Última versión por plataforma y branch</caption>
        <thead>
          <tr>
            <th scope="col" className={styles.versionCorner}>
              <span className="visually-hidden">Plataforma</span>
            </th>
            {ARTIFACT_BRANCHES.map((branch) => (
              <th scope="col" key={branch.value} className={styles.versionHead}>
                {branch.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ARTIFACT_PLATFORMS.map((platform) => (
            <tr key={platform.value}>
              <th scope="row" className={styles.versionLabel}>
                <i className={`bi ${platform.icon}`} aria-hidden="true"></i>
                {platform.label}
              </th>
              {ARTIFACT_BRANCHES.map((branch) => {
                const artifact = latestByResource.get(latestKey(platform.value, branch.value));
                const tone = branch.value === "prd" ? styles.versionProd : styles.versionQa;
                return (
                  <td key={branch.value} className={styles.versionCell}>
                    {artifact ? (
                      <Link
                        className={`${styles.versionTag} ${tone} ${artifact.enabled ? "" : styles.versionPending}`}
                        href={artifactsExplorerHref(app.applicationCode, platform.value, branch.value)}
                        title={artifact.enabled ? `Ver artefactos ${platform.label} ${branch.label}` : "Última versión sin binario"}
                      >
                        {artifact.version}
                      </Link>
                    ) : (
                      <span className={styles.versionEmpty}>{loading ? "…" : "—"}</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <Link className={styles.inspectButton} href={`/dashboard/admin/aplicaciones/${encodeURIComponent(app.applicationCode)}`}>
        <span>Inspeccionar / Editar</span>
        <i className="bi bi-arrow-right" aria-hidden="true"></i>
      </Link>
    </article>
  );
}

export default function ApplicationsListCards({ applications, loading, error }: ApplicationsListProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "enabled" | "disabled">("all");

  const filtered = useMemo(() => {
    return applications.filter((app) => {
      const matchesQuery = query
        ? app.name.toLowerCase().includes(query.toLowerCase()) ||
          app.applicationCode.toLowerCase().includes(query.toLowerCase()) ||
          app.packageName.toLowerCase().includes(query.toLowerCase())
        : true;
      const matchesFilter =
        filter === "all" ? true : filter === "enabled" ? app.enabled : !app.enabled;
      return matchesQuery && matchesFilter;
    });
  }, [applications, query, filter]);

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <div>
            <span className={styles.eyebrow}>Administración</span>
            <h1 className={styles.title}>Explorador de Aplicaciones</h1>
            <p className={styles.subtitle}>
              Centraliza y gestiona las aplicaciones internas. Se muestra la última versión de cada plataforma y branch cuando existen artefactos.
            </p>
          </div>
          <div className={styles.actions}>
            <Link className={styles.primaryButton} href="/dashboard/admin/aplicaciones/nueva">
              <i className="bi bi-plus-lg" aria-hidden="true"></i>
              Nueva aplicación
            </Link>
            <Link className={styles.ghostButton} href="/dashboard/admin">
              <i className="bi bi-arrow-left" aria-hidden="true"></i>
              Volver al panel
            </Link>
          </div>
        </div>
        <div className={styles.toolbar}>
          <div className={styles.search}>
            <i className={`bi bi-search ${styles.searchIcon}`} aria-hidden="true"></i>
            <input
              className={styles.searchInput}
              placeholder="Buscar por nombre, código o package name..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className={styles.filters}>
            <button
              className={`${styles.filterButton} ${filter === "all" ? styles.filterButtonActive : ""}`}
              onClick={() => setFilter("all")}
              type="button"
            >
              Todas
            </button>
            <button
              className={`${styles.filterButton} ${filter === "enabled" ? styles.filterButtonActive : ""}`}
              onClick={() => setFilter("enabled")}
              type="button"
            >
              Habilitadas
            </button>
            <button
              className={`${styles.filterButton} ${filter === "disabled" ? styles.filterButtonActive : ""}`}
              onClick={() => setFilter("disabled")}
              type="button"
            >
              Deshabilitadas
            </button>
          </div>
        </div>
      </header>

      <div className={styles.layout}>
        <div className={styles.grid}>
          {loading && <div className={styles.emptyState}>Cargando aplicaciones...</div>}
          {error && !loading && <div className={styles.emptyState}>{error}</div>}
          {!loading && !error && filtered.map((app) => <ApplicationCard key={app.applicationCode} app={app} />)}
          {!loading && !error && (
            <Link className={styles.addCard} href="/dashboard/admin/aplicaciones/nueva">
              <div className={styles.addIcon}>
                <i className="bi bi-plus-lg" aria-hidden="true"></i>
              </div>
              <p className={styles.addTitle}>Registrar nueva aplicación</p>
              <p className={styles.addSubtitle}>Añadir al registro interno</p>
            </Link>
          )}
        </div>
        <aside className={styles.sidebar}>
          <div className={styles.pulseCard}>
            <h2 className={styles.pulseTitle}>Registro</h2>
            <div className={styles.pulseRow}>
              <div>
                <span className={styles.pulseLabel}>Aplicaciones</span>
                <span className={styles.pulseValue}>{filtered.length}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
