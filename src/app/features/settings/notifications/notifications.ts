import { Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideInfo } from '@ng-icons/lucide';

// No notification-preference API exists yet, so nothing here can be saved.
@Component({
  selector: 'adm-settings-notifications',
  templateUrl: './notifications.html',
  imports: [NgIcon, TranslocoModule],
  providers: [provideIcons({ lucideInfo })],
})
export class SettingsNotifications {}
