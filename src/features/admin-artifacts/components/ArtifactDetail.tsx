"use client";

import Link from "next/link";
import { useState } from "react";
import formStyles from "@/features/admin-applications/styles/admin-application-form.module.css";
import { ARTIFACT_PLATFORMS, parseResourceApplicationCode } from "../models/artifact";
import { useAdminArtifact } from "../hooks/useAdminArtifact";
import { useAdminArtifactForm } from "../hooks/useAdminArtifactForm";
import BinaryDropzone, { validateBinary } from "./BinaryDropzone";
import { branchLabel, formatDate, formatFileSize } from "./format";
import { artifactsExplorerHref, newArtifactHref } from "./routes";
import styles from "../styles/admin-artifacts.module.css";

interface ArtifactDetailProps {
  resourceApplicationCode: string;
  artifactId: string;
  uploadFailed?: boolean;
}

export default function ArtifactDetail({ resourceApplicationCode, artifactId, uploadFailed }: ArtifactDetailProps) {
  const { artifact, loading, error: loadError, refresh } = useAdminArtifact(resourceApplicationCode, artifactId);
  const { upload, submitting, progress, error } = useAdminArtifactForm();
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState(false);

  const parsed = parseResourceApplicationCode(resourceApplicationCode);
  const platform = artifact?.platform ?? parsed.platform;
  const platformInfo = ARTIFACT_PLATFORMS.find((item) => item.value === platform);
  const backHref = artifactsExplorerHref(parsed.applicationCode, parsed.platform, parsed.branch);

  if (loading && !artifact) {
    return (
      <section className={formStyles.page}>
        <div className={formStyles.loadingState}>
          <i className="bi bi-arrow-repeat" aria-hidden="true"></i>
          <span>Cargando artefacto...</span>
        </div>
      </section>
    );
  }

  if (loadError || !artifact) {
    return (
      <section className={formStyles.page}>
        <div className={formStyles.loadingState}>
          <i className="bi bi-exclamation-triangle" aria-hidden="true"></i>
          <span>{loadError || "No se encontró el artefacto"}</span>
          <Link className={formStyles.ghostButton} href={backHref} style={{ alignSelf: "center" }}>
            Volver a artefactos
          </Link>
        </div>
      </section>
    );
  }

  const binary = artifact.binaryDetail;

  const handleFileChange = (next: File | null) => {
    setFile(next);
    setUploaded(false);
    setFileError(next ? validateBinary(next, artifact.platform) : null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file || fileError) return;
    const ok = await upload(artifact.resourceApplicationCode, artifact.artifactId, file);
    if (ok) {
      setFile(null);
      setUploaded(true);
      refresh();
    }
  };

  return (
    <section className={formStyles.page}>
      <header className={formStyles.header}>
        <div className={formStyles.headerTop}>
          <div>
            <span className={formStyles.eyebrow}>Administración</span>
            <h1 className={formStyles.title}>
              {artifact.applicationCode} · v{artifact.version}
            </h1>
            <p className={formStyles.subtitle}>
              La identidad del artefacto (aplicación, plataforma, branch y versión) es inmutable. Desde aquí puedes subir o reemplazar su binario.
            </p>
          </div>
          <div className={formStyles.actions}>
            <Link className={formStyles.ghostButton} href={newArtifactHref(artifact.applicationCode, artifact.platform, parsed.branch)}>
              <i className="bi bi-plus-lg" aria-hidden="true"></i>
              Nueva versión
            </Link>
            <Link className={formStyles.ghostButton} href={backHref}>
              <i className="bi bi-arrow-left" aria-hidden="true"></i>
              Volver a artefactos
            </Link>
          </div>
        </div>
      </header>

      <div className={formStyles.layout}>
        <article className={formStyles.formCard}>
          <header className={formStyles.formCardHeader}>
            <div className={formStyles.formCardHeaderGroup}>
              <div className={formStyles.iconBadge}>
                <i className={`bi ${platformInfo?.icon ?? "bi-box-seam"}`} aria-hidden="true"></i>
              </div>
              <div>
                <h2 className={formStyles.formCardTitle}>Artefacto v{artifact.version}</h2>
                <p className={formStyles.formCardSubtitle}>{artifact.resourceApplicationCode}</p>
              </div>
            </div>
            <span className={`${styles.status} ${artifact.enabled ? styles.statusActive : styles.statusPending}`}>
              {artifact.enabled ? "Publicado" : "Pendiente de binario"}
            </span>
          </header>

          <form className={formStyles.form} onSubmit={handleSubmit}>
            {error && (
              <p className={formStyles.alertError} role="alert">
                {error}
              </p>
            )}
            {uploadFailed && !uploaded && !error && !binary && (
              <p className={styles.alertWarning} role="alert">
                El artefacto se creó, pero no se pudo subir el binario. Vuelve a intentarlo.
              </p>
            )}
            {uploaded && (
              <p className={styles.alertSuccess} role="status">
                Binario subido correctamente. El artefacto está habilitado.
              </p>
            )}

            <fieldset className={formStyles.section}>
              <legend className={formStyles.sectionLegend}>Identidad</legend>
              <div className={formStyles.fields}>
                <div className={`${formStyles.field} ${formStyles.fieldHalf}`}>
                  <label className={formStyles.label} htmlFor="applicationCode">applicationCode</label>
                  <input id="applicationCode" className={formStyles.input} value={artifact.applicationCode} disabled />
                </div>
                <div className={`${formStyles.field} ${formStyles.fieldHalf}`}>
                  <label className={formStyles.label} htmlFor="version">version</label>
                  <input id="version" className={formStyles.input} value={artifact.version} disabled />
                </div>
                <div className={`${formStyles.field} ${formStyles.fieldHalf}`}>
                  <label className={formStyles.label} htmlFor="platform">platform</label>
                  <input id="platform" className={formStyles.input} value={platformInfo?.label ?? artifact.platform} disabled />
                </div>
                <div className={`${formStyles.field} ${formStyles.fieldHalf}`}>
                  <label className={formStyles.label} htmlFor="branch">branch</label>
                  <input id="branch" className={formStyles.input} value={branchLabel(artifact.branch)} disabled />
                </div>
                <div className={formStyles.field}>
                  <label className={formStyles.label} htmlFor="artifactId">artifactId</label>
                  <input id="artifactId" className={formStyles.input} value={artifact.artifactId} disabled />
                </div>
              </div>
            </fieldset>

            <fieldset className={formStyles.section}>
              <legend className={formStyles.sectionLegend}>{binary ? "Reemplazar binario" : "Subir binario"}</legend>
              <div className={formStyles.fields}>
                <div className={formStyles.field}>
                  <BinaryDropzone
                    id="binary"
                    platform={artifact.platform}
                    file={file}
                    onChange={handleFileChange}
                    disabled={submitting}
                    progress={submitting ? progress : null}
                  />
                  <span className={formStyles.hint}>
                    {fileError ? (
                      <span className={styles.inlineWarning} role="alert">{fileError}</span>
                    ) : binary ? (
                      <span>El nuevo archivo sustituirá al binario actual de esta versión.</span>
                    ) : (
                      <span>Al subir el binario el artefacto queda habilitado para descarga.</span>
                    )}
                  </span>
                </div>
              </div>
            </fieldset>

            <div className={formStyles.formActions}>
              <Link className={formStyles.ghostButton} href={backHref}>
                Cancelar
              </Link>
              <button className={formStyles.primaryButton} type="submit" disabled={submitting || !file || Boolean(fileError)}>
                <i className={`bi ${submitting ? "bi-hourglass-split" : "bi-cloud-arrow-up"}`} aria-hidden="true"></i>
                {submitting ? `Subiendo ${progress}%` : binary ? "Reemplazar binario" : "Subir binario"}
              </button>
            </div>
          </form>
        </article>

        <aside className={formStyles.sidebar} aria-label="Resumen del artefacto">
          <div className={formStyles.previewCard}>
            <p className={formStyles.previewTitle}>Registro</p>
            <div className={formStyles.metaList} style={{ borderTop: 0, paddingTop: 0 }}>
              <div className={formStyles.metaItem}>
                <span className={formStyles.metaLabel}>Creado</span>
                <span className={formStyles.metaValue}>{formatDate(artifact.created)}</span>
              </div>
              <div className={formStyles.metaItem}>
                <span className={formStyles.metaLabel}>Actualizado</span>
                <span className={formStyles.metaValue}>{formatDate(artifact.updated)}</span>
              </div>
            </div>
          </div>

          <div className={formStyles.previewCard}>
            <p className={formStyles.previewTitle}>Binario actual</p>
            {binary ? (
              <>
                <div className={formStyles.metaList} style={{ borderTop: 0, paddingTop: 0 }}>
                  <div className={formStyles.metaItem}>
                    <span className={formStyles.metaLabel}>Archivo</span>
                    <span className={formStyles.metaValue}>{binary.filename}</span>
                  </div>
                  <div className={formStyles.metaItem}>
                    <span className={formStyles.metaLabel}>Tamaño</span>
                    <span className={formStyles.metaValue}>{formatFileSize(binary.filesize)}</span>
                  </div>
                  <div className={formStyles.metaItem}>
                    <span className={formStyles.metaLabel}>Tipo</span>
                    <span className={formStyles.metaValue}>{binary.type || "—"}</span>
                  </div>
                </div>
                {binary.url && (
                  <a className={styles.downloadLink} href={binary.url} target="_blank" rel="noopener noreferrer">
                    <i className="bi bi-download" aria-hidden="true"></i>
                    Descargar binario
                  </a>
                )}
              </>
            ) : (
              <p className={formStyles.infoText}>Aún no se ha subido ningún binario para esta versión.</p>
            )}
          </div>

          <div className={formStyles.infoCard}>
            <p className={formStyles.infoTitle}>
              <i className="bi bi-info-circle" aria-hidden="true"></i>
              Campos editables
            </p>
            <p className={formStyles.infoText}>
              El backend no permite modificar la versión, plataforma o branch de un artefacto. Para publicar cambios registra una nueva versión.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
