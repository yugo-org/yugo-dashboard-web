import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-placeholder',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center py-16">
      <div class="text-8xl mb-4">🚧</div>
      <h2 class="text-2xl font-bold text-yugo-ink mb-2">{{ title }}</h2>
      <p class="text-body text-yugo-ink-secondary text-center max-w-md mb-6">
        This module is under development. Continue prompting to add features to this page.
      </p>
      <div class="flex gap-2">
        <a href="/dashboard" class="yugo-btn yugo-btn-primary">
          ← Back to Dashboard
        </a>
      </div>
    </div>
  `
})
export class PlaceholderComponent {
  @Input() title = 'Coming Soon';
}
