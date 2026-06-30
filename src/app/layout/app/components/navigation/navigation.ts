import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterModule } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBadgeIndianRupee,
  lucideBarChart3,
  lucideBriefcase,
  lucideBus,
  lucideChevronRight,
  lucideClipboardList,
  lucideCoins,
  lucideFileText,
  lucideLandmark,
  lucideLayoutDashboard,
  lucideMap,
  lucideRoute,
  lucideSettings,
  lucideUsers,
  lucideWallet,
} from '@ng-icons/lucide';
import { HlmCollapsibleImports } from '@spartan-ng/helm/collapsible';

import { HlmSidebarImports, HlmSidebarService } from '@spartan-ng/helm/sidebar';

import { DirectionalityService } from '@core/config/directionality-service';
import { User } from '@shared/models/user';
import { HlmTooltipImports } from '@spartan-ng/helm/tooltip';
import { NavGroup } from '../../model/navigation';
import { NavSecondary } from '../secondary/nav-secondary';
import { NavUser } from '../user/user';

@Component({
  selector: 'adm-navigation',
  imports: [
    HlmSidebarImports,
    HlmCollapsibleImports,
    NgIcon,
    HlmTooltipImports,
    NavUser,
    NavSecondary,
    RouterLink,
    RouterModule,
    NgOptimizedImage,
    TranslocoModule,
  ],
  templateUrl: './navigation.html',
  providers: [
    provideIcons({
      lucideBriefcase,
      lucideBus,
      lucideLayoutDashboard,
      lucideChevronRight,
      lucideBarChart3,
      lucideBadgeIndianRupee,
      lucideClipboardList,
      lucideCoins,
      lucideFileText,
      lucideLandmark,
      lucideMap,
      lucideRoute,
      lucideUsers,
      lucideWallet,
      lucideSettings,
    }),
  ],
})
export class Navigation {
  // ==========================================
  // Services
  // ==========================================

  private readonly _dir = inject(DirectionalityService);
  private readonly _authService = inject(AuthService);
  private readonly _sidebarService = inject(HlmSidebarService);

  // ==========================================
  // State
  // ==========================================

  protected readonly side = computed<'left' | 'right'>(() => (this._dir.isRtl() ? 'right' : 'left'));
  protected readonly sideBarCollapsed = computed(() => this._sidebarService.state() === 'collapsed');
  protected readonly isSuperAdmin = this._authService.isSuperAdmin;
  protected readonly canViewLedger = computed(() => {
    const role = this._authService.currentUser()?.role;
    return role === 'ADMIN' || role === 'OPERATOR' || role === 'ORG_OWNER';
  });
  protected readonly user = computed<User | null>(() => {
    const currentUser = this._authService.currentUser();
    if (!currentUser) {
      return null;
    }

    return {
      id: currentUser.id,
      name: currentUser.fullName,
      email: currentUser.phone,
      avatar: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(currentUser.fullName)}`,
      phoneNumber: currentUser.phone.startsWith('+') ? currentUser.phone : `+977${currentUser.phone}`,
      role: currentUser.role === 'ADMIN' ? 'admin' : currentUser.role === 'PASSENGER' ? 'user' : 'operator',
      status: currentUser.isActive ? 'active' : 'inactive',
      createdAt: new Date(),
      orgId: currentUser.orgId ?? null,
    };
  });

  protected readonly _navigationGroups = computed<NavGroup[]>(() => [
    {
      label: 'navigation.main',
      items: [
        { title: 'Dashboard', key: 'navigation.dashboard', url: '/dashboard', icon: 'lucideLayoutDashboard' },
        ...(this.isSuperAdmin() ? [{ title: 'Users', key: 'navigation.users', url: '/users', icon: 'lucideUsers' }] : []),
        ...(this.isSuperAdmin()
          ? [{ title: 'Operators', key: 'navigation.operators', url: '/operators', icon: 'lucideBriefcase' }]
          : []),
        { title: 'Routes & Stops', key: 'navigation.routesStops', url: '/routes', icon: 'lucideMap' },
        { title: 'Journey Planner', key: 'navigation.journeyPlanner', url: '/journey-planner', icon: 'lucideRoute' },
        { title: 'Fare Management', key: 'navigation.fares', url: '/fares', icon: 'lucideCoins' },
        ...(this.isSuperAdmin()
          ? [{ title: 'Transactions', key: 'navigation.transactions', url: '/transactions', icon: 'lucideFileText' }]
          : []),
        ...(this.isSuperAdmin()
          ? [{ title: 'Wallets', key: 'navigation.wallets', url: '/wallets', icon: 'lucideWallet' }]
          : []),
        ...(this.canViewLedger()
          ? [{ title: 'Platform Ledger', key: 'navigation.ledger', url: '/ledger', icon: 'lucideLandmark' }]
          : []),
        { title: 'Trips', key: 'navigation.trips', url: '/trips', icon: 'lucideRoute' },
      ],
    },
    {
      label: 'navigation.operations',
      items: [
        { title: 'Fleet Operations', key: 'navigation.fleet', url: '/fleet', icon: 'lucideBus' },
        { title: 'Conductors', key: 'navigation.conductors', url: '/conductors', icon: 'lucideUsers' },
      ],
    },
    {
      label: 'navigation.analytics',
      items: [
        ...(this.isSuperAdmin()
          ? [{ title: 'Evaluation', key: 'navigation.evaluation', url: '/evaluation', icon: 'lucideBarChart3' }]
          : []),
        { title: 'Audit Logs', key: 'navigation.audit', url: '/audit', icon: 'lucideClipboardList' },
      ],
    },
    {
      label: 'navigation.system',
      items: [{ title: 'Settings', key: 'navigation.settings', url: '/settings', icon: 'lucideSettings' }],
    },
  ]);
}
