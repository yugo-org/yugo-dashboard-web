import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

type PublicNavItem = {
  label: string;
  route: string;
  key: string;
};

@Component({
  selector: 'app-public-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="public-display fixed inset-x-0 top-0 z-50 h-16 border-b border-white/60 bg-[#eef3fb]/90 shadow-[0_10px_30px_rgba(73,105,223,0.06)] backdrop-blur-xl">
      <div class="mx-auto flex h-full w-full max-w-[1360px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <a routerLink="/" class="flex items-center" aria-label="Yugo Dashboard" (click)="closeMobileMenu()">
          <img src="/logo-full.svg" alt="Yugo" class="h-9 w-auto" />
        </a>

        <nav class="hidden items-center gap-8 text-sm font-semibold text-yugo-ink-secondary md:flex">
          @for (item of navItems; track item.key) {
            <a
              [routerLink]="item.route"
              class="public-nav-link"
              [class.public-nav-link-active]="active === item.key"
            >
              {{ item.label }}
            </a>
          }
        </nav>

        <a routerLink="/" class="public-signin-link hidden rounded-full bg-white px-5 py-2 text-sm font-semibold text-yugo-primary shadow-[0_12px_28px_rgba(91,33,182,0.10)] md:inline-flex">
          <span>Sign in</span>
        </a>

        <button
          type="button"
          class="mobile-menu-button flex h-11 items-center justify-center gap-2 rounded-full border border-white/70 bg-white/80 px-3 text-yugo-primary shadow-[0_10px_24px_rgba(73,105,223,0.08)] backdrop-blur md:hidden"
          (click)="toggleMobileMenu()"
          [attr.aria-expanded]="mobileMenuOpen()"
          [attr.aria-label]="mobileMenuOpen() ? 'Close navigation menu' : 'Open navigation menu'"
        >
          <span class="relative flex h-4 w-5 flex-col justify-between">
            <span class="mobile-menu-line" [class.mobile-menu-line-top-open]="mobileMenuOpen()"></span>
            <span class="mobile-menu-line" [class.opacity-0]="mobileMenuOpen()"></span>
            <span class="mobile-menu-line" [class.mobile-menu-line-bottom-open]="mobileMenuOpen()"></span>
          </span>
          <span class="text-xs font-semibold uppercase tracking-[0.12em]">{{ mobileMenuOpen() ? 'Close' : 'Menu' }}</span>
        </button>
      </div>
    </header>

    @if (mobileMenuOpen()) {
      <button
        type="button"
        class="fixed inset-0 z-30 bg-[rgba(15,23,42,0.18)] backdrop-blur-[2px] md:hidden"
        (click)="closeMobileMenu()"
        aria-label="Close navigation menu"
      ></button>

      <aside class="public-display fixed inset-y-[4.75rem] right-4 z-40 flex w-[min(21rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-[1.35rem] border border-white/75 bg-white/94 shadow-[0_24px_60px_rgba(73,105,223,0.18)] backdrop-blur-xl md:hidden">
        <div class="border-b border-yugo-border/70 px-4 py-4">
          <p class="text-[11px] font-semibold uppercase tracking-[0.16em] text-yugo-ink-muted">Yugo public</p>
          <p class="mt-1 text-sm leading-6 text-yugo-ink-secondary">Overview, support, and contact in one place.</p>
        </div>

        <nav class="grid gap-2 px-3 py-3">
          @for (item of navItems; track item.key) {
            <a
              [routerLink]="item.route"
              class="mobile-nav-item"
              [class.mobile-nav-item-active]="active === item.key"
              (click)="closeMobileMenu()"
            >
              <span class="mobile-nav-dot"></span>
              <span>{{ item.label }}</span>
            </a>
          }
        </nav>

        <div class="mt-auto border-t border-yugo-border/70 p-3">
          <a
            routerLink="/"
            class="public-signin-link flex h-11 items-center justify-center rounded-xl bg-yugo-primary text-sm font-semibold text-white shadow-[0_14px_30px_rgba(91,33,182,0.20)]"
            (click)="closeMobileMenu()"
          >
            <span>Sign in</span>
          </a>
        </div>
      </aside>
    }

    <div class="h-16 shrink-0" aria-hidden="true"></div>
  `,
  styles: [`
    .public-display {
      font-family: 'Syne', sans-serif;
    }

    .public-nav-link {
      position: relative;
      padding-bottom: 0.35rem;
      color: var(--yugo-ink-secondary);
      transition: color 180ms ease;
    }

    .public-nav-link::after {
      position: absolute;
      left: 0;
      bottom: 0;
      width: 100%;
      height: 2px;
      border-radius: 999px;
      background: currentColor;
      content: '';
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 220ms ease;
    }

    .public-nav-link:hover,
    .public-nav-link-active {
      color: var(--yugo-primary);
    }

    .public-nav-link:hover::after,
    .public-nav-link-active::after {
      transform: scaleX(1);
    }

    .public-signin-link {
      position: relative;
      isolation: isolate;
      overflow: hidden;
      transition: color 220ms ease, transform 220ms ease, box-shadow 220ms ease;
    }

    .public-signin-link span {
      position: relative;
      z-index: 1;
    }

    .public-signin-link::before {
      position: absolute;
      inset: 0;
      z-index: 0;
      border-radius: inherit;
      background: var(--yugo-primary);
      content: '';
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 260ms ease;
    }

    .public-signin-link:hover {
      color: white;
      transform: translateY(-1px);
      box-shadow: 0 16px 30px rgba(91, 33, 182, 0.18);
    }

    .public-signin-link:hover::before {
      transform: scaleX(1);
    }

    .mobile-menu-button {
      transition: transform 200ms ease, box-shadow 200ms ease, background-color 200ms ease;
    }

    .mobile-menu-button:hover {
      transform: translateY(-1px);
      background: rgba(255, 255, 255, 0.94);
      box-shadow: 0 16px 30px rgba(73, 105, 223, 0.12);
    }

    .mobile-menu-line {
      display: block;
      height: 2px;
      width: 100%;
      border-radius: 999px;
      background: currentColor;
      transition: transform 220ms ease, opacity 180ms ease;
      transform-origin: center;
    }

    .mobile-menu-line-top-open {
      transform: translateY(6px) rotate(45deg);
    }

    .mobile-menu-line-bottom-open {
      transform: translateY(-6px) rotate(-45deg);
    }

    .mobile-nav-item {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      border-radius: 1rem;
      padding: 0.95rem 1rem;
      color: var(--yugo-ink-secondary);
      transition: background-color 180ms ease, color 180ms ease, transform 180ms ease;
    }

    .mobile-nav-item:hover {
      background: rgba(91, 33, 182, 0.06);
      color: var(--yugo-primary);
      transform: translateX(2px);
    }

    .mobile-nav-item-active {
      background: linear-gradient(135deg, rgba(91, 33, 182, 0.12), rgba(73, 105, 223, 0.05));
      color: var(--yugo-primary);
    }

    .mobile-nav-dot {
      height: 0.5rem;
      width: 0.5rem;
      flex: 0 0 auto;
      border-radius: 999px;
      background: currentColor;
      opacity: 0.55;
    }
  `]
})
export class PublicHeaderComponent {
  @Input() active = 'overview';
  mobileMenuOpen = signal(false);

  navItems: PublicNavItem[] = [
    { label: 'Overview', route: '/', key: 'overview' },
    { label: 'Support', route: '/support', key: 'support' },
    { label: 'Contact', route: '/contact', key: 'contact' }
  ];

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((isOpen) => !isOpen);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
