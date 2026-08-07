import { Component, signal } from '@angular/core';
import {
  Event,
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
} from '@angular/router';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';

@Component({
  selector: 'adm-route-loading-bar',
  imports: [HlmSpinnerImports],
  template: `
    @if (loading()) {
      <div class="fixed inset-x-0 top-0 z-[100] h-0.5 overflow-hidden bg-primary/20">
        <div class="h-full w-1/3 animate-[route-loading-bar_1s_ease-in-out_infinite] bg-primary"></div>
      </div>
      <div
        class="bg-background/60 fixed inset-0 z-90 flex items-center justify-center gap-2 backdrop-blur-[1px] text-sm text-muted-foreground"
      >
        <hlm-spinner class="text-[length:--spacing(5)]" />
        Loading...
      </div>
    }
  `,
  styles: `
    @keyframes route-loading-bar {
      0% {
        transform: translateX(-100%);
      }
      100% {
        transform: translateX(300%);
      }
    }
  `,
})
export class RouteLoadingBar {
  protected readonly loading = signal(false);

  constructor(router: Router) {
    router.events.subscribe((event: Event) => {
      if (event instanceof NavigationStart) {
        this.loading.set(true);
      } else if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        this.loading.set(false);
      }
    });
  }
}
