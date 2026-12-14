import { Injectable, signal } from '@angular/core';
import { invoke } from '@tauri-apps/api/core';
import {
  type EnvironmentSnapshot,
  type ProbeStatus,
  type TauriEnvironmentInfo,
} from './environment.model';

declare global {
  interface Window {
    __TAURI_INTERNALS__?: unknown;
  }
}

@Injectable({ providedIn: 'root' })
export class EnvironmentService {
  private readonly snapshotSignal = signal<EnvironmentSnapshot>({
    runtime: this.detectTauriRuntime() ? 'tauri' : 'web',
    zoneless: true,
    webglSupported: this.detectWebGL(),
    wasmStatus: 'checking',
    wasmDetail: '',
    tauriInfo: null,
  });

  readonly snapshot = this.snapshotSignal.asReadonly();

  async initialize(): Promise<void> {
    await Promise.all([this.probeTauriBackend(), this.probeLocalMediaPipeWasm()]);
  }

  async probeLocalMediaPipeWasm(): Promise<void> {
    this.patchSnapshot({ wasmStatus: 'checking', wasmDetail: '' });
    try {
      const response = await fetch('/assets/wasm/mediapipe/vision_wasm_internal.wasm', {
        method: 'HEAD',
      });
      const status: ProbeStatus = response.ok ? 'ready' : 'unavailable';
      this.patchSnapshot({
        wasmStatus: status,
        wasmDetail: response.ok ? 'vision_wasm_internal.wasm' : `HTTP ${response.status}`,
      });
    } catch (error) {
      this.patchSnapshot({
        wasmStatus: 'unavailable',
        wasmDetail: error instanceof Error ? error.message : 'fetch_failed',
      });
    }
  }

  private async probeTauriBackend(): Promise<void> {
    if (!this.detectTauriRuntime()) {
      return;
    }
    try {
      const info = await invoke<TauriEnvironmentInfo>('get_environment_info');
      this.patchSnapshot({ tauriInfo: info });
    } catch {
      this.patchSnapshot({ tauriInfo: null });
    }
  }

  private detectTauriRuntime(): boolean {
    return typeof window !== 'undefined' && typeof window.__TAURI_INTERNALS__ !== 'undefined';
  }

  private detectWebGL(): boolean {
    if (typeof document === 'undefined') {
      return false;
    }
    try {
      const canvas = document.createElement('canvas');
      return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
    } catch {
      return false;
    }
  }

  private patchSnapshot(partial: Partial<EnvironmentSnapshot>): void {
    this.snapshotSignal.update((current) => ({ ...current, ...partial }));
  }
}
