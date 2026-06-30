import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Translation, TranslocoLoader } from '@jsverse/transloco';

@Service()
export class TranslocoHttpLoader implements TranslocoLoader {
  private http = inject(HttpClient);

  getTranslation(lang: string) {
    // Transloco passes scoped langs as e.g. 'dashboard/dashboard1/en'.
    // Split on '/' so the last segment is the locale and the rest is the scope path.
    const parts = lang.split('/');
    if (parts.length > 1) {
      const locale = parts[parts.length - 1];
      const scope = parts.slice(0, -1).join('/');
      return this.http.get<Translation>(`/i18n/${scope}/${locale}.json`);
    }
    return this.http.get<Translation>(`/i18n/${lang}.json`);
  }
}
