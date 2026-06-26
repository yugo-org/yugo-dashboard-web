import { Component, signal, computed } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { YugoStatCardComponent } from '@shared/components/yugo-stat-card/yugo-stat-card';
import { YugoStatusBadgeComponent } from '@shared/components/yugo-status-badge/yugo-status-badge';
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
  templateUrl:'./dashboard.html',
  styleUrl: './dashboard.css'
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
