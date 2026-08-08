import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideInfo } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';

// Yugo has no subscription billing; top-ups run through Khalti on the wallet.
@Component({
  selector: 'adm-settings-plan-billing',
  templateUrl: './plan-billing.html',
  imports: [RouterLink, NgIcon, HlmButtonImports, TranslocoModule],
  providers: [provideIcons({ lucideInfo })],
})
export class SettingsPlanBilling {}
