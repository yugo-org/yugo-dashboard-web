import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PublicFooterComponent } from '@shared/components/public-footer/public-footer.component';
import { PublicHeaderComponent } from '@shared/components/public-header/public-header.component';

interface SupportFaq {
  question: string;
  answer: string;
}

@Component({
  selector: 'app-support',
  standalone: true,
  imports: [CommonModule, RouterLink, PublicHeaderComponent, PublicFooterComponent],
  template: `
    <div class="support-screen min-h-screen bg-[#eef3fb] text-yugo-ink">
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(14,165,233,0.14),transparent_28%),radial-gradient(circle_at_82%_22%,rgba(245,197,24,0.13),transparent_26%),linear-gradient(135deg,#f8fbff_0%,#eef4ff_48%,#f7f6fb_100%)]"></div>

      <div class="relative mx-auto flex min-h-screen w-full max-w-[1360px] flex-col px-4 py-4 sm:px-6 lg:px-8">
        <app-public-header active="support"></app-public-header>

        <main class="grid flex-1 items-center gap-6 py-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
          <section>
            <h1 class="support-display mt-3 max-w-xl text-[clamp(2.2rem,4vw,3.75rem)] font-semibold leading-[1.04] text-yugo-primary">
              Find answers before you contact us
            </h1>
            <p class="mt-4 max-w-xl text-[15px] leading-7 text-yugo-ink-secondary">
              Quick help for passenger app registration, wallet fares, operator access, organization onboarding, and dashboard sign-in.
            </p>
            <p class="mt-3 max-w-xl text-sm leading-6 text-yugo-ink-secondary">
              Want to know how Yugo works across the app, wallet, QR/NFC fares, and operator platform?
              <a href="https://www.yugoo.online/how-it-works" target="_blank" rel="noreferrer" class="font-semibold text-yugo-primary hover:text-yugo-primary-dark">
                Visit how it works
              </a>.
            </p>

            <div class="mt-7">
              <h2 class="support-display text-heading font-semibold text-yugo-ink">Passenger app</h2>
              <p class="mt-2 text-sm leading-6 text-yugo-ink-secondary">
                Passenger accounts are created from the mobile app. Download it to register, verify your phone, manage wallet fares, and view trip history.
              </p>

              <div class="mt-4 grid gap-3 sm:grid-cols-2">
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

            <div class="mt-8 max-w-xl border-t border-yugo-border/70 pt-5">
              <h2 class="support-display text-heading font-semibold text-yugo-ink">Still confused?</h2>
              <p class="mt-2 text-sm leading-6 text-yugo-ink-secondary">
                Send us your question for operator registration, organization onboarding, app issues, wallet help, or dashboard access.
              </p>
              <a routerLink="/contact" class="support-display mt-4 inline-flex h-11 items-center rounded-lg bg-yugo-primary px-5 text-sm font-semibold uppercase tracking-[0.1em] text-white shadow-[0_12px_22px_rgba(91,33,182,0.20)] transition hover:-translate-y-0.5 hover:bg-yugo-primary-dark">
                Contact us
              </a>
            </div>
          </section>

          <section>
            <div class="mb-5">
              <h2 class="support-display text-heading font-semibold text-yugo-ink">Common questions</h2>
              <p class="mt-1 text-sm text-yugo-ink-secondary">Open the topic that matches what you need.</p>
            </div>

            <div class="divide-y divide-yugo-border/70 border-y border-yugo-border/70">
              @for (faq of faqs; track faq.question; let index = $index) {
                <article class="overflow-hidden">
                  <button
                    type="button"
                    class="flex w-full items-center justify-between gap-4 py-5 text-left"
                    (click)="toggleFaq(index)"
                    [attr.aria-expanded]="expandedFaq() === index"
                  >
                    <span class="font-semibold text-yugo-ink">{{ faq.question }}</span>
                    <span class="support-display text-xl font-semibold text-yugo-primary">{{ expandedFaq() === index ? '-' : '+' }}</span>
                  </button>

                  @if (expandedFaq() === index) {
                    <div class="animate-faq max-w-3xl pb-5 text-sm leading-6 text-yugo-ink-secondary">
                      {{ faq.answer }}
                    </div>
                  }
                </article>
              }
            </div>
          </section>
        </main>
        <app-public-footer></app-public-footer>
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

    .animate-faq {
      animation: faq-in 180ms ease-out both;
    }

    @keyframes faq-in {
      from {
        opacity: 0;
        transform: translateY(-0.25rem);
      }

      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `]
})
export class SupportComponent {
  expandedFaq = signal(0);

  faqs: SupportFaq[] = [
    {
      question: 'How do passengers register?',
      answer: 'Passengers register from the Yugo mobile app. The app handles phone verification, account setup, wallet access, and trip history.'
    },
    {
      question: 'Can operators register themselves?',
      answer: 'Operators and organizations should contact Yugo first. We verify the organization, route responsibilities, fleet details, and dashboard access requirements before onboarding.'
    },
    {
      question: 'Where do I get dashboard access?',
      answer: 'Dashboard access is for Yugo administrators, operators, and approved organization members. If your organization is already onboarded, contact your admin or send us an access inquiry.'
    },
    {
      question: 'What should I do for wallet or fare issues?',
      answer: 'Use the passenger app for basic wallet history. For failed top-ups, fare deductions, refunds, or reconciliation questions, send a contact inquiry with your phone number and trip details.'
    },
    {
      question: 'Does Yugo support QR and NFC fares?',
      answer: 'Yes. Yugo is designed around QR/NFC fare validation, wallet-backed payments, route operations, fleet monitoring, and audit trails for public transit workflows.'
    },
    {
      question: 'Who should use the contact page?',
      answer: 'Use it for operator registration, organization onboarding, passenger app support, wallet questions, technical issues, or general Yugo inquiries.'
    }
  ];

  toggleFaq(index: number): void {
    this.expandedFaq.set(this.expandedFaq() === index ? -1 : index);
  }
}
