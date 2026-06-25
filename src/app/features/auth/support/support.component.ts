import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-support',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="support-screen min-h-screen bg-[#eef3fb] text-yugo-ink">
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(14,165,233,0.14),transparent_28%),radial-gradient(circle_at_82%_22%,rgba(245,197,24,0.13),transparent_26%),linear-gradient(135deg,#f8fbff_0%,#eef4ff_48%,#f7f6fb_100%)]"></div>

      <div class="relative mx-auto flex min-h-screen w-full max-w-[1360px] flex-col px-4 py-4 sm:px-6 lg:px-8">
        <header class="flex h-12 shrink-0 items-center justify-between">
          <a routerLink="/auth/login" class="flex items-center" aria-label="Yugo Dashboard">
            <img src="/logo-full.svg" alt="Yugo" class="h-9 w-auto" />
          </a>

          <nav class="support-display hidden items-center gap-8 text-sm font-semibold text-yugo-ink-secondary md:flex">
            <a routerLink="/auth/login" class="transition-colors hover:text-yugo-primary">Overview</a>
            <span class="text-yugo-primary">Support</span>
          </nav>

          <div class="flex items-center gap-3">
            <a routerLink="/auth/login" class="support-display hidden text-sm font-semibold text-yugo-primary sm:inline-flex">Sign in</a>
            <span class="support-display rounded-full bg-white px-5 py-2 text-sm font-semibold text-yugo-ink shadow-[0_12px_28px_rgba(91,33,182,0.10)]">
              Register
            </span>
          </div>
        </header>

        <main class="grid flex-1 items-center gap-6 py-6 lg:grid-cols-[0.92fr_1.08fr] lg:gap-8">
          <section>

            <h1 class="support-display max-w-xl text-[clamp(2.1rem,4vw,3.6rem)] font-semibold leading-[1.04] text-yugo-primary">
              Help for transit operations
            </h1>
            <p class="mt-4 max-w-xl text-[15px] leading-7 text-yugo-ink-secondary">
              Yugo supports QR/NFC fare collection, wallet-backed transactions, route and stop operations, fleet monitoring, conductor workflows, and immutable trip audit trails.
            </p>

            <div class="mt-6 grid gap-3 text-sm text-yugo-ink-secondary sm:grid-cols-2">
              <div class="rounded-lg border border-white/70 bg-white/55 p-4 shadow-sm">
                <strong class="block text-yugo-ink">Super Admin</strong>
                Platform users, operators, fares, evaluation, and audit visibility.
              </div>
              <div class="rounded-lg border border-white/70 bg-white/55 p-4 shadow-sm">
                <strong class="block text-yugo-ink">Operator</strong>
                Company-scoped routes, fleet, conductors, transactions, and settings.
              </div>
            </div>
          </section>

          <section class="rounded-xl border border-white/70 bg-white/55 p-5 shadow-[0_24px_72px_rgba(73,105,223,0.12)] backdrop-blur-xl sm:p-6">
            <h2 class="support-display text-heading font-semibold text-yugo-ink">Common help topics</h2>
            <div class="mt-5 grid gap-3">
              @for (topic of supportTopics; track topic.title) {
                <article class="rounded-lg bg-[#e9eefb]/70 p-4">
                  <h3 class="font-semibold text-yugo-ink">{{ topic.title }}</h3>
                  <p class="mt-1 text-sm leading-6 text-yugo-ink-secondary">{{ topic.description }}</p>
                </article>
              }
            </div>
          </section>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .support-screen {
      font-family: 'DM Sans', sans-serif;
    }

    .support-display {
      font-family: 'Syne', sans-serif;
    }
  `]
})
export class SupportComponent {
  supportTopics = [
    {
      title: 'Authentication and roles',
      description: 'JWT-based access separates platform-wide Super Admin controls from operator-scoped transit workflows.'
    },
    {
      title: 'Wallet and fares',
      description: 'Wallet balances, top-ups, deductions, fare rates, and transaction history are managed through dedicated service boundaries.'
    },
    {
      title: 'Routes and fleet',
      description: 'Route planning, stops, conductors, fleet monitoring, and GPS-backed evaluation metrics are grouped for repeated operational use.'
    },
    {
      title: 'Audit and validation',
      description: 'Trip lifecycle events, payment results, and validation outcomes are kept visible for review and reconciliation.'
    }
  ];
}
