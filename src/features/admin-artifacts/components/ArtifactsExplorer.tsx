"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAdminApplications } from "@/features/admin-applications/hooks/useAdminApplications";
import listStyles from "@/features/admin-applications/styles/admin-applications-cards.module.css";
import { buildResourceApplicationCode, type ArtifactBranch, type ArtifactPlatform } from "../models/artifact";
import { useAdminArtifacts } from "../hooks/useAdminArtifacts";
import { BranchSelector, PlatformSelector } from "./ArtifactSelectors";
import { formatDate } from "./format";
import { artifactDetailHref, artifactsExplorerHref, newArtifactHref } from "./routes";
import styles from "../styles/admin-artifacts.module.css";

interface ArtifactsExplorerProps {
  applicationCode: string;
  platform: ArtifactPlatform;
  branch: ArtifactBranch;
}

export default function ArtifactsExplorer({ applicationCode, platform, branch }: ArtifactsExplorerProps) {
  const router = useRouter();
  const { applications, loading: loadingApplications, error: applicationsError } = useAdminApplications();
  const resourceApplicationCode = applicationCode ? buildResourceApplicationCode(applicationCode, platform, branch) : null;
  const { artifacts, latestVersion, loading, error } = useAdminArtifacts(resourceApplicationCode);

  const navigate = (next: Partial<ArtifactsExplorerProps>) => {
    const merged = { applicationCode, platform, branch, ...next };
    router.replace(artifactsExplorerHref(merged.applicationCode, merged.platform, merged.branch), { scroll: false });
  };

  // Preselect the first application so the screen is never empty on first visit.
  useEffect(() => {
    if (!applicationCode && applications.length > 0) {
      router.replace(artifactsExplorerHref(applications[0].applicationCode, platform, branch), { scroll: false });
    }
  }, [applicationCode, applications, platform, branch, router]);

  const published = artifacts.filter((artifact) => artifact.enabled).length;

  return (
    <section className={listStyles.page}>
      <header className={listStyles.header}>
        <div className={listStyles.headerTop}>
          <div>
            <span className={listStyles.eyebrow}>Administración</span>
            <h1 className={listStyles.title}>Artefactos</h1>
            <p className={listStyles.subtitle}>
              Versiones distribuibles por aplicación, plataforma y branch. Registra nuevas versiones y gestiona sus binarios.
            </p>
          </div>
          <div className={listStyles.actions}>
            <Link className={listStyles.primaryButton} href={newArtifactHref(applicationCode, platform, branch)}>
              <i className="bi bi-plus-lg" aria-hidden="true"></i>
              Nuevo artefacto
            </Link>
          </div>
        </div>
        <div className={styles.explorerToolbar}>
          <div className={styles.toolbarGroup}>
            <label className={styles.toolbarLabel} htmlFor="explorerApplication">App</label>
            <select
              id="explorerApplication"
              className={`${styles.select} ${styles.selectCompact}`}
              disabled={loadingApplications}
              value={applicationCode}
              onChange={(event) => navigate({ applicationCode: event.target.value })}
            >
              {loadingApplications && <option value="">Cargando...</option>}
              {!loadingApplications && applications.length === 0 && <option value="">Sin aplicaciones</option>}
              {applications.map((app) => (
                <option key={app.applicationCode} value={app.applicationCode}>
                  {app.name}
                </option>
              ))}
            </select>
          </div>
          <PlatformSelector name="explorerPlatform" label="Plataforma" value={platform} onChange={(value) => navigate({ platform: value })} />
          <BranchSelector name="explorerBranch" label="Branch" value={branch} onChange={(value) => navigate({ branch: value })} />
          {resourceApplicationCode && <code className={styles.resourceCode}>{resourceApplicationCode}</code>}
        </div>
      </header>

      <div className={listStyles.layout}>
        <div className={styles.list}>
          <div className={styles.listHeader} aria-hidden="true">
            <span className={styles.colVersion}>Versión</span>
            <span className={styles.colStatus}>Estado</span>
            <span className={styles.colId}>artifactId</span>
            <span className={styles.colDate}>Creado</span>
            <span className={styles.colAction}></span>
          </div>

          {(loading || loadingApplications) && <div className={styles.emptyList}>Cargando artefactos...</div>}
          {!loading && (error || applicationsError) && (
            <div className={styles.emptyList} role="alert">
              <i className="bi bi-exclamation-triangle" aria-hidden="true"></i>
              {error || applicationsError}
            </div>
          )}
          {!loading && !loadingApplications && !error && !applicationsError && artifacts.length === 0 && (
            <div className={styles.emptyList}>
              <i className="bi bi-box-seam" aria-hidden="true"></i>
              <span>No hay artefactos para esta combinación.</span>
              {applicationCode && (
                <Link className={styles.rowLink} href={newArtifactHref(applicationCode, platform, branch)}>
                  <i className="bi bi-plus-lg" aria-hidden="true"></i>
                  Registrar la primera versión
                </Link>
              )}
            </div>
          )}
          {!loading &&
            !error &&
            artifacts.map((artifact) => (
              <div className={styles.row} key={artifact.artifactId}>
                <span className={styles.colVersion}>
                  <span className={`${styles.tag} ${branch === "prd" ? styles.tagProd : styles.tagQa}`}>{artifact.version}</span>
                </span>
                <span className={styles.colStatus}>
                  <span className={`${styles.status} ${artifact.enabled ? styles.statusActive : styles.statusPending}`}>
                    {artifact.enabled ? "Publicado" : "Sin binario"}
                  </span>
                </span>
                <span className={styles.colId} title={artifact.artifactId}>{artifact.artifactId}</span>
                <span className={styles.colDate}>{formatDate(artifact.created)}</span>
                <span className={styles.colAction}>
                  <Link className={styles.rowLink} href={artifactDetailHref(artifact.resourceApplicationCode, artifact.artifactId)}>
                    Gestionar
                    <i className="bi bi-arrow-right" aria-hidden="true"></i>
                  </Link>
                </span>
              </div>
            ))}
        </div>

        <aside className={listStyles.sidebar}>
          <div className={listStyles.pulseCard}>
            <h2 className={listStyles.pulseTitle}>Resumen</h2>
            <div className={listStyles.pulseRow}>
              <div>
                <span className={listStyles.pulseLabel}>Última versión</span>
                <span className={listStyles.pulseValue}>{latestVersion ?? "—"}</span>
              </div>
              <div>
                <span className={listStyles.pulseLabel}>Publicados</span>
                <span className={listStyles.pulseValue}>
                  {published}/{artifacts.length}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
