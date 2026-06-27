import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PublicFooterComponent } from '@shared/components/public-footer/public-footer';
import { PublicHeaderComponent } from '@shared/components/public-header/public-header';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PublicHeaderComponent, PublicFooterComponent],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export default class ContactComponent {
  submitted = false;
  readonly submittedSuccessfully = signal(false);
  readonly contactForm: ReturnType<FormBuilder['group']>;

  constructor(private fb: FormBuilder) {
    this.contactForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      phone: ['', [Validators.required, Validators.pattern(/^9[78]\d{8}$/)]],
      email: ['', [Validators.email]],
      inquiryType: ['Operator or organization registration', [Validators.required]],
      message: ['', [Validators.required, Validators.minLength(8)]],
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
      message: '',
    });
    this.submitted = false;
  }

  private shouldShowError(control: AbstractControl | null): boolean {
    return !!control && (this.submitted || control.touched || control.dirty);
  }
}
