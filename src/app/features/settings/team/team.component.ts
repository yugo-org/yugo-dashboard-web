import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideInfo } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';

// Membership is org-scoped and lives on the organization detail page; there is
// no invite-by-email endpoint, so this panel points at the real screen.
@Component({
  selector: 'adm-settings-team',
  templateUrl: './team.component.html',
  imports: [RouterLink, NgIcon, HlmButtonImports, TranslocoModule],
  providers: [provideIcons({ lucideInfo })],
})
export class SettingsTeam {}
