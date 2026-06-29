import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required, submit } from '@angular/forms/signals';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { FARE_MODES, FareMode, Route } from '@shared/models/route-stop';
import { RoutesService } from '../../service/routes.service';

interface RouteFormModel {
  code: string;
  name: string;
  baseFare: string;
  fareMode: FareMode | null;
  farePerKm: string;
  flatFare: string;
}

@Component({
  selector: 'adm-route-form',
  imports: [HlmDialogImports, HlmInputImports, HlmFieldImports, HlmButtonImports, HlmSpinnerImports, HlmSelectImports, TranslocoModule, FormField, FormRoot],
  host: { class: 'flex flex-col gap-4' },
  template: `
    <hlm-dialog-header *transloco="let t; prefix: 'routes.routeForm'">
      <h3 hlmDialogTitle>{{ isEdit ? t('editTitle') : t('createTitle') }}</h3>
      <p hlmDialogDescription>{{ isEdit ? t('editDescription') : t('createDescription') }}</p>
    </hlm-dialog-header>

    <form
      *transloco="let t; prefix: 'routes.routeForm'"
      class="flex w-full flex-col gap-4 overflow-y-auto p-2 sm:max-h-[min(560px,80vh)]"
      [formRoot]="routeForm"
    >
      <div class="grid gap-4 sm:grid-cols-2">
        <hlm-field>
          <hlm-field-label>{{ t('label.code') }}</hlm-field-label>
          @if (isEdit) {
            <input hlmInput [value]="codeValue" [placeholder]="t('placeholder.code')" readonly />
          } @else {
            <input hlmInput [formField]="routeForm.code" [placeholder]="t('placeholder.code')" />
          }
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
    </form>

    <hlm-dialog-footer *transloco="let t; prefix: 'buttons'">
      <button type="button" hlmBtn variant="outline" (click)="closeDialog()">{{ t('cancel') }}</button>
      <button type="button" hlmBtn (click)="onSubmit()" [disabled]="routeForm().submitting()">
        @if (routeForm().submitting()) {
          <hlm-spinner />
        }
        {{ t('save') }}
      </button>
    </hlm-dialog-footer>
  `,
})
export class RouteForm {
  private readonly _routesService = inject(RoutesService);
  private readonly _transloco = inject(TranslocoService);
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _ctx = injectBrnDialogContext<{ route?: Route }>();

  protected readonly fareModes = FARE_MODES;
  protected readonly isEdit = !!this._ctx.route;
  protected readonly codeValue = this._ctx.route?.code ?? '';

  private readonly _model = signal<RouteFormModel>({
    code: this._ctx.route?.code ?? '',
    name: this._ctx.route?.name ?? '',
    baseFare: this._ctx.route?.baseFare?.toString() ?? '',
    fareMode: this._ctx.route?.fareMode ?? null,
    farePerKm: this._ctx.route?.farePerKm?.toString() ?? '',
    flatFare: this._ctx.route?.flatFare?.toString() ?? '',
  });

  protected readonly routeForm = form(this._model, (schema) => {
    required(schema.code);
    required(schema.name);
    required(schema.baseFare);
    required(schema.fareMode);
  });

  onSubmit() {
    submit(this.routeForm, async () => {
      const code = this.routeForm.code().value();
      const name = this.routeForm.name().value();
      const baseFare = parseFloat(this.routeForm.baseFare().value());
      const fareMode = this.routeForm.fareMode().value() as FareMode;
      const farePerKm = this.routeForm.farePerKm().value() ? parseFloat(this.routeForm.farePerKm().value()) : null;
      const flatFare = this.routeForm.flatFare().value() ? parseFloat(this.routeForm.flatFare().value()) : null;

      const obs$ = this.isEdit
        ? this._routesService.updateRoute(this._ctx.route!.routeId ?? this._ctx.route!.id ?? '', { name, baseFare, fareMode, farePerKm, flatFare })
        : this._routesService.createRoute({ code, name, baseFare, fareMode, farePerKm, flatFare });

      obs$.subscribe({
        next: () => {
          toast.success(this.isEdit ? 'Route updated' : 'Route created');
          this._dialogRef.close(true);
        },
        error: () => {
          toast.error(this.isEdit ? 'Unable to update route' : 'Unable to create route');
        },
      });
    });
  }

  protected closeDialog(): void {
    this._dialogRef.close();
  }
}
