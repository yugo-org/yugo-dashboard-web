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
    <header class="public-display flex h-12 shrink-0 items-center justify-between">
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

      <a routerLink="/" class="rounded-full bg-white px-5 py-2 text-sm font-semibold text-yugo-primary shadow-[0_12px_28px_rgba(91,33,182,0.10)]">
        Sign in
      </a>
    </header>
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
