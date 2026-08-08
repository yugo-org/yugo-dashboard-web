import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterModule } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';
import { AuthRole } from '@core/auth/auth.models';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBriefcase,
  lucideBus,
  lucideRadioTower,
  lucideChevronRight,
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
import { NavGroup, NavigationItem } from '../../model/navigation';
import { NavSecondary } from '../secondary/nav-secondary';
import { NavUser } from '../user/user';

const ADMIN_ROLES: AuthRole[] = ['ADMIN'];
const PASSENGER_ROLES: AuthRole[] = ['PASSENGER'];
const OPERATIONS_ROLES: AuthRole[] = ['ADMIN', 'OPERATOR', 'ORG_OWNER', 'ORG_MANAGER', 'CONDUCTOR', 'DRIVER'];
const LEDGER_ROLES: AuthRole[] = ['ADMIN', 'OPERATOR', 'ORG_OWNER'];
const ALL_ROLES: AuthRole[] = ['PASSENGER', ...OPERATIONS_ROLES];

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
      lucideRadioTower,
      lucideLayoutDashboard,
      lucideChevronRight,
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

  protected readonly _navigationGroups = computed<NavGroup[]>(() => {
    const role = this._authService.currentUser()?.role;
    const groups: NavGroup[] = [
      {
        label: 'navigation.overview',
        items: [
          {
            title: 'Dashboard',
            key: 'navigation.dashboard',
            url: '/dashboard',
            icon: 'lucideLayoutDashboard',
            roles: ALL_ROLES,
          },
        ],
      },
      {
        label: 'navigation.transitNetwork',
        items: [
          { title: 'Routes & Stops', key: 'navigation.routesStops', url: '/routes', icon: 'lucideMap', roles: ALL_ROLES },
          {
            title: 'Journey Planner',
            key: 'navigation.journeyPlanner',
            url: '/journey-planner',
            icon: 'lucideRoute',
            roles: ALL_ROLES,
          },
          { title: 'Fare Management', key: 'navigation.fares', url: '/fares', icon: 'lucideCoins', roles: OPERATIONS_ROLES },
          { title: 'Trips', key: 'navigation.trips', url: '/trips', icon: 'lucideRoute', roles: OPERATIONS_ROLES },
        ],
      },
      {
        label: 'navigation.operations',
        items: [
          { title: 'Fleet Operations', key: 'navigation.fleet', url: '/fleet', icon: 'lucideBus', roles: OPERATIONS_ROLES },
          { title: 'GPS Devices', key: 'navigation.devices', url: '/devices', icon: 'lucideRadioTower', roles: ['ADMIN', 'ORG_OWNER', 'ORG_MANAGER'] },
          { title: 'Live Tracking', key: 'navigation.tracking', url: '/tracking', icon: 'lucideMap', roles: ALL_ROLES },
        ],
      },
      {
        label: 'navigation.customersPayments',
        items: [
          { title: 'Users', key: 'navigation.users', url: '/users', icon: 'lucideUsers', roles: ADMIN_ROLES },
          {
            title: 'My Trips',
            key: 'navigation.myTrips',
            url: '/trips',
            icon: 'lucideRoute',
            roles: PASSENGER_ROLES,
          },
          {
            title: 'Transactions',
            key: 'navigation.transactions',
            url: '/transactions',
            icon: 'lucideFileText',
            roles: [...ADMIN_ROLES, ...PASSENGER_ROLES],
          },
          {
            title: 'Wallets',
            key: 'navigation.wallets',
            url: '/wallets',
            icon: 'lucideWallet',
            roles: [...ADMIN_ROLES, ...PASSENGER_ROLES],
          },
          {
            title: 'Travel Tickets',
            key: 'navigation.tickets',
            url: '/tickets',
            icon: 'lucideWallet',
            roles: ['ADMIN', 'ORG_OWNER', 'ORG_MANAGER'],
          },
          {
            title: 'Platform Ledger',
            key: 'navigation.ledger',
            url: '/ledger',
            icon: 'lucideLandmark',
            roles: LEDGER_ROLES,
          },
        ],
      },
      {
        label: 'navigation.organizations',
        items: [
          {
            title: 'Operators',
            key: 'navigation.operators',
            url: '/operators',
            icon: 'lucideBriefcase',
            roles: ADMIN_ROLES,
          },
          {
            title: 'Conductors',
            key: 'navigation.conductors',
            url: '/conductors',
            icon: 'lucideUsers',
            roles: OPERATIONS_ROLES,
          },
        ],
      },
      {
        label: 'navigation.system',
        items: [
          { title: 'Settings', key: 'navigation.settings', url: '/settings', icon: 'lucideSettings', roles: ALL_ROLES },
        ],
      },
    ];

    return groups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => this.canViewItem(item, role)),
      }))
      .filter((group) => group.items.length > 0);
  });

  private canViewItem(item: NavigationItem, role: AuthRole | undefined): boolean {
    return !item.roles?.length || (!!role && item.roles.includes(role));
  }
}
