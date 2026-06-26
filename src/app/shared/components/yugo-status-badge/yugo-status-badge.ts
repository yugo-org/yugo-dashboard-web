import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral';

@Component({
  selector: 'yugo-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span 
      class="yugo-badge"
      [class.yugo-badge-success]="variant === 'success'"
      [class.yugo-badge-warning]="variant === 'warning'"
      [class.yugo-badge-error]="variant === 'error'"
      [class.yugo-badge-info]="variant === 'info'"
      [class]="variant === 'neutral' ? 'bg-yugo-bg-subtle text-yugo-ink-secondary' : ''"
    >
      {{ status }}
    </span>
  `
})
export class YugoStatusBadgeComponent {
  @Input() status!: string;
  @Input() variant: BadgeVariant = 'neutral';
}
