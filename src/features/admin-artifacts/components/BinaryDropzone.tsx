"use client";

import { useRef, useState } from "react";
import { ARTIFACT_PLATFORMS, type ArtifactPlatform } from "../models/artifact";
import { formatFileSize } from "./format";
import styles from "../styles/admin-artifacts.module.css";

// Mirrors spring.servlet.multipart.max-file-size in the BFF.
export const MAX_BINARY_SIZE = 200 * 1024 * 1024;

interface BinaryDropzoneProps {
  id: string;
  platform: ArtifactPlatform;
  file: File | null;
  onChange: (file: File | null) => void;
  disabled?: boolean;
  progress?: number | null;
}

export function validateBinary(file: File, platform: ArtifactPlatform) {
  const extension = ARTIFACT_PLATFORMS.find((item) => item.value === platform)?.extension ?? "";
  if (!file.name.toLowerCase().endsWith(extension)) return `El binario para esta plataforma debe ser ${extension}.`;
  if (file.size === 0) return "El archivo está vacío.";
  if (file.size > MAX_BINARY_SIZE) return `El archivo supera el máximo de ${formatFileSize(MAX_BINARY_SIZE)}.`;
  return null;
}

export default function BinaryDropzone({ id, platform, file, onChange, disabled, progress }: BinaryDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const extension = ARTIFACT_PLATFORMS.find((item) => item.value === platform)?.extension ?? "";

  const select = (next: File | null) => {
    onChange(next);
    if (!next && inputRef.current) inputRef.current.value = "";
  };

  return (
    <>
      <label
        htmlFor={id}
        className={`${styles.dropzone} ${dragging ? styles.dropzoneActive : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!disabled && event.dataTransfer.files[0]) select(event.dataTransfer.files[0]);
        }}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={extension}
          disabled={disabled}
          onChange={(event) => select(event.target.files?.[0] ?? null)}
        />
        <span className={styles.dropzoneIcon}>
          <i className={`bi ${file ? "bi-file-earmark-zip" : "bi-cloud-arrow-up"}`} aria-hidden="true"></i>
        </span>
        <span className={styles.dropzoneText}>
          <span className={styles.dropzoneTitle}>{file ? file.name : `Selecciona o arrastra el archivo ${extension}`}</span>
          <span className={styles.dropzoneHint}>
            {file ? formatFileSize(file.size) : `Máximo ${formatFileSize(MAX_BINARY_SIZE)}.`}
          </span>
        </span>
        {file && !disabled && (
          <button
            type="button"
            className={styles.clearButton}
            aria-label="Quitar archivo"
            onClick={(event) => {
              event.preventDefault();
              select(null);
            }}
          >
            <i className="bi bi-x-lg" aria-hidden="true"></i>
          </button>
        )}
      </label>
      {progress !== null && progress !== undefined && (
        <div className={styles.progress} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <div className={styles.progressBar} style={{ width: `${progress}%` }}></div>
        </div>
      )}
    </>
  );
}
