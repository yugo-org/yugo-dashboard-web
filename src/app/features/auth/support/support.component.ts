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
          <a routerLink="/" class="flex items-center" aria-label="Yugo Dashboard">
            <img src="/logo-full.svg" alt="Yugo" class="h-9 w-auto" />
          </a>

          <nav class="support-display hidden items-center gap-8 text-sm font-semibold text-yugo-ink-secondary md:flex">
            <a routerLink="/" class="transition-colors hover:text-yugo-primary">Overview</a>
            <span class="text-yugo-primary">Support</span>
          </nav>

          <a routerLink="/" class="support-display rounded-full bg-white px-5 py-2 text-sm font-semibold text-yugo-primary shadow-[0_12px_28px_rgba(91,33,182,0.10)]">
            Sign in
          </a>
        </header>

        <main class="grid flex-1 gap-6 py-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
          <section class="flex flex-col justify-center">
            <div class="max-w-xl">
              <p class="support-display text-sm font-semibold uppercase tracking-wide text-yugo-primary">Yugo support</p>
              <h1 class="support-display mt-3 text-[clamp(2.2rem,4vw,3.75rem)] font-semibold leading-[1.04] text-yugo-primary">
                Help for riders and transit partners
              </h1>
              <p class="mt-4 text-[15px] leading-7 text-yugo-ink-secondary">
                Passenger registration happens in the Yugo mobile app. Operators, organizations, and service partners can contact us for onboarding, access, and support.
              </p>
            </div>

            <div class="mt-7 grid gap-3 text-sm text-yugo-ink-secondary sm:grid-cols-2">
              <article class="rounded-lg border border-white/70 bg-white/55 p-4 shadow-sm">
                <strong class="block text-yugo-ink">Passengers</strong>
                Download the app to register, verify your phone, use wallet fares, and view trip history.
              </article>
              <article class="rounded-lg border border-white/70 bg-white/55 p-4 shadow-sm">
                <strong class="block text-yugo-ink">Operators and orgs</strong>
                Request access for route operations, fleet monitoring, conductors, and wallet reconciliation.
              </article>
            </div>
          </section>

          <section class="space-y-4">
            <div class="rounded-xl border border-white/70 bg-white/55 p-5 shadow-[0_24px_72px_rgba(73,105,223,0.12)] backdrop-blur-xl sm:p-6">
              <h2 class="support-display text-heading font-semibold text-yugo-ink">Passenger app</h2>
              <p class="mt-2 text-sm leading-6 text-yugo-ink-secondary">
                Normal passenger accounts are created from the mobile app, including phone verification and wallet setup.
              </p>

              <div class="mt-5 grid gap-3 sm:grid-cols-2">
                <a href="https://yugoo.online" target="_blank" rel="noreferrer" class="group flex h-14 items-center gap-3 rounded-lg bg-yugo-ink px-4 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-yugo-primary">
                  <svg viewBox="0 0 24 24" aria-hidden="true" class="h-6 w-6 shrink-0">
                    <path fill="currentColor" d="M16.7 12.7c0-2.5 2.1-3.7 2.2-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9s-2-.9-3.3-.9c-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.6 1.3 10.1.9 1.2 1.9 2.6 3.2 2.5 1.3-.1 1.8-.8 3.3-.8s2 .8 3.3.8c1.4 0 2.3-1.2 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.8-1.1-2.9-4Zm-2.4-7.4c.7-.9 1.2-2.1 1.1-3.3-1.1 0-2.3.7-3.1 1.6-.7.8-1.2 2-1.1 3.2 1.1.1 2.3-.6 3.1-1.5Z"/>
                  </svg>
                  <span>
                    <span class="block text-xs opacity-80">Download on the</span>
                    <span class="support-display block text-base font-semibold">App Store</span>
                  </span>
                </a>

                <a href="https://yugoo.online" target="_blank" rel="noreferrer" class="group flex h-14 items-center gap-3 rounded-lg bg-yugo-ink px-4 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-yugo-primary">
                  <svg viewBox="0 0 24 24" aria-hidden="true" class="h-6 w-6 shrink-0">
                    <path fill="currentColor" d="M4.4 3.2c-.3.3-.4.8-.4 1.4v14.8c0 .6.1 1.1.4 1.4l8.6-8.8-8.6-8.8Zm9.7 7.7 2.4-2.4L6.4 2.8l7.7 8.1Zm0 2.2-7.7 8.1 10.1-5.7-2.4-2.4Zm3.7-3.8-2.7 2.7 2.7 2.7 1.8-1c1.2-.7 1.2-1.7 0-2.4l-1.8-1Z"/>
                  </svg>
                  <span>
                    <span class="block text-xs opacity-80">Get it on</span>
                    <span class="support-display block text-base font-semibold">Google Play</span>
                  </span>
                </a>
              </div>
            </div>

            <div id="contact" class="rounded-xl border border-white/70 bg-white/55 p-5 shadow-[0_24px_72px_rgba(73,105,223,0.12)] backdrop-blur-xl sm:p-6">
              <h2 class="support-display text-heading font-semibold text-yugo-ink">Contact us</h2>
              <p class="mt-2 text-sm leading-6 text-yugo-ink-secondary">
                Use this for operator registration, organization onboarding, technical help, wallet questions, or general inquiries.
              </p>

              <form class="mt-5 grid gap-3">
                <div class="grid gap-3 sm:grid-cols-2">
                  <input type="text" placeholder="Full name" class="h-12 rounded-lg border border-transparent bg-[#e9eefb]/90 px-4 text-sm text-yugo-ink outline-none transition placeholder:text-yugo-ink-muted focus:border-yugo-primary focus:bg-white focus:ring-4 focus:ring-yugo-primary/10" />
                  <input type="tel" placeholder="Phone number" class="h-12 rounded-lg border border-transparent bg-[#e9eefb]/90 px-4 text-sm text-yugo-ink outline-none transition placeholder:text-yugo-ink-muted focus:border-yugo-primary focus:bg-white focus:ring-4 focus:ring-yugo-primary/10" />
                </div>
                <select class="h-12 rounded-lg border border-transparent bg-[#e9eefb]/90 px-4 text-sm text-yugo-ink outline-none transition focus:border-yugo-primary focus:bg-white focus:ring-4 focus:ring-yugo-primary/10">
                  <option>Operator or organization registration</option>
                  <option>Passenger app support</option>
                  <option>Wallet or fare inquiry</option>
                  <option>Technical support</option>
                  <option>General inquiry</option>
                </select>
                <textarea rows="4" placeholder="How can we help?" class="resize-none rounded-lg border border-transparent bg-[#e9eefb]/90 px-4 py-3 text-sm text-yugo-ink outline-none transition placeholder:text-yugo-ink-muted focus:border-yugo-primary focus:bg-white focus:ring-4 focus:ring-yugo-primary/10"></textarea>

                <button type="button" class="support-display h-12 rounded-lg bg-yugo-primary px-4 text-sm font-semibold uppercase tracking-[0.12em] text-white shadow-[0_14px_26px_rgba(91,33,182,0.22)] transition hover:-translate-y-0.5 hover:bg-yugo-primary-dark">
                  Send inquiry
                </button>
              </form>

              <div class="mt-4 grid gap-2 text-sm text-yugo-ink-secondary sm:grid-cols-2">
                <span>Email: support&#64;yugoo.online</span>
                <span>Location: Kathmandu, Nepal</span>
              </div>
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
export class SupportComponent {}
