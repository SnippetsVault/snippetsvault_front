import {CommonModule} from '@angular/common';
import {Component, EventEmitter, Input, Output} from '@angular/core';

export type ButtonStatus = 'success' | 'error' | null;

@Component({
  selector: 'app-button',
  imports: [
    CommonModule,
  ],
  templateUrl: './button.component.html',
  styles: ``,
  host: {},
})
export class ButtonComponent {

  @Input() size: 'sm' | 'md' = 'md';
  @Input() variant: 'primary' | 'outline' = 'primary';
  @Input() disabled = false;
  @Input() buttonType: 'button' | 'submit' | 'reset' = 'button';
  @Input() className = '';
  @Input() startIcon?: string;
  @Input() endIcon?: string;
  @Input() status: ButtonStatus = null;
  @Input() responsive: boolean = false;

  @Output() btnClick = new EventEmitter<Event>();

  get sizeClasses(): string {
    return this.size === 'sm'
      ? 'px-4 py-3 text-sm'
      : 'px-5 py-3.5 text-sm inline-flex items-center justify-center';
  }

  get variantClasses(): string {
    return this.variant === 'primary'
      ? 'btn-custom-primary'
      : 'btn-custom-secondary';
  }

  get statusClass(): string {
    if (this.status === 'success') {
      return 'btn-custom-success';
    }
    if (this.status === 'error') {
      return 'btn-custom-danger';
    }
    return '';
  }

  get buttonClasses(): string {
    return [this.variantClasses, this.statusClass, this.sizeClasses, this.className].filter((cls) => !!cls).join(' ');
  }

  onClick(event: Event) {
    if (!this.disabled) {
      this.btnClick.emit(event);
    }
  }
}
