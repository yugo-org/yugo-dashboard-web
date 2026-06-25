import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PublicFooterComponent } from '@shared/components/public-footer/public-footer.component';
import { PublicHeaderComponent } from '@shared/components/public-header/public-header.component';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, RouterLink, PublicHeaderComponent, PublicFooterComponent],
  template: `
    <div class="contact-screen h-dvh overflow-hidden bg-[#eef3fb] text-yugo-ink">
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_20%_24%,rgba(14,165,233,0.16),transparent_28%),radial-gradient(circle_at_82%_18%,rgba(245,197,24,0.13),transparent_25%),linear-gradient(135deg,#f8fbff_0%,#eef4ff_48%,#f7f6fb_100%)]"></div>

      <div class="relative mx-auto flex h-dvh w-full max-w-[1360px] flex-col px-4 py-4 sm:px-6 lg:px-8">
        <app-public-header active="contact"></app-public-header>

        <main class="grid min-h-0 flex-1 items-center gap-7 py-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(520px,620px)] lg:gap-14">
          <section class="hidden lg:block">
            <h1 class="contact-display mt-3 max-w-2xl text-[clamp(2.25rem,4.2vw,4rem)] font-semibold leading-[1.04] text-yugo-primary">
              Need support or have a question?
            </h1>
            <p class="mt-4 max-w-xl text-[15px] leading-7 text-yugo-ink-secondary">
              Send an inquiry for operator onboarding, organization registration, passenger app issues, wallet questions, or dashboard access.
            </p>

            <div class="mt-7 grid max-w-2xl grid-cols-2 gap-6 text-sm text-yugo-ink-secondary">
              <article class="border-l-2 border-yugo-primary/30 pl-4">
                <strong class="block text-yugo-ink">Before contacting</strong>
                <p class="mt-1 leading-6">Check common answers for app registration, wallet fares, and operator access.</p>
                <a routerLink="/support" class="mt-3 inline-flex font-semibold text-yugo-primary">Go to support</a>
              </article>
              <article class="border-l-2 border-yugo-primary/30 pl-4">
                <strong class="block text-yugo-ink">Direct details</strong>
                <p class="mt-1 leading-6">Email support&#64;yugoo.online or contact us from Kathmandu, Nepal.</p>
              </article>
            </div>
          </section>

          <section class="flex min-h-0 items-center justify-center lg:justify-start">
            <div class="w-full max-w-[620px] rounded-xl border border-white/70 bg-white/60 p-6 shadow-[0_28px_82px_rgba(73,105,223,0.14)] backdrop-blur-xl sm:p-7">
              <div>
                <h2 class="contact-display text-[clamp(1.75rem,2.3vw,2.3rem)] font-semibold leading-tight text-yugo-ink">Send inquiry</h2>
                <p class="mt-2 text-sm leading-6 text-yugo-ink-secondary">We will route your message to the right team.</p>
              </div>

              <form class="mt-6 grid gap-4">
                <div class="grid gap-4 sm:grid-cols-2">
                  <input type="text" placeholder="Full name" class="h-14 rounded-lg border border-transparent bg-[#e9eefb]/90 px-5 text-sm text-yugo-ink outline-none transition placeholder:text-yugo-ink-muted focus:border-yugo-primary focus:bg-white focus:ring-4 focus:ring-yugo-primary/10" />
                  <input type="tel" placeholder="Phone number" class="h-14 rounded-lg border border-transparent bg-[#e9eefb]/90 px-5 text-sm text-yugo-ink outline-none transition placeholder:text-yugo-ink-muted focus:border-yugo-primary focus:bg-white focus:ring-4 focus:ring-yugo-primary/10" />
                </div>

                <select class="h-14 rounded-lg border border-transparent bg-[#e9eefb]/90 px-5 text-sm text-yugo-ink outline-none transition focus:border-yugo-primary focus:bg-white focus:ring-4 focus:ring-yugo-primary/10">
                  <option>Operator or organization registration</option>
                  <option>Passenger app support</option>
                  <option>Wallet or fare inquiry</option>
                  <option>Dashboard access</option>
                  <option>General inquiry</option>
                </select>

                <textarea rows="6" placeholder="How can we help?" class="min-h-[168px] resize-none rounded-lg border border-transparent bg-[#e9eefb]/90 px-5 py-4 text-sm text-yugo-ink outline-none transition placeholder:text-yugo-ink-muted focus:border-yugo-primary focus:bg-white focus:ring-4 focus:ring-yugo-primary/10"></textarea>

                <button type="button" class="contact-display h-14 rounded-lg bg-yugo-primary px-4 text-sm font-semibold uppercase tracking-[0.12em] text-white shadow-[0_16px_30px_rgba(91,33,182,0.24)] transition hover:-translate-y-0.5 hover:bg-yugo-primary-dark">
                  Send inquiry
                </button>
              </form>

              <div class="mt-6 grid gap-2 border-t border-yugo-border pt-5 text-sm text-yugo-ink-secondary sm:grid-cols-2">
                <span>Email: support&#64;yugoo.online</span>
                <span>Location: Kathmandu, Nepal</span>
                <a routerLink="/support" class="font-semibold text-yugo-primary hover:text-yugo-primary-dark sm:col-span-2">Need quick answers? Visit support</a>
              </div>
            </div>
          </section>
        </main>
        <app-public-footer></app-public-footer>
      </div>
    </div>
  `,
  styles: [`
    .contact-screen {
      font-family: 'DM Sans', sans-serif;
    }

    .contact-display {
      font-family: 'Syne', sans-serif;
    }
  `]
})
export class ContactComponent {}
