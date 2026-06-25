import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { filter, map } from 'rxjs/operators';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { HeaderComponent } from '../header/header.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent, HeaderComponent],
  template: `
    <div class="flex h-screen bg-yugo-bg-page">
      <div class="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_24%_18%,rgba(14,165,233,0.12),transparent_28%),radial-gradient(circle_at_84%_10%,rgba(242,201,76,0.10),transparent_26%),linear-gradient(135deg,#f8fbff_0%,#eef4ff_48%,#f7f6fb_100%)]"></div>
      <app-sidebar></app-sidebar>
      
      <div class="relative ml-sidebar flex-1 flex flex-col">
        <app-header [pageTitle]="pageTitle()"></app-header>
        
        <main class="mt-header flex-1 overflow-y-auto">
          <div class="max-w-7xl mx-auto px-6 py-6">
            <router-outlet></router-outlet>
          </div>
        </main>
      </div>
    </div>
  `
})
export class AppShellComponent {
  pageTitle = signal('Dashboard');

  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        map(() => this.route),
        map((route) => {
          while (route.firstChild) {
            route = route.firstChild;
          }
          return route;
        }),
        filter((route) => route.outlet === 'primary')
      )
      .subscribe((route) => {
        const title = route.snapshot.data['title'] || 'Dashboard';
        this.pageTitle.set(title);
      });
  }
}
