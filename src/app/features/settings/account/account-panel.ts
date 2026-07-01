import { Component, computed, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { AuthService } from '@core/auth/auth-service';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideGlobe } from '@ng-icons/lucide';
import { CountryPicker } from '@shared/components/country-picker/country-picker';
import { PhoneNumberPicker } from '@shared/components/phone-number-picker/phone-number-picker';
import { countries } from '@shared/countries';

import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';

import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { HlmTextareaImports } from '@spartan-ng/helm/textarea';

@Component({
  selector: 'adm-settings-account',
  templateUrl: './account-panel.html',

  imports: [
    HlmButtonImports,
    NgIcon,
    HlmFieldImports,
    HlmInputImports,
    HlmLabelImports,
    HlmSelectImports,
    HlmSeparatorImports,
    HlmTextareaImports,
    FormField,
    FormRoot,
    CountryPicker,
    PhoneNumberPicker,
    HlmSpinner,
    TranslocoModule,
  ],
  providers: [
    provideIcons({
      lucideGlobe,
    }),
  ],
})
export class SettingsAccount {
  private readonly _authService = inject(AuthService);

  // ==========================================
  // State
  // ==========================================

  protected readonly languages = ['en', 'np'];
  protected readonly user = computed(() => this._authService.currentUser());

  protected readonly accountModel = signal({
    name: this.user()?.fullName ?? 'Yugo User',
    username: this.user()?.phone ?? '+977-9800000000',
    title: this.user()?.role?.replaceAll('_', ' ') ?? 'Passenger',
    company: this.user()?.orgId ? 'Assigned Yugo transport organization' : 'Yugo Passenger Network',
    about:
      'Yugo connects passengers, conductors, operators, wallets, routes, and live vehicle data for public transport in Kathmandu Valley.',
    email: '',
    phone: this.user()?.phone ?? '+9779800000000',
    country: countries.find((c) => c.iso === 'np') || null,
    language: 'en',
  });

  protected readonly accountForm = form(
    this.accountModel,
    (schema) => {
      required(schema.name);
      required(schema.email);
      email(schema.email);
    },
    {
      submission: {
        action: async () => this.saveAccount(),
      },
    }
  );

  // ==========================================
  // Private Methods
  // ==========================================

  private async saveAccount(): Promise<void> {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    console.log('Account saved:', this.accountModel());
  }
}
