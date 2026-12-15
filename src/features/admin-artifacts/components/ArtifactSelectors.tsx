"use client";

import { ARTIFACT_BRANCHES, ARTIFACT_PLATFORMS, type ArtifactBranch, type ArtifactPlatform } from "../models/artifact";
import styles from "../styles/admin-artifacts.module.css";

interface SegmentedProps<T extends string> {
  name: string;
  label: string;
  value: T;
  onChange: (value: T) => void;
  fullWidth?: boolean;
}

export function PlatformSelector({ name, label, value, onChange, fullWidth }: SegmentedProps<ArtifactPlatform>) {
  return (
    <div className={`${styles.segmented} ${fullWidth ? styles.segmentedFull : ""}`} role="radiogroup" aria-label={label}>
      {ARTIFACT_PLATFORMS.map((platform) => (
        <label key={platform.value} className={`${styles.segment} ${value === platform.value ? styles.segmentActive : ""}`}>
          <input
            type="radio"
            name={name}
            value={platform.value}
            checked={value === platform.value}
            onChange={() => onChange(platform.value)}
          />
          <i className={`bi ${platform.icon}`} aria-hidden="true"></i>
          {platform.label}
        </label>
      ))}
    </div>
  );
}

export function BranchSelector({ name, label, value, onChange, fullWidth }: SegmentedProps<ArtifactBranch>) {
  return (
    <div className={`${styles.segmented} ${fullWidth ? styles.segmentedFull : ""}`} role="radiogroup" aria-label={label}>
      {ARTIFACT_BRANCHES.map((branch) => (
        <label key={branch.value} className={`${styles.segment} ${value === branch.value ? styles.segmentActive : ""}`}>
          <input
            type="radio"
            name={name}
            value={branch.value}
            checked={value === branch.value}
            onChange={() => onChange(branch.value)}
          />
          {branch.label}
        </label>
      ))}
    </div>
  );
}
