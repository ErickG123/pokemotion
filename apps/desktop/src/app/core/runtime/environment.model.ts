export type RuntimeKind = 'tauri' | 'web';

export type ProbeStatus = 'ready' | 'checking' | 'unavailable';

export interface TauriEnvironmentInfo {
  readonly appVersion: string;
  readonly os: string;
  readonly sqliteReady: boolean;
}

export interface EnvironmentSnapshot {
  readonly runtime: RuntimeKind;
  readonly zoneless: boolean;
  readonly webglSupported: boolean;
  readonly wasmStatus: ProbeStatus;
  readonly wasmDetail: string;
  readonly tauriInfo: TauriEnvironmentInfo | null;
}
