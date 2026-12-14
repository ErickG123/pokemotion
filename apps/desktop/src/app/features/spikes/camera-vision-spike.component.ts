import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { FilesetResolver } from '@mediapipe/tasks-vision';
import { CameraConsentService } from '../../core/camera/camera-consent.service';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge.component';
import { type BadgeTone } from '../../shared/ui/status-badge/status-badge.model';

@Component({
  selector: 'pm-camera-vision-spike',
  imports: [TranslocoPipe, StatusBadgeComponent],
  templateUrl: './camera-vision-spike.component.html',
  styleUrl: './camera-vision-spike.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CameraVisionSpikeComponent {
  private readonly cameraService = inject(CameraConsentService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly videoRef = viewChild<ElementRef<HTMLVideoElement>>('previewVideo');

  readonly cameraStatus = this.cameraService.status;
  readonly mediapipeFilesetState = signal<'idle' | 'loading' | 'ready' | 'error'>('idle');
  readonly mediapipeDetail = signal<string>('');

  constructor() {
    const onVisibilityChange = () => {
      if (typeof document !== 'undefined' && document.hidden) {
        this.stopCamera();
      }
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibilityChange);
    }

    this.destroyRef.onDestroy(() => {
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      }
      this.stopCamera();
    });
  }

  async onConsentAndStartCamera(): Promise<void> {
    const stream = await this.cameraService.requestCameraWithConsent();
    const videoEl = this.videoRef()?.nativeElement;
    if (videoEl && stream) {
      videoEl.srcObject = stream;
      await videoEl.play().catch(() => undefined);
    }
  }

  stopCamera(): void {
    const videoEl = this.videoRef()?.nativeElement;
    if (videoEl) {
      videoEl.srcObject = null;
    }
    this.cameraService.stopCamera();
  }

  async verifyMediaPipeFileset(): Promise<void> {
    this.mediapipeFilesetState.set('loading');
    this.mediapipeDetail.set('');
    try {
      const fileset = await FilesetResolver.forVisionTasks('/assets/wasm/mediapipe');
      this.mediapipeFilesetState.set('ready');
      this.mediapipeDetail.set(fileset.wasmLoaderPath);
    } catch (error) {
      this.mediapipeFilesetState.set('error');
      this.mediapipeDetail.set(error instanceof Error ? error.message : 'wasm_load_error');
    }
  }

  badgeTone(): BadgeTone {
    const state = this.cameraStatus().state;
    if (state === 'active') return 'ok';
    if (state === 'denied' || state === 'error') return 'error';
    if (state === 'unavailable') return 'warn';
    return 'neutral';
  }
}
