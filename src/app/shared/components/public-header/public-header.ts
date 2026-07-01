import { Component, Input, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';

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
        <a [routerLink]="homeRoute()" class="flex items-center" aria-label="Yugo Dashboard" (click)="closeMobileMenu()">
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

        <a
          [routerLink]="ctaRoute()"
          class="public-signin-link hidden rounded-full bg-white px-5 py-2 text-sm font-semibold text-yugo-primary shadow-[0_12px_28px_rgba(91,33,182,0.10)] md:inline-flex"
        >
          @if (isAuthenticated()) {
            <span class="flex items-center gap-3">
              <span class="public-user-avatar">{{ userInitials() }}</span>
              <span class="flex flex-col leading-tight">
                <span class="text-yugo-ink">{{ userName() }}</span>
                <span class="text-[11px] font-medium text-yugo-ink-muted">Go to dashboard</span>
              </span>
            </span>
          } @else {
            <span>Sign in</span>
          }
        </a>

        <button
          type="button"
          class="mobile-menu-button flex h-11 w-11 items-center justify-center text-yugo-primary md:hidden"
          (click)="toggleMobileMenu()"
          [attr.aria-expanded]="mobileMenuOpen()"
          [attr.aria-label]="mobileMenuOpen() ? 'Close navigation menu' : 'Open navigation menu'"
        >
          <span class="relative flex h-4 w-5 flex-col justify-between">
            <span class="mobile-menu-line" [class.mobile-menu-line-top-open]="mobileMenuOpen()"></span>
            <span class="mobile-menu-line" [class.opacity-0]="mobileMenuOpen()"></span>
            <span class="mobile-menu-line" [class.mobile-menu-line-bottom-open]="mobileMenuOpen()"></span>
          </span>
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

      <aside class="public-display fixed inset-x-4 top-[4.6rem] z-40 overflow-hidden rounded-[1.15rem] border border-white/75 bg-white/95 shadow-[0_20px_44px_rgba(73,105,223,0.14)] backdrop-blur-xl md:hidden">
        <div class="border-b border-yugo-border/70 px-4 py-3">
          <p class="text-[11px] font-semibold uppercase tracking-[0.16em] text-yugo-ink-muted">Navigation</p>
        </div>

        <nav class="grid gap-1.5 px-3 py-3">
          @for (item of navItems; track item.key) {
            <a
              [routerLink]="item.route"
              class="mobile-nav-item"
              [class.mobile-nav-item-active]="active === item.key"
              (click)="closeMobileMenu()"
            >
              <span>{{ item.label }}</span>
            </a>
          }
        </nav>

        <div class="border-t border-yugo-border/70 p-3 pt-2">
          <a
            [routerLink]="ctaRoute()"
            class="public-signin-link flex h-10 items-center justify-center rounded-xl bg-yugo-primary text-sm font-semibold text-white shadow-[0_12px_24px_rgba(91,33,182,0.18)]"
            (click)="closeMobileMenu()"
          >
            @if (isAuthenticated()) {
              <span>Go to dashboard</span>
            } @else {
              <span>Sign in</span>
            }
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

    .public-user-avatar {
      display: inline-flex;
      height: 2rem;
      width: 2rem;
      align-items: center;
      justify-content: center;
      border-radius: 999px;
      background: #e85831;
      color: white;
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.02em;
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
      transition: transform 200ms ease, color 200ms ease, opacity 200ms ease;
    }

    .mobile-menu-button:hover {
      transform: translateY(-1px);
      opacity: 0.8;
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
      gap: 0.75rem;
      border-radius: 1rem;
      padding: 0.8rem 1rem;
      color: var(--yugo-ink-secondary);
      transition: background-color 180ms ease, color 180ms ease, transform 180ms ease;
    }

    .mobile-nav-item:hover {
      background: linear-gradient(135deg, rgba(91, 33, 182, 0.1), rgba(73, 105, 223, 0.04));
      color: var(--yugo-primary);
      transform: translateX(3px);
      box-shadow: 0 12px 24px rgba(73, 105, 223, 0.08);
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
      transition: transform 180ms ease, opacity 180ms ease;
    }

    .mobile-nav-item:hover .mobile-nav-dot,
    .mobile-nav-item-active .mobile-nav-dot {
      opacity: 1;
      transform: scale(1.15);
    }

    @media (hover: none) {
      .mobile-nav-item:hover {
        transform: none;
        box-shadow: none;
      }
    }
  `]
})
export class PublicHeaderComponent {
  private readonly _authService = inject(AuthService);

  @Input() active = 'overview';
  mobileMenuOpen = signal(false);
  protected readonly currentUser = this._authService.currentUser;
  protected readonly isAuthenticated = this._authService.isAuthenticated;
  protected readonly homeRoute = computed(() => (this.isAuthenticated() ? '/dashboard' : '/login'));
  protected readonly ctaRoute = this.homeRoute;
  protected readonly userName = computed(() => this.currentUser()?.fullName || 'Yugo Admin');
  protected readonly userInitials = computed(() => {
    const name = this.userName().trim();
    const initials = name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');

    return initials || 'YU';
  });

  navItems: PublicNavItem[] = [
    { label: 'Overview', route: '/login', key: 'overview' },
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
