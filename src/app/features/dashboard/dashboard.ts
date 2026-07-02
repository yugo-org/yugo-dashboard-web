import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { AuthService } from '@core/auth/auth-service';
import PassengerDashboard from './passenger-dashboard';
import { YugoDashboardShell } from './shell';

@Component({
  selector: 'yugo-central-dashboard',
  imports: [CommonModule, YugoDashboardShell, PassengerDashboard],
  template: `
    <div class="flex min-h-full flex-col pb-6">
      @if (isPassenger()) {
        <yugo-passenger-dashboard />
      } @else {
        <yugo-dashboard-shell />
      }
    </div>
  `,
})
export default class CentralDashboard {
  private readonly _auth = inject(AuthService);
  protected readonly isPassenger = this._auth.isPassenger;
}
