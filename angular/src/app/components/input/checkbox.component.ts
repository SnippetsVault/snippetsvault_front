import {CommonModule} from '@angular/common';
import {booleanAttribute, Component, EventEmitter, Input, Output} from '@angular/core';

@Component({
  selector: 'app-checkbox',
  imports: [CommonModule],
  template: `
    <label
      class="flex items-center space-x-3 group cursor-pointer"
      [ngClass]="{ 'cursor-not-allowed opacity-60': disabled }"
    >
      <div class="relative w-5 h-5">
        <input
          [id]="id"
          type="checkbox"
          class="w-5 h-5 appearance-none cursor-pointer rounded-md border checked:border-transparent checked:bg-brand-500 transition-colors disabled:opacity-60"
          [ngClass]="checkboxStateClasses"
          [checked]="checked"
          (change)="onChange($event)"
          [disabled]="disabled"
        />
        @if (checked) {
          <ng-container>
            <svg
              class="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-none top-1/2 left-1/2"
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
            >
              <path
                d="M11.6666 3.5L5.24992 9.91667L2.33325 7"
                stroke="white"
                stroke-width="1.94437"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </ng-container>
        }
        @if (disabled) {
          <ng-container>
            <svg
              class="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-none top-1/2 left-1/2"
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
            >
              <path
                d="M11.6666 3.5L5.24992 9.91667L2.33325 7"
                stroke="#E4E7EC"
                stroke-width="2.33333"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </ng-container>
        }
      </div>
      @if (label) {
        <span
          class="inline-block text-left font-normal text-sm text-gray-500 dark:text-gray-400"
        >
      {{ label }}
  </span>
      }
    </label>
  `,
  styles: ``
})
export class CheckboxComponent {

  @Input() label?: string;
  @Input() checked = false;
  @Input() className = '';
  @Input() id?: string;
  @Input() disabled = false;
  @Input({transform: booleanAttribute}) error = false;
  @Output() checkedChange = new EventEmitter<boolean>();

  get checkboxStateClasses(): string {
    const classes: string[] = [];
    if (this.className?.trim()) {
      classes.push(this.className.trim());
    }

    if (this.disabled) {
      classes.push('cursor-not-allowed opacity-60 border-gray-300 dark:border-gray-700');
      return classes.join(' ');
    }

    if (this.error) {
      classes.push('border-error-500 focus:border-error-500 focus:ring-error-500/20 dark:border-error-500 dark:focus:border-error-800');
    } else {
      classes.push('border-gray-300 dark:border-gray-700 focus:border-brand-300 focus:ring-brand-500/20 dark:focus:border-brand-800');
    }

    return classes.join(' ');
  }

  onChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.checkedChange.emit(input.checked);
  }
}
