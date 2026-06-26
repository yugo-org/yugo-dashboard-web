import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PublicFooterComponent } from '@shared/components/public-footer/public-footer.component';
import { PublicHeaderComponent } from '@shared/components/public-header/public-header.component';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PublicHeaderComponent, PublicFooterComponent],
  template: `
    <div class="contact-screen min-h-dvh overflow-x-hidden bg-[#eef3fb] text-yugo-ink lg:h-dvh lg:overflow-hidden">
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_20%_24%,rgba(14,165,233,0.16),transparent_28%),radial-gradient(circle_at_82%_18%,rgba(245,197,24,0.13),transparent_25%),linear-gradient(135deg,#f8fbff_0%,#eef4ff_48%,#f7f6fb_100%)]"></div>

      <div class="relative mx-auto flex min-h-dvh w-full max-w-[1360px] flex-col px-4 py-4 sm:px-6 lg:h-dvh lg:px-8 lg:py-3">
        <app-public-header active="contact"></app-public-header>

        <main class="grid min-h-0 flex-1 items-start gap-6 py-2 lg:grid-cols-[minmax(0,0.85fr)_minmax(500px,600px)] lg:items-center lg:gap-12">
          <section class="hidden lg:block">
            <h1 class="contact-display max-w-2xl text-[clamp(2.15rem,3.9vw,3.6rem)] font-semibold leading-[1.04] text-yugo-primary">
              Need support or have a question?
            </h1>
            <p class="mt-3 max-w-xl text-[15px] leading-6 text-yugo-ink-secondary">
              Send an inquiry for operator onboarding, organization registration, passenger app issues, wallet questions, or dashboard access.
            </p>

            <div class="mt-5 grid max-w-2xl grid-cols-2 gap-6 text-sm text-yugo-ink-secondary">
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

            <div class="mt-5 max-w-xl border-t border-yugo-border/70 pt-4">
              <p class="text-sm leading-6 text-yugo-ink-secondary">
                Want to understand how the passenger app, QR/NFC fares, wallet flow, and operator platform work together?
              </p>
              <a href="https://www.yugoo.online/how-it-works" target="_blank" rel="noreferrer" class="contact-display mt-3 inline-flex h-10 items-center rounded-lg border border-yugo-primary/30 px-4 text-sm font-semibold text-yugo-primary transition hover:bg-yugo-primary hover:text-white">
                Visit how it works
              </a>
            </div>
          </section>

          <section class="flex min-h-0 w-full items-start justify-center lg:items-center lg:justify-start">
            <div class="w-full max-w-[calc(100vw-2rem)] rounded-xl border border-white/70 bg-white/60 p-5 shadow-[0_28px_82px_rgba(73,105,223,0.14)] backdrop-blur-xl sm:max-w-[600px] sm:p-6">
              <div>
                <h2 class="contact-display text-[clamp(1.65rem,2.1vw,2.1rem)] font-semibold leading-tight text-yugo-ink">Send inquiry</h2>
                <p class="mt-1 text-sm leading-5 text-yugo-ink-secondary">We will route your message to the right team.</p>
              </div>

              <form class="mt-4 grid gap-3" [formGroup]="contactForm" (ngSubmit)="submitInquiry()">
                <div class="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label for="fullName" class="mb-1.5 block text-xs font-semibold text-yugo-ink-secondary">Full name <span class="text-yugo-error">*</span></label>
                    <input id="fullName" type="text" formControlName="fullName" placeholder="Full name" class="h-12 w-full rounded-lg border border-transparent bg-[#e9eefb]/90 px-4 text-sm text-yugo-ink outline-none transition placeholder:text-yugo-ink-muted focus:border-yugo-primary focus:bg-white focus:ring-4 focus:ring-yugo-primary/10" [class.border-yugo-error]="fullNameError" />
                    @if (fullNameError) {
                      <p class="mt-1.5 text-xs text-yugo-error">{{ fullNameError }}</p>
                    }
                  </div>

                  <div>
                    <label for="phone" class="mb-1.5 block text-xs font-semibold text-yugo-ink-secondary">Phone number <span class="text-yugo-error">*</span></label>
                    <div
                      class="flex h-12 w-full items-center overflow-hidden rounded-lg border border-transparent bg-[#e9eefb]/90 text-sm text-yugo-ink transition focus-within:border-yugo-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-yugo-primary/10"
                      [class.border-yugo-error]="phoneError"
                    >
                      <span class="contact-display flex h-full items-center border-r border-yugo-border/70 px-4 font-semibold text-yugo-primary">+977</span>
                      <input
                        id="phone"
                        type="tel"
                        inputmode="numeric"
                        maxlength="10"
                        formControlName="phone"
                        placeholder="98XXXXXXXX"
                        class="h-full min-w-0 flex-1 bg-transparent px-4 text-sm text-yugo-ink outline-none placeholder:text-yugo-ink-muted"
                        (input)="normalizePhoneInput($event)"
                      />
                    </div>
                    @if (phoneError) {
                      <p class="mt-1.5 text-xs text-yugo-error">{{ phoneError }}</p>
                    }
                  </div>
                </div>

                <div>
                  <label for="email" class="mb-1.5 block text-xs font-semibold text-yugo-ink-secondary">Email <span class="font-normal text-yugo-ink-muted">(optional)</span></label>
                  <input id="email" type="email" formControlName="email" placeholder="name@example.com" class="h-12 w-full rounded-lg border border-transparent bg-[#e9eefb]/90 px-4 text-sm text-yugo-ink outline-none transition placeholder:text-yugo-ink-muted focus:border-yugo-primary focus:bg-white focus:ring-4 focus:ring-yugo-primary/10" [class.border-yugo-error]="emailError" />
                  @if (emailError) {
                    <p class="mt-1.5 text-xs text-yugo-error">{{ emailError }}</p>
                  }
                </div>

                <div>
                  <label for="inquiryType" class="mb-1.5 block text-xs font-semibold text-yugo-ink-secondary">Inquiry type <span class="text-yugo-error">*</span></label>
                  <select id="inquiryType" formControlName="inquiryType" class="h-12 w-full rounded-lg border border-transparent bg-[#e9eefb]/90 px-4 text-sm text-yugo-ink outline-none transition focus:border-yugo-primary focus:bg-white focus:ring-4 focus:ring-yugo-primary/10" [class.border-yugo-error]="inquiryTypeError">
                    <option value="Operator or organization registration">Operator or organization registration</option>
                    <option value="Passenger app support">Passenger app support</option>
                    <option value="Wallet or fare inquiry">Wallet or fare inquiry</option>
                    <option value="Dashboard access">Dashboard access</option>
                    <option value="General inquiry">General inquiry</option>
                  </select>
                  @if (inquiryTypeError) {
                    <p class="mt-1.5 text-xs text-yugo-error">{{ inquiryTypeError }}</p>
                  }
                </div>

                <div>
                  <label for="message" class="mb-1.5 block text-xs font-semibold text-yugo-ink-secondary">Message <span class="text-yugo-error">*</span></label>
                  <textarea id="message" rows="4" formControlName="message" placeholder="How can we help?" class="contact-message min-h-[108px] w-full resize-none rounded-lg border border-transparent bg-[#e9eefb]/90 px-4 py-3 text-sm text-yugo-ink outline-none transition placeholder:text-yugo-ink-muted focus:border-yugo-primary focus:bg-white focus:ring-4 focus:ring-yugo-primary/10" [class.border-yugo-error]="messageError"></textarea>
                  @if (messageError) {
                    <p class="mt-1.5 text-xs text-yugo-error">{{ messageError }}</p>
                  }
                </div>

                @if (submittedSuccessfully()) {
                  <p class="rounded-lg border border-yugo-success/30 bg-yugo-success-bg px-4 py-3 text-sm text-yugo-success">Inquiry captured for demo.</p>
                }

                <button type="submit" class="contact-display h-12 rounded-lg bg-yugo-primary px-4 text-sm font-semibold uppercase tracking-[0.12em] text-white shadow-[0_16px_30px_rgba(91,33,182,0.24)] transition hover:-translate-y-0.5 hover:bg-yugo-primary-dark">
                  Send inquiry
                </button>
              </form>

              <div class="contact-card-details mt-4 grid gap-2 border-t border-yugo-border pt-4 text-xs text-yugo-ink-secondary sm:grid-cols-2">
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

    @media (max-height: 840px) and (min-width: 1024px) {
      .contact-card-details {
        display: none;
      }

      .contact-message {
        min-height: 92px;
      }
    }
  `]
})
export class ContactComponent {
  submitted = false;
  submittedSuccessfully = signal(false);
  contactForm!: ReturnType<FormBuilder['group']>;

