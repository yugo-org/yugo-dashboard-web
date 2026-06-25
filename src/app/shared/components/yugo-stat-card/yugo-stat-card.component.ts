import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'yugo-stat-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="yugo-stat-card">
      <div class="flex items-start justify-between">
        <div class="flex-1">
          <p class="font-display text-caption font-semibold uppercase tracking-[0.12em] text-yugo-ink-secondary mb-2">
            {{ label }}
          </p>
          <div class="flex items-baseline gap-2">
            <span class="font-display text-3xl font-semibold text-yugo-primary">
              {{ value }}
            </span>
            @if (unit) {
              <span class="text-body text-yugo-ink-muted">{{ unit }}</span>
            }
          </div>
        </div>
        @if (icon) {
          <div class="text-2xl text-yugo-primary-light opacity-75">
            {{ icon }}
          </div>
        }
      </div>
      @if (trend) {
        <div class="mt-4 pt-4 border-t border-yugo-border-light">
          <span class="text-caption font-medium" [class.text-yugo-success]="trendUp" [class.text-yugo-error]="!trendUp">
            <span>@if (trendUp) { ↑ } @else { ↓ }</span>
            {{ trend }}
          </span>
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class YugoStatCardComponent {
  @Input() label!: string;
  @Input() value!: string | number;
  @Input() unit?: string;
  @Input() trend?: string;
  @Input() trendUp?: boolean;
  @Input() icon?: string;
}
