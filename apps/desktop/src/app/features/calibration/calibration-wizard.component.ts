import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { CalibrationService } from '../../core/calibration/calibration.service';

@Component({
  selector: 'pm-calibration-wizard',
  imports: [TranslocoPipe],
  templateUrl: './calibration-wizard.component.html',
  styleUrl: './calibration-wizard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalibrationWizardComponent {
  private readonly router = inject(Router);
  private readonly calibration = inject(CalibrationService);

  readonly profile = this.calibration.profile;

  setDominantHand(dominantHand: 'Right' | 'Left'): void {
    this.calibration.update({ dominantHand });
  }

  toggleMirror(): void {
    this.calibration.update({ mirrorX: !this.profile().mirrorX });
  }

  toggleOneHandMode(): void {
    this.calibration.update({ oneHandMode: !this.profile().oneHandMode });
  }

  toggleSwapHands(): void {
    this.calibration.update({ swapHands: !this.profile().swapHands });
  }

  onDeadZoneChange(event: Event): void {
    const val = Number.parseFloat((event.target as HTMLInputElement).value);
    if (Number.isFinite(val)) {
      this.calibration.update({ deadZoneRadius: val });
    }
  }

  onSensitivityChange(event: Event): void {
    const val = Number.parseFloat((event.target as HTMLInputElement).value);
    if (Number.isFinite(val)) {
      this.calibration.update({ sensitivity: val });
    }
  }

  reset(): void {
    this.calibration.reset();
  }

  goBack(): void {
    void this.router.navigateByUrl('/settings');
  }
}
