import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, TemplateRef, ViewChild } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalComponent } from '../../components/modal/modal.component';
import { TranslationService } from '../../services/translation.service';
import { VaultService } from '../../services/vault.service';
import { ResponseService } from '../../services/response.service';
import { FormErrorService } from '../../services/form-error.service';
import { CreateVaultPayload } from '../../models/vault.model';
import { finalize } from 'rxjs';
import { FormLayoutComponent } from '../../layouts/form-layout/form-layout.component';
import { FormField, FormObject } from '../../models/form.model';
import { FormSubmitStatus } from '../../services/response.service';
import { TranslatePipe } from '../../pipe/translate.pipe';
import { IconPickerComponent } from '../../components/icon-picker/icon-picker.component';
import {CustomValidators} from '../../validators/custom-validators';

@Component({
  selector: 'app-vault-create-modal',
  standalone: true,
  imports: [
    CommonModule,
    ModalComponent,
    ReactiveFormsModule,
    FormLayoutComponent,
    TranslatePipe,
    IconPickerComponent,
  ],
  templateUrl: './vault-create-modal.component.html',
})
export class VaultCreateModalComponent implements OnChanges {

  @Input() isOpen = true;
  @Input() defaultTeamId: string | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() created = new EventEmitter<void>();

  vaultForm: FormGroup;
  isCreatingVault = false;
  submitError: string | null = null;
  submitStatus: FormSubmitStatus | null = null;

  defaultIcon = 'mdi-safe-square-outline';
  defaultColor = 'blue';
  selectedIcon = 'mdi-safe-square-outline';
  selectedColor = 'blue';

  constructor(
    private formBuilder: FormBuilder,
    private translationService: TranslationService,
    private vaultService: VaultService,
    private responseService: ResponseService,
    private formErrorService: FormErrorService,
  ) {
    this.vaultForm = this.formBuilder.group({
      name: ['', [CustomValidators.required, Validators.minLength(3)]],
      description: [''],
      icon: [this.defaultIcon],
      color: [this.defaultColor],
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isOpen'] && !changes['isOpen'].currentValue) {
      this.resetForm();
    }
  }

  handleClose() {
    this.resetForm();
    this.close.emit();
  }

  onIconChange(icon: string): void {
    this.selectedIcon = icon;
    this.vaultForm.get('icon')?.setValue(icon);
  }

  onColorChange(color: string): void {
    this.selectedColor = color;
    this.vaultForm.get('color')?.setValue(color);
  }

  submitVaultForm() {
    if (this.vaultForm.invalid) {
      this.vaultForm.markAllAsTouched();
      return;
    }

    const { name, description, icon, color } = this.vaultForm.value;
    const payload: CreateVaultPayload = {
      name,
      description: description || undefined,
      teamId: this.defaultTeamId,
      icon: icon || this.defaultIcon,
      color: color || this.defaultColor,
    };

    this.isCreatingVault = true;
    this.submitError = null;
    this.submitStatus = null;
    this.vaultService.createVault(payload)
      .pipe(finalize(() => this.isCreatingVault = false))
      .subscribe({
        next: (response) => {
          this.submitStatus = 'success';
          this.created.emit();
          this.handleClose();
        },
        error: () => {
          this.submitStatus = 'error';
        },
      });
  }

  shouldShowVaultError(controlName: string): boolean {
    return this.formErrorService.shouldShowError(this.vaultForm.get(controlName));
  }

  vaultFieldError(controlName: string): string | undefined {
    return this.formErrorService.firstError(this.vaultForm.get(controlName));
  }

  private resetForm() {
    this.vaultForm.reset({
      name: '',
      description: '',
      icon: this.defaultIcon,
      color: this.defaultColor,
    });
    this.selectedIcon = this.defaultIcon;
    this.selectedColor = this.defaultColor;
    this.submitError = null;
    this.submitStatus = null;
  }

  get vaultFormObject(): FormObject {
    const fields: FormField[] = [
      {
        label: 'vault.form.title',
        name: 'name',
        placeholder: 'vault.form.titlePlaceholder',
        type: 'text',
        required: true,
        value: this.vaultForm.get('name')?.value || '',
        valueChange: (value) => this.vaultForm.get('name')?.setValue(value),
        classes: 'space-y-1',
        inputClasses: 'form-input',
        error: this.shouldShowVaultError('name'),
        hint: this.vaultFieldError('name'),
      },
      {
        label: 'vault.form.description',
        name: 'description',
        placeholder: 'vault.form.descriptionPlaceholder',
        type: 'textarea',
        required: false,
        value: this.vaultForm.get('description')?.value || '',
        valueChange: (value) => this.vaultForm.get('description')?.setValue(value),
        classes: 'space-y-1',
        inputClasses: 'resize-none',
      },
    ];

    return {
      fields,
      recaptcha: false,
      submit: {
        label: 'vault.form.submit',
        labelLoading: 'vault.form.submitting',
        labelSuccess: 'vault.form.submit',
        labelError: 'vault.form.submit',
        className: 'min-w-[150px] flex items-center justify-center gap-2',
      },
    };
  }
}

