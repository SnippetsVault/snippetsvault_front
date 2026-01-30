import {CommonModule} from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef
} from '@angular/core';
import {FormGroup, ReactiveFormsModule} from '@angular/forms';
import {SafeHtml, DomSanitizer} from '@angular/platform-browser';
import {LabelComponent} from '../../components/label/label.component';
import {InputFieldComponent} from '../../components/input/input-field.component';
import {CheckboxComponent} from '../../components/input/checkbox.component';
import {ButtonComponent} from '../../components/button/button.component';
import {TranslatePipe} from '../../pipe/translate.pipe';
import {FormObject, FormField, FormLayoutContent} from '../../models/form.model';
import {FormSubmitStatus} from '../../services/response.service';
import {Subscription} from 'rxjs';
import {TextAreaComponent} from '../../components/input/text-area.component';
import {SwitchComponent} from '../../components/input/switch.component';

@Component({
  selector: 'app-form-layout',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LabelComponent,
    InputFieldComponent,
    CheckboxComponent,
    SwitchComponent,
    ButtonComponent,
    TranslatePipe,
    TextAreaComponent,
  ],
  templateUrl: './form-layout.component.html',
})
export class FormLayoutComponent implements OnInit, OnChanges, OnDestroy {

  @Input({required: true}) formGroup!: FormGroup;
  @Input({required: true}) formObject!: FormObject;
  @Input() submitError: string | null = null;
  @Input() isSubmitting = false;
  @Input() submitStatus: FormSubmitStatus | null = null;
  @Input() stepLabels?: string[];
  @Output() submitted = new EventEmitter<void>();

  private passwordVisibility = new Map<string, boolean>();
  private formSubscription?: Subscription;
  currentSubmitStatus: FormSubmitStatus | null = null;
  private suppressStatusReset = false;
  displayedSubmitError: string | null = null;
  currentStep = 0;

  constructor(private sanitizer: DomSanitizer) {
  }

  ngOnInit() {
    this.setSubmitStatus(null);
    this.displayedSubmitError = null;
    this.subscribeToFormChanges();
  }

  ngOnChanges(changes: SimpleChanges) {
    if ('submitStatus' in changes) {
      this.setSubmitStatus(changes['submitStatus'].currentValue ?? null);
    }

    if ('submitError' in changes) {
      this.displayedSubmitError = changes['submitError'].currentValue ?? null;
    }

    if ('formGroup' in changes) {
      this.subscribeToFormChanges();
    }

    if ('formObject' in changes || 'stepLabels' in changes) {
      this.clampCurrentStep();
    }
  }

  ngOnDestroy() {
    this.setSubmitStatus(null);
    this.displayedSubmitError = null;
    this.subscribeToFormChanges();
  }

  onSubmit(event?: Event) {
    event?.preventDefault();
    this.trimFormValues();
    this.submitted.emit();
  }

  fieldVisible(field: FormField): boolean {
    if (!field.visibleIf) return true;
    try {
      return field.visibleIf();
    } catch {
      return false;
    }
  }

  hasVisibleFields(): boolean {
    return this.currentStepFields.length > 0;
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

  textValue(field: FormField): string {
    const value = field.value;
    if (value === null || value === undefined) {
      return '';
    }
    return typeof value === 'string' ? value : String(value);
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
    if (this.currentSubmitStatus === 'success') {
      return submit.labelSuccess || submit.label;
    }
    if (this.currentSubmitStatus === 'error') {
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

  buttonClassName(): string {
    const custom = this.formObject.submit.className;
    if (custom && custom.trim().length) {
      return custom;
    }
    return 'w-full flex items-center justify-center gap-2';
  }

  buttonContainerClass(): string {
    return this.buttonIsFullWidth() ? 'w-full' : 'w-full flex justify-end';
  }

  private buttonIsFullWidth(): boolean {
    const custom = this.formObject.submit.className;
    if (!custom || !custom.trim().length) {
      return true;
    }
    return custom.split(/\s+/).includes('w-full');
  }

  private subscribeToFormChanges() {
    this.formSubscription?.unsubscribe();
    if (!this.formGroup) return;
    this.formSubscription = this.formGroup.valueChanges.subscribe(() => {
      if (this.suppressStatusReset) {
        return;
      }
      if (this.currentSubmitStatus) {
        this.setSubmitStatus(null);
      }
      if (this.displayedSubmitError) {
        this.displayedSubmitError = null;
      }
    });
  }

  private setSubmitStatus(status: FormSubmitStatus | null) {
    this.currentSubmitStatus = status;
    if (status === 'success' && this.shouldResetOnSuccess()) {
      this.resetFormControls();
    }
    if (status === 'error' && this.shouldResetOnError()) {
      this.resetFormControls();
    }
  }

  get currentStepFields(): FormField[] {
    if (!this.formObject?.fields?.length) {
      return [];
    }

    const fields = this.formObject.fields.filter((field) => this.fieldVisible(field));
    if (!this.isMultiStep) {
      return fields;
    }
    return fields.filter((field) => (field.stepIndex ?? 0) === this.currentStep);
  }

  get stepCount(): number {
    const labelCount = this.stepLabels?.length ?? 0;
    const maxStepIndex = this.formObject?.fields?.reduce(
      (max, field) => Math.max(max, field.stepIndex ?? 0),
      0
    ) ?? 0;
    const fieldSteps = maxStepIndex + 1;
    return Math.max(1, labelCount, fieldSteps);
  }

  get isMultiStep(): boolean {
    return this.stepCount > 1;
  }

  get isLastStep(): boolean {
    return this.currentStep >= this.stepCount - 1;
  }

  get progressPercentage(): number {
    const count = this.stepCount;
    if (!count) return 0;
    return ((this.currentStep + 1) / count) * 100;
  }

  get currentStepLabel(): string | undefined {
    return this.stepLabels?.[this.currentStep];
  }

  previousStep() {
    if (this.currentStep <= 0) {
      return;
    }
    this.currentStep = Math.max(0, this.currentStep - 1);
  }

  nextStep() {
    this.markCurrentStepTouched();
    if (!this.isCurrentStepValid()) {
      return;
    }
    if (this.currentStep < this.stepCount - 1) {
      this.currentStep++;
    }
  }

  private markCurrentStepTouched() {
    this.currentStepFields.forEach((field) => {
      const control = this.formGroup.get(field.name);
      control?.markAsTouched();
    });
  }

  private isCurrentStepValid(): boolean {
    return this.currentStepFields.every((field) => {
      const control = this.formGroup.get(field.name);
      return !control || control.valid;
    });
  }

  private clampCurrentStep() {
    const lastIndex = Math.max(0, this.stepCount - 1);
    if (this.currentStep > lastIndex) {
      this.currentStep = lastIndex;
    }
  }

  private shouldResetOnSuccess(): boolean {
    if (this.formObject.resetOnSuccess === false) {
      return false;
    }
    return true;
  }

  private shouldResetOnError(): boolean {
    return !!this.formObject.resetOnError;
  }

  private trimFormValues() {
    Object.keys(this.formGroup.controls).forEach(key => {
      const control = this.formGroup.get(key);
      if (control && typeof control.value === 'string') {
        control.setValue(control.value.trim());
      }
    });
  }

  private resetFormControls() {
    if (!this.formGroup) return;
    this.suppressStatusReset = true;
    this.formGroup.reset();
    this.formGroup.markAsPristine();
    this.formGroup.markAsUntouched();
    Promise.resolve().then(() => {
      this.suppressStatusReset = false;
    });
  }
}
