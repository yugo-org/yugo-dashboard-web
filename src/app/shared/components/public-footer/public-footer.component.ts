import { Component } from '@angular/core';

@Component({
  selector: 'app-public-footer',
  standalone: true,
  template: `
    <footer class="public-footer relative hidden h-12 shrink-0 items-center justify-between gap-4 border-t border-white/70 text-xs text-yugo-ink-muted lg:flex">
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
