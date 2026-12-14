import { Injectable } from '@angular/core';
import { invoke } from '@tauri-apps/api/core';
import {
  type BackupBundle,
  type BackupRestoreSummary,
  type DesktopDiagnosticsSnapshot,
  type IpcErrorPayload,
  type LocalAssetCheckResult,
  type PlatformEnvironmentInfo,
  PlatformError,
  type PreferenceRecord,
  type SaveSlotRecord,
  type SaveSlotSummary,
} from './platform.model';

declare global {
  interface Window {
    __TAURI_INTERNALS__?: unknown;
  }
}

const WEB_SAVE_PREFIX = 'pokemotion.web_save.';
const WEB_PREF_PREFIX = 'pokemotion.web_pref.';

@Injectable({ providedIn: 'root' })
export class PlatformService {
  isTauriDesktop(): boolean {
    return typeof window !== 'undefined' && typeof window.__TAURI_INTERNALS__ !== 'undefined';
  }

  async getEnvironmentInfo(): Promise<PlatformEnvironmentInfo | null> {
    if (!this.isTauriDesktop()) {
      return null;
    }
    return this.invokeCommand<PlatformEnvironmentInfo>('get_environment_info');
  }

  async exitApp(): Promise<void> {
    if (!this.isTauriDesktop()) {
      return;
    }
    await this.invokeCommand<void>('exit_app');
  }

  async saveGameSlot(
    slotId: string,
    schemaVersion: number,
    payloadJson: string,
  ): Promise<SaveSlotRecord> {
    if (this.isTauriDesktop()) {
      return this.invokeCommand<SaveSlotRecord>('save_game_slot', {
        slotId,
        schemaVersion,
        payloadJson,
      });
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(`${WEB_SAVE_PREFIX}${slotId}`, payloadJson);
    }
    return {
      slotId,
      schemaVersion,
      payloadJson,
      checksumSha256: 'web-local-storage',
      updatedAt: new Date().toISOString(),
    };
  }

  async loadGameSlot(slotId: string): Promise<SaveSlotRecord | null> {
    if (this.isTauriDesktop()) {
      return this.invokeCommand<SaveSlotRecord | null>('load_game_slot', { slotId });
    }
    if (typeof localStorage === 'undefined') {
      return null;
    }
    const payloadJson = localStorage.getItem(`${WEB_SAVE_PREFIX}${slotId}`);
    if (!payloadJson) {
      return null;
    }
    return {
      slotId,
      schemaVersion: 1,
      payloadJson,
      checksumSha256: 'web-local-storage',
      updatedAt: new Date().toISOString(),
    };
  }

  async listGameSlots(): Promise<SaveSlotSummary[]> {
    if (this.isTauriDesktop()) {
      return this.invokeCommand<SaveSlotSummary[]>('list_game_slots');
    }
    if (typeof localStorage === 'undefined') {
      return [];
    }
    const summaries: SaveSlotSummary[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key?.startsWith(WEB_SAVE_PREFIX)) {
        const slotId = key.slice(WEB_SAVE_PREFIX.length);
        summaries.push({
          slotId,
          schemaVersion: 1,
          checksumSha256: 'web-local-storage',
          updatedAt: new Date().toISOString(),
        });
      }
    }
    return summaries;
  }

  async deleteGameSlot(slotId: string): Promise<boolean> {
    if (this.isTauriDesktop()) {
      return this.invokeCommand<boolean>('delete_game_slot', { slotId });
    }
    if (typeof localStorage === 'undefined') {
      return false;
    }
    const existed = localStorage.getItem(`${WEB_SAVE_PREFIX}${slotId}`) !== null;
    localStorage.removeItem(`${WEB_SAVE_PREFIX}${slotId}`);
    return existed;
  }

  async savePreference(prefKey: string, payloadJson: string): Promise<void> {
    if (this.isTauriDesktop()) {
      await this.invokeCommand<PreferenceRecord>('save_preference', { prefKey, payloadJson });
      return;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(`${WEB_PREF_PREFIX}${prefKey}`, payloadJson);
    }
  }

  async loadPreference(prefKey: string): Promise<string | null> {
    if (this.isTauriDesktop()) {
      const record = await this.invokeCommand<PreferenceRecord | null>('load_preference', {
        prefKey,
      });
      return record?.payloadJson ?? null;
    }
    if (typeof localStorage === 'undefined') {
      return null;
    }
    return localStorage.getItem(`${WEB_PREF_PREFIX}${prefKey}`);
  }

  async exportBackupBundle(): Promise<BackupBundle | null> {
    if (!this.isTauriDesktop()) {
      return null;
    }
    return this.invokeCommand<BackupBundle>('export_backup_bundle');
  }

  async importBackupBundle(bundle: BackupBundle): Promise<BackupRestoreSummary | null> {
    if (!this.isTauriDesktop()) {
      return null;
    }
    return this.invokeCommand<BackupRestoreSummary>('import_backup_bundle', { bundle });
  }

  async getDesktopDiagnostics(): Promise<DesktopDiagnosticsSnapshot | null> {
    if (!this.isTauriDesktop()) {
      return null;
    }
    return this.invokeCommand<DesktopDiagnosticsSnapshot>('get_desktop_diagnostics');
  }

  async clearDesktopLogs(): Promise<void> {
    if (!this.isTauriDesktop()) {
      return;
    }
    await this.invokeCommand<void>('clear_desktop_logs');
  }

  async verifyLocalAssets(relativePaths: string[]): Promise<LocalAssetCheckResult[]> {
    if (!this.isTauriDesktop()) {
      return [];
    }
    return this.invokeCommand<LocalAssetCheckResult[]>('verify_local_assets', { relativePaths });
  }

  private async invokeCommand<T>(command: string, args?: Record<string, unknown>): Promise<T> {
    try {
      return await invoke<T>(command, args);
    } catch (error) {
      throw this.normalizeIpcError(error);
    }
  }

  private normalizeIpcError(error: unknown): PlatformError {
    if (typeof error === 'object' && error !== null && 'code' in error && 'message' in error) {
      return new PlatformError(error as IpcErrorPayload);
    }
    if (typeof error === 'string') {
      try {
        const parsed = JSON.parse(error) as Partial<IpcErrorPayload>;
        if (parsed.code && parsed.message) {
          return new PlatformError({
            code: parsed.code,
            message: parsed.message,
            recoverable: parsed.recoverable ?? true,
            correlationId: parsed.correlationId ?? 'unknown',
          });
        }
      } catch {
        // Plain string error from Tauri runtime.
      }
      return new PlatformError({
        code: 'IPC_ERROR',
        message: error,
        recoverable: true,
        correlationId: 'unknown',
      });
    }
    return new PlatformError({
      code: 'IPC_ERROR',
      message: error instanceof Error ? error.message : 'Unknown IPC error',
      recoverable: true,
      correlationId: 'unknown',
    });
  }
}
