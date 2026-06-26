import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import type { AnimationItem } from 'lottie-web';
import { PublicFooterComponent } from '@shared/components/public-footer/public-footer';
import { PublicHeaderComponent } from '@shared/components/public-header/public-header';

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

      <div class="relative mx-auto flex min-h-screen w-full max-w-[1440px] flex-col px-4 py-4 sm:px-6 lg:px-8">
        <app-public-header active="support"></app-public-header>

        <main class="flex-1 pb-16 pt-10 lg:pb-20 lg:pt-14">
          <section class="grid items-center gap-10 lg:min-h-[380px] lg:grid-cols-[minmax(0,0.98fr)_minmax(280px,360px)] lg:gap-16">
            <div>
              <h1 class="support-display max-w-4xl text-[clamp(2.35rem,3.8vw,4rem)] font-semibold leading-[1.04] text-yugo-primary">
                Find answers before you contact us
              </h1>
              <p class="mt-6 max-w-3xl text-base leading-8 text-yugo-ink-secondary">
                Quick help for passenger app registration, wallet fares, operator access, organization onboarding, and dashboard sign-in.
              </p>
              <p class="mt-4 max-w-3xl text-sm leading-6 text-yugo-ink-secondary">
                Want to know how Yugo works across the app, wallet, QR/NFC fares, and operator platform?
                <a href="https://www.yugoo.online/how-it-works" target="_blank" rel="noreferrer" class="font-semibold text-yugo-primary hover:text-yugo-primary-dark">
                  Visit how it works
                </a>.
              </p>
            </div>

            <div
              #faqAnimationHost
              class="faq-animation mx-auto hidden aspect-square w-full max-w-[320px] drop-shadow-[0_24px_34px_rgba(73,105,223,0.13)] md:block"
              aria-label="Animated FAQ support illustration"
            ></div>
          </section>

          <div class="mt-14 grid items-start gap-12 lg:grid-cols-[minmax(340px,430px)_minmax(0,1fr)] lg:gap-16 xl:gap-20">
            <section class="space-y-10">
              <div>
                <h2 class="support-display text-heading font-semibold text-yugo-ink">Passenger app</h2>
                <p class="mt-3 text-sm leading-7 text-yugo-ink-secondary">
                  Passenger accounts are created from the mobile app. Download it to register, verify your phone, manage wallet fares, and view trip history.
                </p>

                <div class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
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

              <div class="border-t border-yugo-border/70 pt-8">
                <h2 class="support-display text-heading font-semibold text-yugo-ink">Still confused?</h2>
                <p class="mt-3 text-sm leading-7 text-yugo-ink-secondary">
                  Send us your question for operator registration, organization onboarding, app issues, wallet help, or dashboard access.
                </p>
                <a routerLink="/contact" class="support-display mt-5 inline-flex h-11 items-center rounded-lg bg-yugo-primary px-5 text-sm font-semibold uppercase tracking-[0.1em] text-white shadow-[0_12px_22px_rgba(91,33,182,0.20)] transition hover:-translate-y-0.5 hover:bg-yugo-primary-dark">
                  Contact us
                </a>
              </div>
            </section>

            <section class="min-w-0">
              <div class="mb-7">
                <h2 class="support-display text-heading font-semibold text-yugo-ink">Common questions</h2>
                <p class="mt-1 text-sm text-yugo-ink-secondary">Open the topic that matches what you need.</p>
              </div>

              <div class="divide-y divide-yugo-border/70 border-y border-yugo-border/70">
                @for (faq of faqs; track faq.question; let index = $index) {
                  <article class="overflow-hidden">
                    <button
                      type="button"
                      class="flex w-full items-center justify-between gap-6 py-6 text-left"
                      (click)="toggleFaq(index)"
                      [attr.aria-expanded]="expandedFaq() === index"
                    >
                      <span class="text-[15px] font-semibold text-yugo-ink">{{ faq.question }}</span>
                      <span class="support-display text-xl font-semibold text-yugo-primary">{{ expandedFaq() === index ? '-' : '+' }}</span>
                    </button>

                    @if (expandedFaq() === index) {
                      <div class="animate-faq max-w-4xl pb-6 text-sm leading-7 text-yugo-ink-secondary">
                        {{ faq.answer }}
                      </div>
                    }
                  </article>
                }
              </div>
            </section>
          </div>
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
export class SupportComponent implements AfterViewInit, OnDestroy {
  @ViewChild('faqAnimationHost') private faqAnimationHost?: ElementRef<HTMLElement>;

  expandedFaq = signal(0);
  private faqAnimation?: AnimationItem;
  private destroyed = false;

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

  ngAfterViewInit(): void {
    void this.loadFaqAnimation();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.faqAnimation?.destroy();
  }

  private async loadFaqAnimation(): Promise<void> {
    if (!this.faqAnimationHost) {
      return;
    }

    const { default: lottie } = await import('lottie-web');
    if (this.destroyed || !this.faqAnimationHost) {
      return;
    }

    this.faqAnimation = lottie.loadAnimation({
      container: this.faqAnimationHost.nativeElement,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      path: '/animations/faq.json'
    });
  }
}
