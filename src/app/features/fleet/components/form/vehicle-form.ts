import { Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '@core/auth/auth-service';
import { form, FormField, FormRoot, min, required, submit } from '@angular/forms/signals';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { CreateVehiclePayload, VEHICLE_FUEL_TYPES, VEHICLE_TYPES, VehicleFuelType, VehicleType } from '@shared/models/vehicle';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { VehiclesService } from '../../service/vehicles.service';

interface VehicleFormModel {
  registrationNumber: string;
  vehicleType: VehicleType | '';
  make: string;
  model: string;
  year: number | null;
  capacity: number | null;
  fuelType: VehicleFuelType | '';
  orgId: string;
}

@Component({
  selector: 'adm-vehicle-form',
  imports: [
    HlmDialogImports,
    HlmInputImports,
    HlmFieldImports,
    HlmButtonImports,
    HlmSpinnerImports,
    HlmSelectImports,
    TranslocoModule,
    FormField,
    FormRoot,
  ],
  host: { class: 'flex flex-col gap-4' },
  template: `
    <hlm-dialog-header *transloco="let t; prefix: 'fleet.vehicleForm'">
      <h3 hlmDialogTitle>{{ t('title') }}</h3>
      <p hlmDialogDescription>{{ t(isAdmin() ? 'adminDescription' : 'operatorDescription') }}</p>
    </hlm-dialog-header>

    <form *transloco="let t; prefix: 'fleet.vehicleForm'" class="flex w-full flex-col gap-4 overflow-y-auto p-2 sm:max-h-[min(640px,80vh)]" [formRoot]="vehicleForm">
      <hlm-field>
        <hlm-field-label>{{ t('label.registrationNumber') }}</hlm-field-label>
        <input hlmInput [formField]="vehicleForm.registrationNumber" [placeholder]="t('placeholder.registrationNumber')" />
        @for (error of vehicleForm.registrationNumber().errors(); track error.kind) {
          <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
        }
      </hlm-field>

      <hlm-field>
        <hlm-field-label>{{ t('label.vehicleType') }}</hlm-field-label>
        <hlm-select class="text-start" [formField]="vehicleForm.vehicleType">
          <hlm-select-trigger class="w-full">
            <hlm-select-placeholder>{{ t('placeholder.vehicleType') }}</hlm-select-placeholder>
          </hlm-select-trigger>
          <hlm-select-content *hlmSelectPortal>
            @for (option of vehicleTypes; track option) {
              <hlm-select-item [value]="option">{{ option }}</hlm-select-item>
            }
          </hlm-select-content>
        </hlm-select>
      </hlm-field>

      <div class="grid gap-4 sm:grid-cols-2">
        <hlm-field>
          <hlm-field-label>{{ t('label.make') }}</hlm-field-label>
          <input hlmInput [formField]="vehicleForm.make" [placeholder]="t('placeholder.make')" />
          @for (error of vehicleForm.make().errors(); track error.kind) {
            <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
          }
        </hlm-field>

        <hlm-field>
          <hlm-field-label>{{ t('label.model') }}</hlm-field-label>
          <input hlmInput [formField]="vehicleForm.model" [placeholder]="t('placeholder.model')" />
          @for (error of vehicleForm.model().errors(); track error.kind) {
            <hlm-field-error *transloco="let te">{{ te('validation.' + error.kind) }}</hlm-field-error>
          }
        </hlm-field>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <hlm-field>
          <hlm-field-label>{{ t('label.year') }}</hlm-field-label>
          <input hlmInput type="number" [formField]="vehicleForm.year" [placeholder]="t('placeholder.year')" />
        </hlm-field>

        <hlm-field>
          <hlm-field-label>{{ t('label.capacity') }}</hlm-field-label>
          <input hlmInput type="number" [formField]="vehicleForm.capacity" [placeholder]="t('placeholder.capacity')" />
        </hlm-field>
      </div>

      <hlm-field>
        <hlm-field-label>{{ t('label.fuelType') }}</hlm-field-label>
        <hlm-select class="text-start" [formField]="vehicleForm.fuelType">
          <hlm-select-trigger class="w-full">
            <hlm-select-placeholder>{{ t('placeholder.fuelType') }}</hlm-select-placeholder>
          </hlm-select-trigger>
          <hlm-select-content *hlmSelectPortal>
            @for (option of fuelTypes; track option) {
              <hlm-select-item [value]="option">{{ option }}</hlm-select-item>
            }
          </hlm-select-content>
        </hlm-select>
      </hlm-field>

      @if (isAdmin() && !lockedOrg) {
        <hlm-field>
          <hlm-field-label>{{ t('label.orgId') }}</hlm-field-label>
          <input hlmInput [formField]="vehicleForm.orgId" [placeholder]="t('placeholder.orgId')" />
        </hlm-field>
      }
    </form>

    <hlm-dialog-footer *transloco="let t; prefix: 'buttons'">
      <button type="button" hlmBtn variant="outline" (click)="closeDialog()">{{ t('cancel') }}</button>
      <button type="button" hlmBtn (click)="onSubmit()" [disabled]="vehicleForm().submitting()">
        @if (vehicleForm().submitting()) {
          <hlm-spinner />
        }
        {{ t('save') }}
      </button>
    </hlm-dialog-footer>
  `,
})
export class VehicleForm {
  private readonly _vehiclesService = inject(VehiclesService);
  private readonly _transloco = inject(TranslocoService);
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _authService = inject(AuthService);
  // Present when opened from an organization — locks the vehicle to that org.
  private readonly _ctx = injectBrnDialogContext<{ orgId?: string }>({ optional: true });

  protected readonly isAdmin = this._authService.isAdmin;
  protected readonly lockedOrg = !!this._ctx?.orgId;
  protected readonly vehicleTypes = VEHICLE_TYPES;
  protected readonly fuelTypes = VEHICLE_FUEL_TYPES;

  private readonly _model = signal<VehicleFormModel>({
    registrationNumber: '',
    vehicleType: '',
    make: '',
    model: '',
    year: null,
    capacity: null,
    fuelType: '',
    orgId: this._ctx?.orgId ?? this._authService.currentUser()?.orgId ?? '',
  });

  protected readonly vehicleForm = form(this._model, (schema) => {
    required(schema.registrationNumber);
    required(schema.vehicleType);
    required(schema.make);
    required(schema.model);
    required(schema.year);
    required(schema.capacity);
    required(schema.fuelType);
    min(schema.capacity, 1);
    min(schema.year, 1900);
  });

  protected onSubmit(): void {
    submit(this.vehicleForm, async () => {
      const payload = this.buildPayload();
      this._vehiclesService.createVehicle(payload).subscribe({
        next: () => {
          toast.success(this._transloco.translate('fleet.toast.vehicleCreated'));
          this._dialogRef.close(true);
        },
        error: () => {
          toast.error(this._transloco.translate('fleet.toast.vehicleCreateFailed'));
        },
      });
    });
  }

  protected closeDialog(): void {
    this._dialogRef.close();
  }

  private buildPayload(): CreateVehiclePayload {
    const orgId = this.vehicleForm.orgId().value().trim();

    return {
      registrationNumber: this.vehicleForm.registrationNumber().value().trim(),
      vehicleType: this.vehicleForm.vehicleType().value() as VehicleType,
      make: this.vehicleForm.make().value().trim(),
      model: this.vehicleForm.model().value().trim(),
      year: Number(this.vehicleForm.year().value()),
      capacity: Number(this.vehicleForm.capacity().value()),
      fuelType: this.vehicleForm.fuelType().value() as VehicleFuelType,
      ...(orgId ? { orgId } : {}),
    };
  }
}
