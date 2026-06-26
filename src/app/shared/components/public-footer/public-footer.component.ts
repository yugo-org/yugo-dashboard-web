import { Component } from '@angular/core';

@Component({
  selector: 'app-public-footer',
  standalone: true,
  template: `
    <footer class="public-footer relative flex shrink-0 flex-col items-center justify-between gap-2 border-t border-white/70 py-4 text-center text-xs text-yugo-ink-muted sm:flex-row sm:text-left lg:h-12 lg:py-0">
      <span>© 2025 Yugo. All rights reserved.</span>
      <a href="https://yugoo.online" target="_blank" rel="noreferrer" class="font-semibold transition-colors hover:text-yugo-primary">
        yugoo.online
      </a>
      <span>QR/NFC fares · Wallets · Fleet intelligence · Audit logs</span>
    </footer>
  `,
  styles: [`
    .public-footer {
      font-family: 'DM Sans', sans-serif;
    }
  `]
})
export class PublicFooterComponent {}
