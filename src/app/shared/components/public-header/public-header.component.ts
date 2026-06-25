import { Component, Input } from '@angular/core';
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
        <a routerLink="/" class="flex items-center" aria-label="Yugo Dashboard">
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

        <a routerLink="/" class="public-signin-link rounded-full bg-white px-5 py-2 text-sm font-semibold text-yugo-primary shadow-[0_12px_28px_rgba(91,33,182,0.10)]">
          <span>Sign in</span>
        </a>
      </div>
    </header>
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
  `]
})
export class PublicHeaderComponent {
  @Input() active = 'overview';

  navItems: PublicNavItem[] = [
    { label: 'Overview', route: '/', key: 'overview' },
    { label: 'Support', route: '/support', key: 'support' },
    { label: 'Contact', route: '/contact', key: 'contact' }
  ];
}
