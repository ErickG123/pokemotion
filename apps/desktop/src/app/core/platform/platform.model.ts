import { type TauriEnvironmentInfo } from '../runtime/environment.model';

export interface IpcErrorPayload {
  code: string;
  message: string;
  recoverable: boolean;
  correlationId: string;
}

export class PlatformError extends Error {
  readonly code: string;
  readonly recoverable: boolean;
  readonly correlationId: string;

  constructor(payload: IpcErrorPayload) {
    super(payload.message);
    this.name = 'PlatformError';
    this.code = payload.code;
    this.recoverable = payload.recoverable;
    this.correlationId = payload.correlationId;
  }
}

export interface SaveSlotRecord {
  slotId: string;
  schemaVersion: number;
  payloadJson: string;
  checksumSha256: string;
  updatedAt: string;
}

export interface SaveSlotSummary {
  slotId: string;
  schemaVersion: number;
  checksumSha256: string;
  updatedAt: string;
}

export interface PreferenceRecord {
  prefKey: string;
  payloadJson: string;
  checksumSha256: string;
  updatedAt: string;
}

export interface DiagnosticLogEntry {
  timestampEpochMs: number;
  level: 'debug' | 'info' | 'warn' | 'error';
  target: string;
  correlationId: string;
  message: string;
}

export interface DesktopDiagnosticsSnapshot {
  appVersion: string;
  os: string;
  arch: string;
  sqliteReady: boolean;
  schemaVersion: number;
  saveCount: number;
  preferenceCount: number;
  logs: DiagnosticLogEntry[];
}

export interface BackupBundle {
  formatVersion: number;
  exportedAtEpochMs: number;
  checksumSha256: string;
  saves: SaveSlotRecord[];
  preferences: PreferenceRecord[];
}

export interface BackupRestoreSummary {
  restoredSaves: number;
  restoredPreferences: number;
}

export interface LocalAssetCheckResult {
  relativePath: string;
  exists: boolean;
  sizeBytes: number;
}

export type PlatformEnvironmentInfo = TauriEnvironmentInfo;
