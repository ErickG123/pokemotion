import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'pm-credits',
  imports: [TranslocoPipe],
  templateUrl: './credits.component.html',
  styleUrl: './credits.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreditsComponent {
  private readonly router = inject(Router);

  goBack(): void {
    void this.router.navigateByUrl('/');
  }
}
