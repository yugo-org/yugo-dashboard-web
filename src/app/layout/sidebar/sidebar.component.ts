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
    <aside class="fixed left-0 top-0 h-screen w-sidebar bg-yugo-sidebar-bg text-yugo-sidebar-text flex flex-col">
      <!-- Logo -->
      <div class="px-6 py-6 border-b border-yugo-sidebar-hover">
        <div class="flex items-center gap-2">
          <div class="text-2xl">🚌</div>
          <div>
            <div class="font-bold text-yugo-sidebar-text-active">Yugo</div>
            <div class="text-xs opacity-75">Dashboard</div>
          </div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 overflow-y-auto px-3 py-6">
        @for (section of navSections; track section.title) {
          @if (section.items.length > 0) {
            <div class="mb-8">
              <p class="text-xs uppercase tracking-wider opacity-50 px-3 mb-3">{{ section.title }}</p>
              <div class="space-y-1">
                @for (item of section.items; track item.path) {
                  @if (!item.requiresAdmin || authService.isAdmin()) {
                    <a
                      [routerLink]="item.path"
                      routerLinkActive="active"
                      class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors"
                      [class.bg-yugo-sidebar-active]="isActive(item.path)"
                      [class.text-yugo-sidebar-text-active]="isActive(item.path)"
                      [class.hover:bg-yugo-sidebar-hover]="!isActive(item.path)"
                    >
                      <span class="text-base">{{ item.icon }}</span>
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
      <div class="border-t border-yugo-sidebar-hover p-4 space-y-4">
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
    return this.router.url.includes(path);
  }

  logout(): void {
    this.authService.logout();
  }
}
