import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="fixed top-0 left-sidebar right-0 h-header bg-yugo-bg-card border-b border-yugo-border flex items-center justify-between px-6 z-40">
      <div>
        <h1 class="text-heading font-semibold text-yugo-ink">{{ pageTitle }}</h1>
      </div>
      <div class="flex items-center gap-4">
        <button class="p-2 hover:bg-yugo-bg-page rounded-lg transition-colors">
          🔔
        </button>
        <button class="p-2 hover:bg-yugo-bg-page rounded-lg transition-colors">
          ⚙️
        </button>
      </div>
    </header>
  `
})
export class HeaderComponent {
  @Input() pageTitle = 'Dashboard';

  constructor(public authService: AuthService) {}
}
