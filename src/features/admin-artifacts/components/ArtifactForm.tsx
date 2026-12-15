"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAdminApplications } from "@/features/admin-applications/hooks/useAdminApplications";
import formStyles from "@/features/admin-applications/styles/admin-application-form.module.css";
import {
  ARTIFACT_PLATFORMS,
  buildResourceApplicationCode,
  compareVersions,
  type ArtifactBranch,
  type ArtifactPlatform,
} from "../models/artifact";
import { useAdminArtifacts } from "../hooks/useAdminArtifacts";
import { useAdminArtifactForm } from "../hooks/useAdminArtifactForm";
import { BranchSelector, PlatformSelector } from "./ArtifactSelectors";
import BinaryDropzone, { validateBinary } from "./BinaryDropzone";
import { branchLabel, formatFileSize } from "./format";
import { artifactDetailHref, artifactsExplorerHref } from "./routes";
import styles from "../styles/admin-artifacts.module.css";

interface ArtifactFormProps {
  initialApplicationCode?: string;
  initialPlatform?: ArtifactPlatform;
  initialBranch?: ArtifactBranch;
}

const VERSION_PATTERN = "^(\\d+\\.){1,2}\\d+$";
const VERSION_REGEX = new RegExp(VERSION_PATTERN);

export default function ArtifactForm({ initialApplicationCode = "", initialPlatform = "android", initialBranch = "qa" }: ArtifactFormProps) {
  const router = useRouter();
  const { applications, loading: loadingApplications, error: applicationsError } = useAdminApplications();
  const { create, step, submitting, progress, error } = useAdminArtifactForm();

  const [applicationCode, setApplicationCode] = useState(initialApplicationCode);
  const [platform, setPlatform] = useState<ArtifactPlatform>(initialPlatform);
  const [branch, setBranch] = useState<ArtifactBranch>(initialBranch);
  const [version, setVersion] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const resourceApplicationCode = applicationCode ? buildResourceApplicationCode(applicationCode, platform, branch) : null;
  const { latestVersion, loading: loadingLatest } = useAdminArtifacts(resourceApplicationCode);

  const versionIsValid = VERSION_REGEX.test(version);
  const versionNotGreater = versionIsValid && latestVersion !== null && compareVersions(version, latestVersion) <= 0;
  const selectedApplication = applications.find((app) => app.applicationCode === applicationCode);
  const platformInfo = ARTIFACT_PLATFORMS.find((item) => item.value === platform);

  const handlePlatformChange = (next: ArtifactPlatform) => {
    setPlatform(next);
    // The previously selected binary belongs to the other platform.
    setFile(null);
    setFileError(null);
  };

  const handleFileChange = (next: File | null) => {
    setFile(next);
    setFileError(next ? validateBinary(next, platform) : null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!applicationCode || versionNotGreater || fileError) return;
    const result = await create({ applicationCode, version, platform, branch }, file);
    if (!result.ok) return;
    if (!result.artifactId) {
      router.push(artifactsExplorerHref(applicationCode, platform, branch));
      return;
    }
    const query = file && !result.uploaded ? "?upload=failed" : "";
    router.push(`${artifactDetailHref(result.resourceApplicationCode, result.artifactId)}${query}`);
  };

  const submitLabel =
    step === "creating" ? "Creando..." : step === "uploading" ? `Subiendo binario ${progress}%` : file ? "Crear y subir binario" : "Crear artefacto";

  return (
    <section className={formStyles.page}>
      <header className={formStyles.header}>
        <div className={formStyles.headerTop}>
          <div>
            <span className={formStyles.eyebrow}>Administración</span>
            <h1 className={formStyles.title}>Nuevo artefacto</h1>
            <p className={formStyles.subtitle}>
              Registra una nueva versión de una aplicación para una plataforma y un branch. El artefacto queda pendiente hasta que se sube su binario.
            </p>
          </div>
          <div className={formStyles.actions}>
            <Link className={formStyles.ghostButton} href={artifactsExplorerHref(applicationCode, platform, branch)}>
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
                <i className="bi bi-box-seam" aria-hidden="true"></i>
              </div>
              <div>
                <h2 className={formStyles.formCardTitle}>Datos del artefacto</h2>
                <p className={formStyles.formCardSubtitle}>applicationCode · platform · branch · version</p>
              </div>
            </div>
          </header>

          <form className={formStyles.form} onSubmit={handleSubmit}>
            {(error || applicationsError) && (
              <p className={formStyles.alertError} role="alert">
                {error || applicationsError}
              </p>
            )}

            <fieldset className={formStyles.section}>
              <legend className={formStyles.sectionLegend}>Destino</legend>
              <div className={formStyles.fields}>
                <div className={formStyles.field}>
                  <label className={formStyles.label} htmlFor="applicationCode">
                    Aplicación <span className={formStyles.required}>*</span>
                  </label>
                  <select
                    id="applicationCode"
                    className={styles.select}
                    required
                    disabled={loadingApplications || submitting}
                    value={applicationCode}
                    onChange={(event) => setApplicationCode(event.target.value)}
                  >
                    <option value="">{loadingApplications ? "Cargando aplicaciones..." : "Selecciona una aplicación"}</option>
                    {applications.map((app) => (
                      <option key={app.applicationCode} value={app.applicationCode}>
                        {app.name} ({app.applicationCode}){app.enabled ? "" : " · deshabilitada"}
                      </option>
                    ))}
                  </select>
                  <span className={formStyles.hint}>
                    {selectedApplication && !selectedApplication.enabled
                      ? "La aplicación está deshabilitada: el artefacto no será visible en el catálogo hasta habilitarla."
                      : "Aplicación a la que pertenece la versión."}
                  </span>
                </div>
                <div className={`${formStyles.field} ${formStyles.fieldHalf}`}>
                  <span className={formStyles.label}>
                    Plataforma <span className={formStyles.required}>*</span>
                  </span>
                  <PlatformSelector name="platform" label="Plataforma" value={platform} onChange={handlePlatformChange} fullWidth />
                </div>
                <div className={`${formStyles.field} ${formStyles.fieldHalf}`}>
                  <span className={formStyles.label}>
                    Branch <span className={formStyles.required}>*</span>
                  </span>
                  <BranchSelector name="branch" label="Branch" value={branch} onChange={setBranch} fullWidth />
                </div>
              </div>
            </fieldset>

            <fieldset className={formStyles.section}>
              <legend className={formStyles.sectionLegend}>Versión</legend>
              <div className={formStyles.fields}>
                <div className={formStyles.field}>
                  <label className={formStyles.label} htmlFor="version">
                    version <span className={formStyles.required}>*</span>
                  </label>
                  <input
                    id="version"
                    className={formStyles.input}
                    required
                    pattern={VERSION_PATTERN}
                    title="Formato numérico: 1.0 o 1.0.0"
                    placeholder={latestVersion ? `Mayor que ${latestVersion}` : "1.0.0"}
                    autoComplete="off"
                    disabled={submitting}
                    value={version}
                    aria-invalid={versionNotGreater || undefined}
                    onChange={(event) => setVersion(event.target.value.trim())}
                  />
                  <span className={formStyles.hint}>
                    {versionNotGreater ? (
                      <span className={styles.inlineWarning}>
                        Debe ser mayor que la última versión registrada ({latestVersion}).
                      </span>
                    ) : (
                      <span>Formato 1.0 o 1.0.0. Debe ser mayor que la última versión del mismo branch y plataforma.</span>
                    )}
                  </span>
                </div>
              </div>
            </fieldset>

            <fieldset className={formStyles.section}>
              <legend className={formStyles.sectionLegend}>Binario (opcional)</legend>
              <div className={formStyles.fields}>
                <div className={formStyles.field}>
                  <BinaryDropzone
                    id="binary"
                    platform={platform}
                    file={file}
                    onChange={handleFileChange}
                    disabled={submitting}
                    progress={step === "uploading" ? progress : null}
                  />
                  <span className={formStyles.hint}>
                    {fileError ? (
                      <span className={styles.inlineWarning} role="alert">{fileError}</span>
                    ) : (
                      <span>Puedes subirlo ahora o más tarde desde el detalle del artefacto. Al subirlo, el artefacto queda habilitado.</span>
                    )}
                  </span>
                </div>
              </div>
            </fieldset>

            <div className={formStyles.formActions}>
              <Link className={formStyles.ghostButton} href={artifactsExplorerHref(applicationCode, platform, branch)}>
                Cancelar
              </Link>
              <button
                className={formStyles.primaryButton}
                type="submit"
                disabled={submitting || !applicationCode || versionNotGreater || Boolean(fileError)}
              >
                <i className={`bi ${submitting ? "bi-hourglass-split" : "bi-check-lg"}`} aria-hidden="true"></i>
                {submitLabel}
              </button>
            </div>
          </form>
        </article>

        <aside className={formStyles.sidebar} aria-label="Resumen del artefacto">
          <div className={formStyles.previewCard}>
            <p className={formStyles.previewTitle}>Vista previa</p>
            <div className={formStyles.previewHeader}>
              <div className={formStyles.previewIcon}>
                <i className={`bi ${platformInfo?.icon ?? "bi-box-seam"}`} aria-hidden="true"></i>
              </div>
              <div style={{ minWidth: 0 }}>
                <p className={formStyles.previewName}>{selectedApplication?.name || "Sin aplicación"}</p>
                <p className={formStyles.previewCode}>{version || "0.0.0"}</p>
              </div>
            </div>
            <span className={`${styles.status} ${styles.statusPending}`}>{file ? "Se publicará" : "Pendiente de binario"}</span>
            <div className={formStyles.metaList}>
              <div className={formStyles.metaItem}>
                <span className={formStyles.metaLabel}>resourceApplicationCode</span>
                <span className={formStyles.metaValue}>{resourceApplicationCode || "—"}</span>
              </div>
              <div className={formStyles.metaItem}>
                <span className={formStyles.metaLabel}>Última versión ({branchLabel(branch)})</span>
                <span className={formStyles.metaValue}>
                  {!resourceApplicationCode ? "—" : loadingLatest ? "Consultando..." : latestVersion || "Sin versiones"}
                </span>
              </div>
              <div className={formStyles.metaItem}>
                <span className={formStyles.metaLabel}>Binario</span>
                <span className={formStyles.metaValue}>{file ? `${file.name} · ${formatFileSize(file.size)}` : "—"}</span>
              </div>
            </div>
          </div>

          <div className={formStyles.infoCard}>
            <p className={formStyles.infoTitle}>
              <i className="bi bi-info-circle" aria-hidden="true"></i>
              Ciclo del artefacto
            </p>
            <p className={formStyles.infoText}>
              El artefacto se crea deshabilitado. Al subir el binario ({platformInfo?.extension}) se habilita y queda disponible para descarga
              a los usuarios con permiso sobre el branch.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
