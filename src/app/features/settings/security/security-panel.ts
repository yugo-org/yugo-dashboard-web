import { Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideInfo } from '@ng-icons/lucide';

/**
 * yugo-auth only exposes OTP-based password reset (/auth/password/reset) and an
 * ADMIN-only password set. There is no self-service "change password while
 * logged in" endpoint, so the panel says so instead of faking a save.
 */
@Component({
  selector: 'adm-settings-security',
  templateUrl: './security-panel.html',
  imports: [NgIcon, TranslocoModule],
  providers: [provideIcons({ lucideInfo })],
})
export class SettingsSecurity {}
