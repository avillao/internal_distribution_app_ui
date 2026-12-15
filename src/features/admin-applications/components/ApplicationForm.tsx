"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { AdminApplication, AdminApplicationCreateDTO, AdminApplicationUpdateDTO } from "../models/application";
import { useAdminApplicationForm } from "../hooks/useAdminApplicationForm";
import styles from "../styles/admin-application-form.module.css";

interface ApplicationFormProps {
  mode: "create" | "edit";
  application?: AdminApplication | null;
  applicationCode?: string;
}

const APPLICATION_CODE_PATTERN = "^[A-Za-z][A-Za-z\\d_]*$";
const PACKAGE_NAME_PATTERN = "^([A-Za-z][A-Za-z\\d_]*\\.)+[A-Za-z][A-Za-z\\d_]*$";
const NAME_PATTERN = "^[\\w ]+$";
const DESCRIPTION_MAX = 255;

function formatDate(value?: string) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("es-ES");
  } catch {
    return value;
  }
}

export default function ApplicationForm({ mode, application, applicationCode }: ApplicationFormProps) {
  const router = useRouter();
  const { create, update, submitting, error } = useAdminApplicationForm();

  const [createValues, setCreateValues] = useState<AdminApplicationCreateDTO>({
    applicationCode: "",
    name: "",
    description: "",
    packageName: "",
  });

  const [editValues, setEditValues] = useState<AdminApplicationUpdateDTO>({
    name: "",
    description: "",
    enabled: true,
  });

  useEffect(() => {
    if (mode === "edit" && application) {
      setEditValues({
        name: application.name,
        description: application.description ?? "",
        enabled: application.enabled,
      });
    }
  }, [mode, application]);

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = await create(createValues);
    if (ok) {
      router.push("/dashboard/admin/aplicaciones");
      router.refresh();
    }
  };

  const handleUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = applicationCode || application?.applicationCode;
    if (!code) return;
    const payload: AdminApplicationUpdateDTO = {
      name: editValues.name?.trim() || undefined,
      description: editValues.description?.trim() || undefined,
      enabled: editValues.enabled,
    };
    const ok = await update(code, payload);
    if (ok) {
      router.push("/dashboard/admin/aplicaciones");
      router.refresh();
    }
  };

  const isCreate = mode === "create";
  const previewName = isCreate ? createValues.name : editValues.name || application?.name;
  const previewCode = isCreate ? createValues.applicationCode : application?.applicationCode || applicationCode;
  const previewPackage = isCreate ? createValues.packageName : application?.packageName;
  const previewEnabled = isCreate ? null : editValues.enabled;
  const descriptionValue = isCreate ? createValues.description ?? "" : editValues.description ?? "";

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <div>
            <span className={styles.eyebrow}>Administración</span>
            <h1 className={styles.title}>{isCreate ? "Nueva aplicación" : "Editar aplicación"}</h1>
            <p className={styles.subtitle}>
              {isCreate
                ? "Registra una nueva aplicación interna. Los campos corresponden a ApplicationCreateDTO."
                : "Actualiza los campos permitidos por ApplicationUpdateDTO. El código y el paquete no se modifican."}
            </p>
          </div>
          <div className={styles.actions}>
            <Link className={styles.ghostButton} href="/dashboard/admin/aplicaciones">
              <i className="bi bi-arrow-left" aria-hidden="true"></i>
              Volver al listado
            </Link>
          </div>
        </div>
      </header>

      <div className={styles.layout}>
        <article className={styles.formCard}>
          <header className={styles.formCardHeader}>
            <div className={styles.formCardHeaderGroup}>
              <div className={styles.iconBadge}>
                <i className={`bi ${isCreate ? "bi-plus-square" : "bi-pencil-square"}`} aria-hidden="true"></i>
              </div>
              <div>
                <h2 className={styles.formCardTitle}>
                  {isCreate ? "Datos de la aplicación" : application?.name || "Datos de la aplicación"}
                </h2>
                <p className={styles.formCardSubtitle}>
                  {isCreate ? "applicationCode · packageName · name · description" : previewCode || "—"}
                </p>
              </div>
            </div>
          </header>

          <form className={styles.form} onSubmit={isCreate ? handleCreate : handleUpdate}>
            {error && (
              <p className={styles.alertError} role="alert">
                {error}
              </p>
            )}

            {isCreate ? (
              <>
                <fieldset className={styles.section}>
                  <legend className={styles.sectionLegend}>Identidad</legend>
                  <div className={styles.fields}>
                    <div className={`${styles.field} ${styles.fieldHalf}`}>
                      <label className={styles.label} htmlFor="applicationCode">
                        applicationCode <span className={styles.required}>*</span>
                      </label>
                      <input
                        id="applicationCode"
                        className={styles.input}
                        required
                        pattern={APPLICATION_CODE_PATTERN}
                        title="Debe iniciar con letra; solo letras, números y guion bajo"
                        placeholder="inventory_service"
                        autoComplete="off"
                        value={createValues.applicationCode}
                        onChange={(event) => setCreateValues((prev) => ({ ...prev, applicationCode: event.target.value.toLowerCase() }))}
                      />
                      <span className={styles.hint}>Letras, números y guion bajo. Debe iniciar con letra.</span>
                    </div>
                    <div className={`${styles.field} ${styles.fieldHalf}`}>
                      <label className={styles.label} htmlFor="packageName">
                        packageName <span className={styles.required}>*</span>
                      </label>
                      <input
                        id="packageName"
                        className={styles.input}
                        required
                        pattern={PACKAGE_NAME_PATTERN}
                        title="Formato de paquete, por ejemplo com.empresa.aplicacion"
                        placeholder="com.empresa.aplicacion"
                        autoComplete="off"
                        value={createValues.packageName}
                        onChange={(event) => setCreateValues((prev) => ({ ...prev, packageName: event.target.value }))}
                      />
                      <span className={styles.hint}>Formato de paquete separado por puntos.</span>
                    </div>
                  </div>
                </fieldset>

                <fieldset className={styles.section}>
                  <legend className={styles.sectionLegend}>Información</legend>
                  <div className={styles.fields}>
                    <div className={styles.field}>
                      <label className={styles.label} htmlFor="name">
                        name <span className={styles.required}>*</span>
                      </label>
                      <input
                        id="name"
                        className={styles.input}
                        required
                        pattern={NAME_PATTERN}
                        title="Solo letras, números, espacios y guion bajo"
                        placeholder="Internal Distribution"
                        autoComplete="off"
                        value={createValues.name}
                        onChange={(event) => setCreateValues((prev) => ({ ...prev, name: event.target.value }))}
                      />
                      <span className={styles.hint}>Nombre visible en el catálogo.</span>
                    </div>
                    <div className={styles.field}>
                      <label className={styles.label} htmlFor="description">
                        description <span className={styles.required}>*</span>
                      </label>
                      <textarea
                        id="description"
                        className={styles.textarea}
                        required
                        minLength={10}
                        maxLength={DESCRIPTION_MAX}
                        placeholder="Servicio interno para distribuir aplicaciones"
                        value={createValues.description}
                        onChange={(event) => setCreateValues((prev) => ({ ...prev, description: event.target.value }))}
                      />
                      <span className={styles.hint}>
                        <span>Entre 10 y {DESCRIPTION_MAX} caracteres.</span>
                        <span className={styles.counter}>{descriptionValue.length}/{DESCRIPTION_MAX}</span>
                      </span>
                    </div>
                  </div>
                </fieldset>
              </>
            ) : (
              <>
                <fieldset className={styles.section}>
                  <legend className={styles.sectionLegend}>Identidad</legend>
                  <div className={styles.fields}>
                    <div className={`${styles.field} ${styles.fieldHalf}`}>
                      <label className={styles.label} htmlFor="appCode">applicationCode</label>
                      <input
                        id="appCode"
                        className={styles.input}
                        value={application?.applicationCode || applicationCode || ""}
                        disabled
                      />
                      <span className={styles.hint}>Identificador inmutable.</span>
                    </div>
                    <div className={`${styles.field} ${styles.fieldHalf}`}>
                      <label className={styles.label} htmlFor="appPackage">packageName</label>
                      <input
                        id="appPackage"
                        className={styles.input}
                        value={application?.packageName || ""}
                        disabled
                      />
                      <span className={styles.hint}>Definido al crear la aplicación.</span>
                    </div>
                  </div>
                </fieldset>

                <fieldset className={styles.section}>
                  <legend className={styles.sectionLegend}>Información</legend>
                  <div className={styles.fields}>
                    <div className={styles.field}>
                      <label className={styles.label} htmlFor="nameEdit">name</label>
                      <input
                        id="nameEdit"
                        className={styles.input}
                        pattern={NAME_PATTERN}
                        title="Solo letras, números, espacios y guion bajo"
                        autoComplete="off"
                        value={editValues.name || ""}
                        onChange={(event) => setEditValues((prev) => ({ ...prev, name: event.target.value }))}
                      />
                      <span className={styles.hint}>Nombre visible en el catálogo.</span>
                    </div>
                    <div className={styles.field}>
                      <label className={styles.label} htmlFor="descriptionEdit">description</label>
                      <textarea
                        id="descriptionEdit"
                        className={styles.textarea}
                        minLength={10}
                        maxLength={DESCRIPTION_MAX}
                        value={editValues.description || ""}
                        onChange={(event) => setEditValues((prev) => ({ ...prev, description: event.target.value }))}
                      />
                      <span className={styles.hint}>
                        <span>Opcional. Entre 10 y {DESCRIPTION_MAX} caracteres si se envía.</span>
                        <span className={styles.counter}>{descriptionValue.length}/{DESCRIPTION_MAX}</span>
                      </span>
                    </div>
                  </div>
                </fieldset>

                <fieldset className={styles.section}>
                  <legend className={styles.sectionLegend}>Disponibilidad</legend>
                  <div className={styles.switchRow}>
                    <span className={styles.switchLabel}>
                      <span className={styles.switchTitle}>Aplicación habilitada</span>
                      <span className={styles.switchHint}>
                        Al deshabilitarla no se expondrá en el catálogo de usuarios.
                      </span>
                    </span>
                    <label className={styles.switch} htmlFor="enabled">
                      <input
                        id="enabled"
                        type="checkbox"
                        role="switch"
                        aria-label="Aplicación habilitada"
                        checked={Boolean(editValues.enabled)}
                        onChange={(event) => setEditValues((prev) => ({ ...prev, enabled: event.target.checked }))}
                      />
                      <span className={styles.switchTrack} aria-hidden="true"></span>
                    </label>
                  </div>
                </fieldset>
              </>
            )}

            <div className={styles.formActions}>
              <Link className={styles.ghostButton} href="/dashboard/admin/aplicaciones">
                Cancelar
              </Link>
              <button className={styles.primaryButton} type="submit" disabled={submitting}>
                <i className={`bi ${submitting ? "bi-hourglass-split" : "bi-check-lg"}`} aria-hidden="true"></i>
                {submitting ? "Guardando..." : isCreate ? "Crear aplicación" : "Guardar cambios"}
              </button>
            </div>
          </form>
        </article>

        <aside className={styles.sidebar} aria-label="Resumen de la aplicación">
          <div className={styles.previewCard}>
            <p className={styles.previewTitle}>{isCreate ? "Vista previa" : "Registro"}</p>
            <div className={styles.previewHeader}>
              <div className={styles.previewIcon}>
                <i className="bi bi-grid-1x2" aria-hidden="true"></i>
              </div>
              <div style={{ minWidth: 0 }}>
                <p className={styles.previewName}>{previewName || "Sin nombre"}</p>
                <p className={styles.previewCode}>{previewCode || "application_code"}</p>
              </div>
            </div>
            {previewEnabled === null ? (
              <span className={`${styles.previewStatus} ${styles.previewStatusInactive}`}>Nueva</span>
            ) : (
              <span className={`${styles.previewStatus} ${previewEnabled ? styles.previewStatusActive : styles.previewStatusInactive}`}>
                {previewEnabled ? "Habilitada" : "Deshabilitada"}
              </span>
            )}
            <div className={styles.metaList}>
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>packageName</span>
                <span className={styles.metaValue}>{previewPackage || "—"}</span>
              </div>
              {!isCreate && (
                <>
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>Creado</span>
                    <span className={styles.metaValue}>{formatDate(application?.created)}</span>
                  </div>
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>Actualizado</span>
                    <span className={styles.metaValue}>{formatDate(application?.updated)}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className={styles.infoCard}>
            <p className={styles.infoTitle}>
              <i className="bi bi-info-circle" aria-hidden="true"></i>
              {isCreate ? "Sobre los campos" : "Campos editables"}
            </p>
            <p className={styles.infoText}>
              {isCreate
                ? "applicationCode y packageName serán la identidad de la aplicación. name y description se mostrarán a los usuarios."
                : "Solo name, description y enabled pueden modificarse; el backend rechaza otros cambios."}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
