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
import { STOP_CLASSES, Stop, StopClass } from '@shared/models/route-stop';
import { RoutesService } from '../../service/routes.service';

interface StopFormModel {
  code: string;
  name: string;
  landmark: string;
  latitude: string;
  longitude: string;
  detectionRadius: string;
  stopClass: StopClass | null;
}

@Component({
  selector: 'adm-stop-form',
  imports: [HlmDialogImports, HlmInputImports, HlmFieldImports, HlmButtonImports, HlmSpinnerImports, HlmSelectImports, TranslocoModule, FormField, FormRoot],
  host: { class: 'flex flex-col gap-4' },
  template: `
    <hlm-dialog-header *transloco="let t; prefix: 'routes.stopForm'">
      <h3 hlmDialogTitle>{{ isEdit ? t('editTitle') : t('createTitle') }}</h3>
      <p hlmDialogDescription>{{ isEdit ? t('editDescription') : t('createDescription') }}</p>
    </hlm-dialog-header>

    <form
      *transloco="let t; prefix: 'routes.stopForm'"
      class="flex w-full flex-col gap-4 overflow-y-auto p-2 sm:max-h-[min(560px,80vh)]"
      [formRoot]="stopForm"
    >
      <div class="grid gap-4 sm:grid-cols-2">
        <hlm-field>
          <hlm-field-label>{{ t('label.code') }}</hlm-field-label>
          @if (isEdit) {
            <input hlmInput [value]="stopForm.code().value()" [placeholder]="t('placeholder.code')" readonly />
          } @else {
            <input hlmInput [formField]="stopForm.code" [placeholder]="t('placeholder.code')" />
          }
          @for (error of stopForm.code().errors(); track error.kind) {
            <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
          }
        </hlm-field>

        <hlm-field>
          <hlm-field-label>{{ t('label.stopClass') }}</hlm-field-label>
          <hlm-select class="text-start" [formField]="stopForm.stopClass">
            <hlm-select-trigger class="w-full">
              <hlm-select-placeholder>{{ t('placeholder.stopClass') }}</hlm-select-placeholder>
            </hlm-select-trigger>
            <hlm-select-content *hlmSelectPortal>
              @for (cls of stopClasses; track cls) {
                <hlm-select-item [value]="cls">{{ cls }}</hlm-select-item>
              }
            </hlm-select-content>
          </hlm-select>
        </hlm-field>
      </div>

      <hlm-field>
        <hlm-field-label>{{ t('label.name') }}</hlm-field-label>
        <input hlmInput [formField]="stopForm.name" [placeholder]="t('placeholder.name')" />
        @for (error of stopForm.name().errors(); track error.kind) {
          <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
        }
      </hlm-field>

      <hlm-field>
        <hlm-field-label>{{ t('label.landmark') }}</hlm-field-label>
        <input hlmInput [formField]="stopForm.landmark" [placeholder]="t('placeholder.landmark')" />
      </hlm-field>

      <div class="grid gap-4 sm:grid-cols-3">
        <hlm-field>
          <hlm-field-label>{{ t('label.latitude') }}</hlm-field-label>
          <input hlmInput type="number" [formField]="stopForm.latitude" [placeholder]="t('placeholder.latitude')" step="0.0001" />
          @for (error of stopForm.latitude().errors(); track error.kind) {
            <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
          }
        </hlm-field>

        <hlm-field>
          <hlm-field-label>{{ t('label.longitude') }}</hlm-field-label>
          <input hlmInput type="number" [formField]="stopForm.longitude" [placeholder]="t('placeholder.longitude')" step="0.0001" />
          @for (error of stopForm.longitude().errors(); track error.kind) {
            <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
          }
        </hlm-field>

        <hlm-field>
          <hlm-field-label>{{ t('label.detectionRadius') }}</hlm-field-label>
          <input hlmInput type="number" [formField]="stopForm.detectionRadius" [placeholder]="t('placeholder.detectionRadius')" />
        </hlm-field>
      </div>
    </form>

    <hlm-dialog-footer *transloco="let t; prefix: 'buttons'">
      <button type="button" hlmBtn variant="outline" (click)="closeDialog()">{{ t('cancel') }}</button>
      <button type="button" hlmBtn (click)="onSubmit()" [disabled]="stopForm().submitting()">
        @if (stopForm().submitting()) {
          <hlm-spinner />
        }
        {{ t('save') }}
      </button>
    </hlm-dialog-footer>
  `,
})
export class StopForm {
  private readonly _routesService = inject(RoutesService);
  private readonly _transloco = inject(TranslocoService);
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _ctx = injectBrnDialogContext<{ stop?: Stop }>();

  protected readonly stopClasses = STOP_CLASSES;
  protected readonly isEdit = !!this._ctx.stop;

  private readonly _model = signal<StopFormModel>({
    code: this._ctx.stop?.code ?? '',
    name: this._ctx.stop?.name ?? '',
    landmark: this._ctx.stop?.landmark ?? '',
    latitude: this._ctx.stop?.latitude?.toString() ?? '',
    longitude: this._ctx.stop?.longitude?.toString() ?? '',
    detectionRadius: this._ctx.stop?.detectionRadius?.toString() ?? '50',
    stopClass: this._ctx.stop?.stopClass ?? null,
  });

  protected readonly stopForm = form(this._model, (schema) => {
    required(schema.code);
    required(schema.name);
    required(schema.latitude);
    required(schema.longitude);
  });

  onSubmit() {
    submit(this.stopForm, async () => {
      const payload = {
        code: this.stopForm.code().value(),
        name: this.stopForm.name().value(),
        landmark: this.stopForm.landmark().value() || null,
        latitude: parseFloat(this.stopForm.latitude().value()),
        longitude: parseFloat(this.stopForm.longitude().value()),
        detectionRadius: this.stopForm.detectionRadius().value() ? parseInt(this.stopForm.detectionRadius().value(), 10) : undefined,
        stopClass: (this.stopForm.stopClass().value() as StopClass) || undefined,
      };

      const obs$ = this.isEdit
        ? this._routesService.updateStop(this._ctx.stop!.stopId ?? this._ctx.stop!.id ?? '', payload)
        : this._routesService.createStop(payload);

      obs$.subscribe({
        next: () => {
          toast.success(this.isEdit ? 'Stop updated' : 'Stop created');
          this._dialogRef.close(true);
        },
        error: () => {
          toast.error(this.isEdit ? 'Unable to update stop' : 'Unable to create stop');
        },
      });
    });
  }

  protected closeDialog(): void {
    this._dialogRef.close();
  }
}
