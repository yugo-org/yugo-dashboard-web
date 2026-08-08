import { Component, input, output } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { HlmButtonImports } from '@spartan-ng/helm/button';

/**
 * Shown instead of an empty table when a request fails, so a dead API is not
 * mistaken for "no data".
 */
@Component({
  selector: 'adm-error-state',
  imports: [HlmButtonImports, TranslocoModule],
  template: `
    <div
      *transloco="let t; prefix: 'errorState'"
      class="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-6 py-10 text-center"
    >
      <p class="text-muted-foreground text-sm">{{ message() || t('message') }}</p>
      <button type="button" hlmBtn variant="outline" size="sm" (click)="retry.emit()">{{ t('retry') }}</button>
    </div>
  `,
})
export class ErrorState {
  readonly message = input('');
  readonly retry = output<void>();
}
