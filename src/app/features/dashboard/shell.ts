import { Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '@core/auth/auth-service';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBarChart2, lucideDownload, lucideFileText, lucideFilter, lucideHome } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTabsImports } from '@spartan-ng/helm/tabs';
import { AnalyticsDashboard as AdminAnalyticsDashboard } from '../dashboards/dashboard-1/analytics/analytics';
import { OverviewDashboard as AdminOverviewDashboard } from '../dashboards/dashboard-1/overview/overview';
import { ReportsDashboard as AdminReportsDashboard } from '../dashboards/dashboard-1/reports/reports';
import Dashboard2 from '../dashboards/dashboard-2/dashboard-2';
import { OperatorAnalyticsDashboard } from '../dashboards/dashboard-2/operator-analytics';
import { OperatorReportsDashboard } from '../dashboards/dashboard-2/operator-reports';

@Component({
  selector: 'yugo-dashboard-shell',
  imports: [
    NgIcon,
    TranslocoModule,
    HlmButtonImports,
    HlmTabsImports,
    HlmSpinnerImports,
    AdminOverviewDashboard,
    AdminAnalyticsDashboard,
    AdminReportsDashboard,
    Dashboard2,
    OperatorAnalyticsDashboard,
    OperatorReportsDashboard,
  ],
  template: `
    <div *transloco="let t; prefix: 'dashboard.layout'">
      <header class="mb-8">
        <div class="flex w-full flex-col items-start justify-between gap-4 sm:flex-row">
          <div>
            <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">
              {{ isSuperAdmin() ? t('adminEyebrow') : t('operatorEyebrow') }}
            </p>
            <h1 class="text-3xl font-bold tracking-tight">{{ t('title') }}</h1>
          </div>

          <div class="flex gap-3">
            <button type="button" hlmBtn variant="outline">
              <ng-icon name="lucideFilter" />
              {{ t('actions.filter') }}
            </button>
            <button type="button" hlmBtn variant="default">
              <ng-icon name="lucideDownload" />
              {{ t('actions.export') }}
            </button>
          </div>
        </div>
      </header>

      <hlm-tabs class="space-y-2" [tab]="selectedTab()" (tabActivated)="onTabChange($event)">
        <hlm-tabs-list>
          <button type="button" hlmTabsTrigger="overview">
            <ng-icon name="lucideHome" />
            {{ t('tabs.overview') }}
          </button>
          <button type="button" hlmTabsTrigger="analytics">
            <ng-icon name="lucideBarChart2" />
            {{ t('tabs.analytics') }}
          </button>
          <button type="button" hlmTabsTrigger="reports">
            <ng-icon name="lucideFileText" />
            {{ t('tabs.reports') }}
          </button>
        </hlm-tabs-list>

        <div hlmTabsContent="overview">
          @defer (when selectedTab() === 'overview') {
            @if (isSuperAdmin()) {
              <adm-dashboard1-overview />
            } @else {
              <adm-dashboard-2 />
            }
          } @placeholder {
            <hlm-spinner />
          }
        </div>

        <div hlmTabsContent="analytics">
          @defer (when selectedTab() === 'analytics') {
            @if (isSuperAdmin()) {
              <adm-dashboard1-analytics />
            } @else {
              <adm-operator-dashboard-analytics />
            }
          } @placeholder {
            <hlm-spinner />
          }
        </div>

        <div hlmTabsContent="reports">
          @defer (when selectedTab() === 'reports') {
            @if (isSuperAdmin()) {
              <adm-dashboard1-reports />
            } @else {
              <adm-operator-dashboard-reports />
            }
          } @placeholder {
            <hlm-spinner />
          }
        </div>
      </hlm-tabs>
    </div>
  `,
  providers: [
    provideIcons({
      lucideFilter,
      lucideDownload,
      lucideHome,
      lucideBarChart2,
      lucideFileText,
    }),
  ],
})
export class YugoDashboardShell {
  private readonly _authService = inject(AuthService);

  protected readonly isSuperAdmin = this._authService.isSuperAdmin;
  protected readonly selectedTab = signal<'overview' | 'analytics' | 'reports'>('overview');
  protected readonly dashboardMode = computed(() => (this.isSuperAdmin() ? 'admin' : 'operator'));

  protected onTabChange(tab: string) {
    this.selectedTab.set(tab as 'overview' | 'analytics' | 'reports');
  }
}
