import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'yugo-empty-state',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center py-12 px-4">
      <div class="text-5xl mb-4">{{ icon }}</div>
      <p class="text-lg font-semibold text-yugo-ink mb-2">{{ message }}</p>
      <p class="text-body text-yugo-ink-secondary mb-6">{{ description }}</p>
      @if (actionLabel) {
        <button
          (click)="onActionClick()"
          class="yugo-btn yugo-btn-primary"
        >
          {{ actionLabel }}
        </button>
      }
    </div>
  `
})
export class YugoEmptyStateComponent {
  @Input() icon = '📭';
  @Input() message = 'No data found';
  @Input() description = '';
  @Input() actionLabel?: string;
  @Output() actionClicked = new EventEmitter<void>();

  onActionClick(): void {
    this.actionClicked.emit();
  }
}
