import { Component, effect, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { AuthService } from '@core/auth/auth-service';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { toast } from '@spartan-ng/brain/sonner';

import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';

import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { EMPTY, firstValueFrom } from 'rxjs';
import { ApiUsersService } from '../../users/service/api-user.service';

@Component({
  selector: 'adm-settings-account',
  templateUrl: './account-panel.html',

  imports: [
    HlmButtonImports,
    HlmFieldImports,
    HlmInputImports,
    HlmLabelImports,
    HlmSeparatorImports,
    FormField,
    FormRoot,
    HlmSpinner,
    TranslocoModule,
  ],
})
export class SettingsAccount {
  private readonly _authService = inject(AuthService);
  private readonly _usersService = inject(ApiUsersService);
  private readonly _transloco = inject(TranslocoService);

  // ==========================================
  // State
  // ==========================================

  protected readonly user = this._authService.currentUser;

  // Only fullName/email are persisted by PATCH /users/{id}; phone is login identity and read-only here.
  protected readonly accountModel = signal({
    name: this.user()?.fullName ?? '',
    email: '',
  });

  protected readonly phone = signal(this.user()?.phone ?? '');

  protected readonly profileResource = rxResource({
    params: () => this.user()?.id,
    stream: ({ params }) => (params ? this._usersService.getUser(params) : EMPTY),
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

  constructor() {
    effect(() => {
      const profile = this.profileResource.value();
      if (profile) {
        this.accountModel.set({ name: profile.fullName ?? '', email: profile.email ?? '' });
        this.phone.set(profile.phone ?? '');
      }
    });
  }

  // ==========================================
  // Private Methods
  // ==========================================

  private async saveAccount(): Promise<void> {
    const userId = this.user()?.id;
    if (!userId) return;

    const { name, email: emailValue } = this.accountModel();

    try {
      await firstValueFrom(this._usersService.updateUserProfile(userId, { fullName: name, email: emailValue }));
      const current = this.user();
      if (current) {
        this._authService.setUser({ ...current, fullName: name });
      }
      toast.success(this._transloco.translate('settings.account.saved'));
    } catch {
      toast.error(this._transloco.translate('settings.account.saveFailed'));
    }
  }
}