  constructor(private fb: FormBuilder) {
    this.contactForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      phone: ['', [Validators.required, Validators.pattern(/^9[78]\d{8}$/)]],
      email: ['', [Validators.email]],
      inquiryType: ['Operator or organization registration', [Validators.required]],
      message: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  get fullNameError(): string | null {
    const control = this.contactForm.get('fullName');
    if (!this.shouldShowError(control)) {
      return null;
    }
    if (control?.hasError('required')) {
      return 'Full name is required';
    }
    if (control?.hasError('minlength')) {
      return 'Full name must be at least 2 characters';
    }
    return null;
  }

  get phoneError(): string | null {
    const control = this.contactForm.get('phone');
    if (!this.shouldShowError(control)) {
      return null;
    }
    if (control?.hasError('required')) {
      return 'Phone number is required';
    }
    if (control?.hasError('pattern')) {
      return 'Enter a 10 digit Nepal number starting with 97 or 98';
    }
    return null;
  }

  get emailError(): string | null {
    const control = this.contactForm.get('email');
    if (!this.shouldShowError(control)) {
      return null;
    }
    if (control?.hasError('email')) {
      return 'Enter a valid email address';
    }
    return null;
  }

  get inquiryTypeError(): string | null {
    const control = this.contactForm.get('inquiryType');
    if (!this.shouldShowError(control)) {
      return null;
    }
    return control?.hasError('required') ? 'Inquiry type is required' : null;
  }

  get messageError(): string | null {
    const control = this.contactForm.get('message');
    if (!this.shouldShowError(control)) {
      return null;
    }
    if (control?.hasError('required')) {
      return 'Message is required';
    }
    if (control?.hasError('minlength')) {
      return 'Message must be at least 8 characters';
    }
    return null;
  }

  normalizePhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const normalized = input.value.replace(/\D/g, '').slice(0, 10);
    input.value = normalized;
    this.contactForm.get('phone')?.setValue(normalized, { emitEvent: false });
  }

  submitInquiry(): void {
    this.submitted = true;
    this.submittedSuccessfully.set(false);

    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.submittedSuccessfully.set(true);
    this.contactForm.reset({
      fullName: '',
      phone: '',
      email: '',
      inquiryType: 'Operator or organization registration',
      message: ''
    });
    this.submitted = false;
  }

  private shouldShowError(control: AbstractControl | null): boolean {
    return !!control && (this.submitted || control.touched || control.dirty);
  }
}
