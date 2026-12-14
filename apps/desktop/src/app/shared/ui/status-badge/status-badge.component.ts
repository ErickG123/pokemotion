import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type BadgeTone } from './status-badge.model';

@Component({
  selector: 'pm-status-badge',
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBadgeComponent {
  readonly label = input.required<string>();
  readonly tone = input<BadgeTone>('neutral');
}
