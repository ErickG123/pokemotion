export type CameraConsentState =
  'idle' | 'requesting' | 'active' | 'denied' | 'unavailable' | 'error';

export interface CameraStatusSnapshot {
  readonly state: CameraConsentState;
  readonly activeTrackLabel: string | null;
  readonly errorDetail: string | null;
}
