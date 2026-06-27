import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth-service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { AuthLayout } from '../layout';

@Component({
  selector: 'adm-passenger-notice',
  standalone: true,
  imports: [CommonModule, HlmButtonImports, AuthLayout],
  templateUrl: './passenger-notice.html',
})
export default class PassengerNoticeComponent {
  private readonly authService = inject(AuthService);

  protected readonly phoneAppUrl = 'https://yugoo.online';

  protected logout(): Promise<boolean> {
    return this.authService.logout();
  }
}
