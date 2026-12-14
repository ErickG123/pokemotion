import { Injectable, inject, signal } from '@angular/core';
import { PlatformService } from '../platform/platform.service';
import { type EnvironmentSnapshot, type ProbeStatus } from './environment.model';

@Injectable({ providedIn: 'root' })
export class EnvironmentService {
  private readonly platform = inject(PlatformService);

  private readonly snapshotSignal = signal<EnvironmentSnapshot>({
    runtime: this.platform.isTauriDesktop() ? 'tauri' : 'web',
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
    if (!this.platform.isTauriDesktop()) {
      return;
    }
    try {
      const info = await this.platform.getEnvironmentInfo();
      this.patchSnapshot({ tauriInfo: info });
    } catch {
      this.patchSnapshot({ tauriInfo: null });
    }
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
