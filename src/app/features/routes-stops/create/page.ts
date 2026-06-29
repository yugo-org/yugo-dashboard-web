import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { FARE_MODES, FareMode } from '@shared/models/route-stop';
import { RoutesService } from '../service/routes.service';

interface CreateRouteFormModel {
  code: string;
  name: string;
  baseFare: string;
  fareMode: FareMode | null;
  farePerKm: string;
  flatFare: string;
}

@Component({
  selector: 'yugo-create-route-page',
  imports: [
    RouterLink,
    NgIcon,
    TranslocoModule,
    HlmButtonImports,
    HlmCardImports,
    HlmFieldImports,
    HlmInputImports,
    HlmSelectImports,
    HlmSpinnerImports,
    FormField,
    FormRoot,
  ],
  providers: [provideIcons({ lucideChevronLeft })],
  template: `
    <div class="@container/main flex flex-1 flex-col gap-6">
      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-4 border-b lg:flex-row lg:items-start lg:justify-between">
          <div class="space-y-2">
            <a routerLink="/routes" hlmBtn variant="ghost" size="sm" class="-ml-2 mb-1">
              <ng-icon name="lucideChevronLeft" />
              Back to routes
            </a>
            <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">Routes & Stops</p>
            <div>
              <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">Create route</h1>
              <p hlmCardDescription class="mt-2 max-w-3xl text-base">
                Define a new service corridor with fare policy. The route code cannot be changed after creation.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section hlmCard>
        <div hlmCardHeader class="border-b">
          <h2 hlmCardTitle class="text-xl font-semibold">Route details</h2>
        </div>
        <div hlmCardContent class="pt-6">
          <form
            *transloco="let t; prefix: 'routes.routeForm'"
            class="flex w-full max-w-2xl flex-col gap-4"
            [formRoot]="routeForm"
          >
            <div class="grid gap-4 sm:grid-cols-2">
              <hlm-field>
                <hlm-field-label>{{ t('label.code') }}</hlm-field-label>
                <input hlmInput [formField]="routeForm.code" [placeholder]="t('placeholder.code')" />
                @for (error of routeForm.code().errors(); track error.kind) {
                  <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
                }
              </hlm-field>

              <hlm-field>
                <hlm-field-label>{{ t('label.fareMode') }}</hlm-field-label>
                <hlm-select class="text-start" [formField]="routeForm.fareMode">
                  <hlm-select-trigger class="w-full">
                    <hlm-select-placeholder>{{ t('placeholder.fareMode') }}</hlm-select-placeholder>
                  </hlm-select-trigger>
                  <hlm-select-content *hlmSelectPortal>
                    @for (mode of fareModes; track mode) {
                      <hlm-select-item [value]="mode">{{ mode }}</hlm-select-item>
                    }
                  </hlm-select-content>
                </hlm-select>
                @for (error of routeForm.fareMode().errors(); track error.kind) {
                  <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
                }
              </hlm-field>
            </div>

            <hlm-field>
              <hlm-field-label>{{ t('label.name') }}</hlm-field-label>
              <input hlmInput [formField]="routeForm.name" [placeholder]="t('placeholder.name')" />
              @for (error of routeForm.name().errors(); track error.kind) {
                <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
              }
            </hlm-field>

            <div class="grid gap-4 sm:grid-cols-3">
              <hlm-field>
                <hlm-field-label>{{ t('label.baseFare') }}</hlm-field-label>
                <input hlmInput type="number" [formField]="routeForm.baseFare" [placeholder]="t('placeholder.baseFare')" />
                @for (error of routeForm.baseFare().errors(); track error.kind) {
                  <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
                }
              </hlm-field>

              <hlm-field>
                <hlm-field-label>{{ t('label.farePerKm') }}</hlm-field-label>
                <input hlmInput type="number" [formField]="routeForm.farePerKm" [placeholder]="t('placeholder.farePerKm')" />
              </hlm-field>

              <hlm-field>
                <hlm-field-label>{{ t('label.flatFare') }}</hlm-field-label>
                <input hlmInput type="number" [formField]="routeForm.flatFare" [placeholder]="t('placeholder.flatFare')" />
              </hlm-field>
            </div>

            <div class="flex items-center gap-3 pt-2" *transloco="let t; prefix: 'buttons'">
              <button type="button" hlmBtn variant="outline" routerLink="/routes">{{ t('cancel') }}</button>
              <button type="button" hlmBtn (click)="onSubmit()" [disabled]="routeForm().submitting()">
                @if (routeForm().submitting()) {
                  <hlm-spinner />
                }
                {{ t('save') }}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  `,
})
export default class CreateRoutePage {
  private readonly _routesService = inject(RoutesService);
  private readonly _transloco = inject(TranslocoService);
  private readonly _router = inject(Router);

  protected readonly fareModes = FARE_MODES;
  protected readonly isSubmitting = signal(false);

  private readonly _model = signal<CreateRouteFormModel>({
    code: '',
    name: '',
    baseFare: '',
    fareMode: null,
    farePerKm: '',
    flatFare: '',
  });

  protected readonly routeForm = form(this._model, (schema) => {
    required(schema.code);
    required(schema.name);
    required(schema.baseFare);
    required(schema.fareMode);
  });

  onSubmit(): void {
    submit(this.routeForm, async () => {
      const code = this.routeForm.code().value();
      const name = this.routeForm.name().value();
      const baseFare = parseFloat(this.routeForm.baseFare().value());
      const fareMode = this.routeForm.fareMode().value() as FareMode;
      const farePerKm = this.routeForm.farePerKm().value() ? parseFloat(this.routeForm.farePerKm().value()) : null;
      const flatFare = this.routeForm.flatFare().value() ? parseFloat(this.routeForm.flatFare().value()) : null;

      this._routesService.createRoute({ code, name, baseFare, fareMode, farePerKm, flatFare }).subscribe({
        next: () => {
          toast.success(this._transloco.translate('routes.toast.routeCreated'));
          this._router.navigate(['/routes']);
        },
        error: () => {
          toast.error(this._transloco.translate('routes.toast.routeCreateFailed'));
        },
      });
    });
  }
}
