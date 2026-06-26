import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="fixed top-0 left-sidebar right-0 z-40 flex h-header items-center justify-between border-b border-white/70 bg-white/75 px-6 shadow-[0_10px_30px_rgba(73,105,223,0.08)] backdrop-blur-xl">
      <div class="flex items-center gap-3 min-w-0">
        <img src="/logo-full.svg" alt="Yugo" class="h-8 w-auto object-contain shrink-0" />
        <h1 class="font-display text-heading font-semibold text-yugo-ink">{{ pageTitle }}</h1>
      </div>
      <div class="flex items-center gap-4">
        <button class="p-2 hover:bg-yugo-bg-subtle rounded-lg transition-colors">
          <span class="sr-only">Notifications</span>
          <svg viewBox="0 0 24 24" aria-hidden="true" class="h-5 w-5 text-yugo-ink-secondary">
            <path fill="currentColor" d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22Zm8-6v-1l-2-2V10a6 6 0 0 0-5-5.91V3a1 1 0 0 0-2 0v1.09A6 6 0 0 0 6 10v3L4 15v1h16Zm-3-1H7v-4a5 5 0 1 1 10 0v4Z"/>
          </svg>
        </button>
        <button class="p-2 hover:bg-yugo-bg-subtle rounded-lg transition-colors">
          <span class="sr-only">Settings</span>
          <svg viewBox="0 0 24 24" aria-hidden="true" class="h-5 w-5 text-yugo-ink-secondary">
            <path fill="currentColor" d="M19.14 12.94a7.43 7.43 0 0 0 .05-.94 7.43 7.43 0 0 0-.05-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.03 7.03 0 0 0-1.63-.94l-.36-2.54a.5.5 0 0 0-.5-.42h-3.84a.5.5 0 0 0-.5.42l-.36 2.54c-.58.22-1.12.53-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.66 8.88a.5.5 0 0 0 .12.64l2.03 1.58a7.43 7.43 0 0 0-.05.94c0 .32.02.63.05.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32a.5.5 0 0 0 .6.22l2.39-.96c.51.41 1.05.72 1.63.94l.36 2.54a.5.5 0 0 0 .5.42h3.84a.5.5 0 0 0 .5-.42l.36-2.54c.58-.22 1.12-.53 1.63-.94l2.39.96a.5.5 0 0 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.5A3.5 3.5 0 1 1 12 8a3.5 3.5 0 0 1 0 7.5Z"/>
          </svg>
        </button>
      </div>
    </header>
  `
})
export class HeaderComponent {
  @Input() pageTitle = 'Dashboard';

  constructor(public authService: AuthService) {}
}
