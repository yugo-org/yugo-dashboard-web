import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterLink, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { YugoAvatarComponent } from '@shared/components/yugo-avatar/yugo-avatar.component';

interface NavItem {
  label: string;
  path: string;
  icon: string;
  requiresAdmin?: boolean;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLink, YugoAvatarComponent],
  template: `
    <aside class="fixed left-0 top-0 z-50 flex h-screen w-sidebar flex-col bg-yugo-sidebar-bg text-yugo-sidebar-text shadow-[18px_0_48px_rgba(21,20,31,0.16)]">
      <!-- Logo -->
      <div class="border-b border-white/10 px-6 py-6">
        <div class="flex items-center">
          <img
            src="/logo-full.svg"
            alt="Yugo Dashboard"
            class="h-10 w-auto max-w-full object-contain"
          />
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 overflow-y-auto px-3 py-6">
        @for (section of navSections; track section.title) {
          @if (section.items.length > 0) {
            <div class="mb-8">
              <p class="font-display px-3 mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-white/42">{{ section.title }}</p>
              <div class="space-y-1">
                @for (item of section.items; track item.path) {
                  @if (!item.requiresAdmin || authService.isAdmin()) {
                    <a
                      [routerLink]="['/', item.path]"
                      routerLinkActive="active"
                      class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
                      [class.bg-yugo-sidebar-active]="isActive(item.path)"
                      [class.text-yugo-sidebar-text-active]="isActive(item.path)"
                      [class.hover:bg-yugo-sidebar-hover]="!isActive(item.path)"
                    >
                      <span class="text-base opacity-90">{{ item.icon }}</span>
                      <span>{{ item.label }}</span>
                    </a>
                  }
                }
              </div>
            </div>
          }
        }
      </nav>

      <!-- User Section -->
      <div class="border-t border-white/10 p-4 space-y-4">
        @if (authService.currentUser(); as user) {
          <div class="flex items-center gap-3">
            <yugo-avatar [name]="user.name" size="md"></yugo-avatar>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-yugo-sidebar-text-active truncate">{{ user.name }}</p>
              <p class="text-xs opacity-75 truncate">{{ user.role === 'SUPER_ADMIN' ? 'Admin' : 'Operator' }}</p>
            </div>
          </div>
        }
        <button
          (click)="logout()"
          class="w-full px-3 py-2 text-sm rounded-lg transition-colors hover:bg-yugo-sidebar-hover"
        >
          Logout
        </button>
      </div>
    </aside>
  `,
  styles: [`
    :host ::ng-deep .active {
      @apply bg-yugo-sidebar-active text-yugo-sidebar-text-active;
    }
  `]
})
export class SidebarComponent {
  private currentRoute = signal('');

  navSections: NavSection[] = [
    {
      title: 'Main',
      items: [
        { label: 'Dashboard', path: 'dashboard', icon: '📊' },
        { label: 'Users', path: 'users', icon: '👥', requiresAdmin: true },
        { label: 'Operators', path: 'operators', icon: '🏢', requiresAdmin: true },
        { label: 'Routes & Stops', path: 'routes', icon: '🛣️' },
        { label: 'Fare Management', path: 'fares', icon: '💰' },
        { label: 'Transactions', path: 'transactions', icon: '💳' },
      ]
    },
    {
      title: 'Operations',
      items: [
        { label: 'Fleet Monitoring', path: 'fleet', icon: '🚍' },
        { label: 'Conductors', path: 'conductors', icon: '👔' },
      ]
    },
    {
      title: 'Analytics',
      items: [
        { label: 'Evaluation', path: 'evaluation', icon: '📈', requiresAdmin: true },
        { label: 'Audit Logs', path: 'audit', icon: '📋' },
      ]
    },
    {
      title: 'System',
      items: [
        { label: 'Settings', path: 'settings', icon: '⚙️' },
      ]
    }
  ];

  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  isActive(path: string): boolean {
    return this.router.url === `/${path}` || this.router.url.startsWith(`/${path}/`);
  }

  logout(): void {
    this.authService.logout();
  }
}
