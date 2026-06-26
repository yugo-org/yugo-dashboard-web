import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

type AvatarSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'yugo-avatar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="inline-flex items-center justify-center font-semibold text-white bg-yugo-primary rounded-full"
      [class.w-8]="size === 'sm'"
      [class.h-8]="size === 'sm'"
      [class.text-xs]="size === 'sm'"
      [class.w-10]="size === 'md'"
      [class.h-10]="size === 'md'"
      [class.text-sm]="size === 'md'"
      [class.w-16]="size === 'lg'"
      [class.h-16]="size === 'lg'"
      [class.text-lg]="size === 'lg'"
    >
      {{ initials }}
    </div>
  `
})
export class YugoAvatarComponent {
  @Input() name!: string;
  @Input() size: AvatarSize = 'md';

  get initials(): string {
    return this.name
      .split(' ')
      .map(n => n.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');
  }
}
