import {CommonModule} from '@angular/common';
import {Component, EventEmitter, Input, Output, TemplateRef} from '@angular/core';
import {FormGroup, ReactiveFormsModule} from '@angular/forms';
import {SafeHtml, DomSanitizer} from '@angular/platform-browser';
import {LabelComponent} from '../../components/form/label/label.component';
import {InputFieldComponent} from '../../components/form/input/input-field.component';
import {CheckboxComponent} from '../../components/form/input/checkbox.component';
import {ButtonComponent} from '../../components/button/button.component';
import {TranslatePipe} from '../../pipe/translate.pipe';
import {AngularFormObject, FormField, FormLayoutContent} from '../../models/form-layout.models';
import {FormSubmitStatus} from '../../services/response.service';

@Component({
  selector: 'app-form-layout',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LabelComponent,
    InputFieldComponent,
    CheckboxComponent,
    ButtonComponent,
    TranslatePipe,
  ],
  templateUrl: './form-layout.component.html',
})
export class FormLayoutComponent {

  @Input({required: true}) formGroup!: FormGroup;
  @Input({required: true}) formObject!: AngularFormObject;
  @Input() submitError: string | null = null;
  @Input() isSubmitting = false;
  @Input() submitStatus: FormSubmitStatus | null = null;
  @Input() disableSubmit = false;
  @Output() submitted = new EventEmitter<void>();

  private passwordVisibility = new Map<string, boolean>();

  constructor(private sanitizer: DomSanitizer) {}

  onSubmit(event?: Event) {
    event?.preventDefault();
    this.submitted.emit();
  }

  fieldVisible(field: FormField): boolean {
    if (!field.visibleIf) return true;
    try {
      return !!field.visibleIf();
    } catch {
      return false;
    }
  }

  fieldType(field: FormField): string {
    if (!field.allowPasswordToggle) return field.type;
    const visible = this.passwordVisibility.get(field.name);
    if (field.type === 'password' && visible) {
      return 'text';
    }
    return field.type;
  }

  toggleFieldVisibility(field: FormField) {
    const current = this.passwordVisibility.get(field.name) || false;
    this.passwordVisibility.set(field.name, !current);
  }

  passwordVisible(fieldName: string): boolean {
    return this.passwordVisibility.get(fieldName) || false;
  }

  inputValue(field: FormField): string | number {
    const value = field.value;
    if (typeof value === 'number') return value;
    if (typeof value === 'boolean') return value ? 'true' : '';
    return value ?? '';
  }

  checkboxValue(field: FormField): boolean {
    const value = field.value;
    return typeof value === 'boolean' ? value : !!value;
  }

  templateFrom(content?: FormLayoutContent): TemplateRef<unknown> | null {
    if (!content) return null;
    return content instanceof TemplateRef ? content : null;
  }

  htmlFrom(content?: FormLayoutContent): SafeHtml | null {
    if (!content) return null;
    if (content instanceof TemplateRef) return null;
    return this.sanitizer.bypassSecurityTrustHtml(String(content));
  }

  buttonLabelKey(): string {
    const submit = this.formObject.submit;
    if (this.isSubmitting && submit.labelLoading) {
      return submit.labelLoading;
    }
    if (this.submitStatus === 'success') {
      return submit.labelSuccess || submit.label;
    }
    if (this.submitStatus === 'error') {
      return submit.labelError || submit.label;
    }
    return submit.label;
  }

  buttonStartIcon(): string | undefined {
    if (!this.formObject.submit.icon) return undefined;
    if (this.formObject.submit.iconPosition === 'start') {
      return this.formObject.submit.icon;
    }
    return undefined;
  }

  buttonEndIcon(): string | undefined {
    if (!this.formObject.submit.icon) return undefined;
    if (this.formObject.submit.iconPosition === 'end') {
      return this.formObject.submit.icon;
    }
    return undefined;
  }
}
