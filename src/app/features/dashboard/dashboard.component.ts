import { Component, signal, computed } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { YugoStatCardComponent } from '@shared/components/yugo-stat-card/yugo-stat-card.component';
import { YugoStatusBadgeComponent } from '@shared/components/yugo-status-badge/yugo-status-badge.component';
import { MOCK_TRIPS, MOCK_USERS, MOCK_BUS_POSITIONS } from '@core/mock-data';
import { Trip, User } from '@core/models/index';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    CurrencyPipe,
    YugoStatCardComponent,
    YugoStatusBadgeComponent
  ],
  template: `
    <div class="space-y-6 pb-6">
      <!-- Stats Row -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <yugo-stat-card
          label="Total Users"
          [value]="totalUsers()"
          unit="users"
          trend="+12%"
          [trendUp]="true"
          icon="👥"
        ></yugo-stat-card>
        
        <yugo-stat-card
          label="Active Trips Today"
          [value]="activeTodayCount()"
          unit="trips"
          trend="+8%"
          [trendUp]="true"
          icon="🚍"
        ></yugo-stat-card>
        
        <yugo-stat-card
          label="Wallet Volume"
          [value]="(walletVolume() | currency:'NPR':'symbol':'1.0-0') || 'NPR 0'"
          trend="+15%"
          [trendUp]="true"
          icon="💰"
        ></yugo-stat-card>
        
        <yugo-stat-card
          label="Active Buses"
          [value]="activeBuses()"
          unit="buses"
          trend="-3%"
          [trendUp]="false"
          icon="🚌"
        ></yugo-stat-card>
      </div>

      <!-- Charts Row -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Revenue Chart -->
        <div class="lg:col-span-2 yugo-card">
          <div class="mb-6">
            <h2 class="text-heading font-semibold text-yugo-ink">Revenue Trends</h2>
            <p class="text-body text-yugo-ink-secondary">Last 30 days</p>
          </div>
          
          <div class="flex gap-2 mb-6">
            <button class="px-3 py-1 text-sm rounded-lg bg-yugo-primary text-white">7D</button>
            <button class="px-3 py-1 text-sm rounded-lg hover:bg-yugo-bg-page">30D</button>
            <button class="px-3 py-1 text-sm rounded-lg hover:bg-yugo-bg-page">90D</button>
          </div>

          <div class="h-64 bg-yugo-bg-page rounded-lg p-4 flex items-end justify-between">
            @for (day of revenueChartData(); track $index) {
              <div class="flex flex-col items-center flex-1">
                <div
                  class="w-full bg-yugo-primary rounded-t opacity-75"
                  [style.height.%]="day.value"
                ></div>
                <p class="text-caption text-yugo-ink-muted mt-2">{{ day.label }}</p>
              </div>
            }
          </div>
        </div>

        <!-- Trip Breakdown -->
        <div class="yugo-card">
          <div class="mb-6">
            <h2 class="text-heading font-semibold text-yugo-ink">Trip Breakdown</h2>
            <p class="text-body text-yugo-ink-secondary">By user type</p>
          </div>

          <div class="space-y-4">
            @for (item of tripBreakdown(); track item.label) {
              <div>
                <div class="flex items-center justify-between mb-2">
                  <span class="text-sm font-medium text-yugo-ink">{{ item.label }}</span>
                  <span class="text-sm font-semibold text-yugo-primary">{{ item.value }}%</span>
                </div>
                <div class="h-2 bg-yugo-bg-page rounded-full overflow-hidden">
                  <div
                    class="h-full rounded-full"
                    [style.width.%]="item.value"
                    [style.backgroundColor]="item.color"
                  ></div>
                </div>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Recent Trips Table -->
      <div class="yugo-card">
        <div class="mb-6 flex items-center justify-between">
          <div>
            <h2 class="text-heading font-semibold text-yugo-ink">Recent Trips</h2>
            <p class="text-body text-yugo-ink-secondary">Latest activity on platform</p>
          </div>
          <a href="/transactions" class="text-sm font-medium text-yugo-primary hover:text-yugo-primary-dark">
            View all →
          </a>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-yugo-border">
                <th class="text-left py-3 px-4 text-sm font-semibold text-yugo-ink-secondary">User</th>
                <th class="text-left py-3 px-4 text-sm font-semibold text-yugo-ink-secondary">Route</th>
                <th class="text-left py-3 px-4 text-sm font-semibold text-yugo-ink-secondary">From</th>
                <th class="text-left py-3 px-4 text-sm font-semibold text-yugo-ink-secondary">To</th>
                <th class="text-left py-3 px-4 text-sm font-semibold text-yugo-ink-secondary">Fare</th>
                <th class="text-left py-3 px-4 text-sm font-semibold text-yugo-ink-secondary">Time</th>
                <th class="text-left py-3 px-4 text-sm font-semibold text-yugo-ink-secondary">Status</th>
              </tr>
            </thead>
            <tbody>
              @for (trip of recentTrips(); track trip.id) {
                <tr class="border-b border-yugo-border-light hover:bg-yugo-primary-tint transition-colors">
                  <td class="py-3 px-4 text-sm text-yugo-ink">{{ getUserName(trip.userId) }}</td>
                  <td class="py-3 px-4 text-sm text-yugo-ink">KTM-{{ getRouteId(trip.routeId) }}</td>
                  <td class="py-3 px-4 text-sm text-yugo-ink-secondary">{{ getStopName(trip.boardStopId) }}</td>
                  <td class="py-3 px-4 text-sm text-yugo-ink-secondary">{{ getStopName(trip.alightStopId) }}</td>
                  <td class="py-3 px-4 text-sm font-semibold text-yugo-success">{{ trip.fare }} NPR</td>
                  <td class="py-3 px-4 text-sm text-yugo-ink-muted">{{ formatTime(trip.boardedAt) }}</td>
                  <td class="py-3 px-4 text-sm">
                    <yugo-status-badge
                      [status]="trip.status"
                      [variant]="getStatusVariant(trip.status)"
                    ></yugo-status-badge>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class DashboardComponent {
  private trips = signal(MOCK_TRIPS);
  private users = signal(MOCK_USERS);
  private buses = signal(MOCK_BUS_POSITIONS);

  totalUsers = computed(() => this.users().length);
  activeTodayCount = computed(() => {
    const today = new Date().toDateString();
    return this.trips().filter(t => new Date(t.boardedAt).toDateString() === today).length;
  });
  
  walletVolume = computed(() => {
    return this.trips()
      .filter(t => new Date(t.boardedAt).toDateString() === new Date().toDateString())
      .reduce((sum, t) => sum + t.fare, 0);
  });

  activeBuses = computed(() => {
    const cutoff = Date.now() - 2 * 60000; // 2 minutes
    return this.buses().filter(b => new Date(b.updatedAt).getTime() > cutoff).length;
  });

  recentTrips = computed(() => this.trips().slice(0, 10));

  revenueChartData = computed(() => {
    const data = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayTrips = this.trips().filter(t => 
        new Date(t.boardedAt).toDateString() === date.toDateString()
      );
      const revenue = dayTrips.reduce((sum, t) => sum + t.fare, 0);
      data.push({
        label: date.getDate(),
        value: Math.min(100, (revenue / 500) * 100) || 10
      });
    }
    return data;
  });

  tripBreakdown = computed(() => {
    const regular = this.users().filter(u => u.userType === 'REGULAR').length;
    const student = this.users().filter(u => u.userType === 'STUDENT').length;
    const elderly = this.users().filter(u => u.userType === 'ELDERLY').length;
    const total = regular + student + elderly;

    return [
      { label: 'Regular', value: Math.round((regular / total) * 100), color: 'var(--yugo-chart-1)' },
      { label: 'Student', value: Math.round((student / total) * 100), color: 'var(--yugo-chart-3)' },
      { label: 'Elderly', value: Math.round((elderly / total) * 100), color: 'var(--yugo-chart-2)' },
    ];
  });

  getUserName(userId: string): string {
    return this.users().find(u => u.id === userId)?.name || 'Unknown User';
  }

  getStopName(stopId: number): string {
    const stops = ['Ratna Park', 'Koteshwor', 'Kalanki', 'Maitighar', 'Sundhara'];
    return stops[stopId - 1] || `Stop ${stopId}`;
  }

  formatTime(timestamp: string): string {
    return new Date(timestamp).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  }

  getStatusVariant(status: string): 'success' | 'warning' | 'error' {
    if (status === 'COMPLETED') return 'success';
    if (status === 'PENDING') return 'warning';
    return 'error';
  }

  getRouteId(routeId: number): string {
    return String(routeId).padStart(3, '0');
  }
}
