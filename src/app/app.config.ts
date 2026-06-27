import {
  ApplicationConfig,
  inject,
  isDevMode,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  provideRouter,
  TitleStrategy,
  withComponentInputBinding,
  withExperimentalAutoCleanupInjectors,
  withInMemoryScrolling,
  withPreloading,
  withViewTransitions,
} from '@angular/router';

import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideTransloco } from '@jsverse/transloco';
import { provideNgIconsConfig, withExceptionLogger } from '@ng-icons/core';
import { routes } from './app.routes';
import { AuthService } from './core/auth/auth-service';
import { FlagBasedPreloadingStrategy } from './core/config/flag-based-preloading.strategy';
import { Language, LANGUAGES, LanguageService } from './core/config/language-service';
import { ThemeService } from './core/config/theme-service';
import { TranslateTitleStrategy } from './core/config/title-i18n-strategy';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { TranslocoHttpLoader } from './transloco-loader';

import { provideHlmSidebarConfig } from '@spartan-ng/helm/sidebar';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

function isLanguage(value: string): value is Language {
  return (LANGUAGES as readonly string[]).includes(value);
}

function getInitialLanguage(): Language {
  const storedLang = localStorage.getItem('lang');
  if (storedLang && isLanguage(storedLang)) {
    return storedLang;
  }

  const browserLang = navigator.language?.split('-')[0];
  if (browserLang === 'ne') {
    return 'np';
  }

  if (browserLang && isLanguage(browserLang)) {
    return browserLang;
  }

  return 'en';
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      // withExperimentalPlatformNavigation(),
      withExperimentalAutoCleanupInjectors(),
      withViewTransitions(),
      withPreloading(FlagBasedPreloadingStrategy),
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })
    ),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideTransloco({
      config: {
        availableLangs: ['en', 'np'],
        defaultLang: getInitialLanguage(),
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
        flatten: {
          aot: !isDevMode(),
        },
      },
      loader: TranslocoHttpLoader,
    }),
    provideNgIconsConfig({}, withExceptionLogger()),
    provideSpartanHlm(),
    provideAppInitializer(() => {
      // Eagerly instantiate ThemeService so it applies the `dark` class
      // before the first paint (prevents theme flicker on startup).
      inject(ThemeService);
      const authService = inject(AuthService);
      const languageService = inject(LanguageService);

      authService.initializeSession().catch(() => {
        // Startup should continue even if the auth refresh flow fails.
      });

      // `defaultLang` only initializes Transloco's active language.
      // We still call LanguageService to apply app-level side effects:
      // direction (rtl/ltr), calendar i18n, and locale registration.
      languageService.setLanguage(getInitialLanguage()).catch(() => {
        // Language setup should not block app bootstrap.
      });
    }),

    provideHlmSidebarConfig({
      closeMobileSidebarOnMenuButtonClick: true,
    }),
    {
      provide: TitleStrategy,
      useClass: TranslateTitleStrategy,
    },
  ],
};
