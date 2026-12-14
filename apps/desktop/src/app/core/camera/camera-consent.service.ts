import { Injectable, signal } from '@angular/core';
import { type CameraConsentState, type CameraStatusSnapshot } from './camera-consent.model';

@Injectable({ providedIn: 'root' })
export class CameraConsentService {
  private activeStream: MediaStream | null = null;

  private readonly statusSignal = signal<CameraStatusSnapshot>({
    state: 'idle',
    activeTrackLabel: null,
    errorDetail: null,
  });

  readonly status = this.statusSignal.asReadonly();

  async requestCameraWithConsent(): Promise<MediaStream | null> {
    this.stopCamera();

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      this.setState('unavailable', null, 'navigator.mediaDevices.getUserMedia unavailable');
      return null;
    }

    this.setState('requesting', null, null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        },
        audio: false,
      });

      this.activeStream = stream;
      const track = stream.getVideoTracks()[0];
      if (track) {
        track.addEventListener('ended', () => {
          this.stopCamera();
        });
      }

      this.setState('active', track?.label ?? 'Video Track', null);
      return stream;
    } catch (error) {
      const name = error instanceof DOMException ? error.name : 'UnknownError';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        this.setState('denied', null, name);
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        this.setState('unavailable', null, name);
      } else {
        this.setState('error', null, name);
      }
      return null;
    }
  }

  stopCamera(): void {
    if (this.activeStream) {
      for (const track of this.activeStream.getTracks()) {
        track.stop();
      }
      this.activeStream = null;
    }
    this.setState('idle', null, null);
  }

  private setState(
    state: CameraConsentState,
    activeTrackLabel: string | null,
    errorDetail: string | null,
  ): void {
    this.statusSignal.set({ state, activeTrackLabel, errorDetail });
  }
}
