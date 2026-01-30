import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalComponent } from '../../components/modal/modal.component';
import { VaultService } from '../../services/vault.service';
import { FormErrorService } from '../../services/form-error.service';
import { VaultDetail } from '../../models/vault.model';
import { finalize } from 'rxjs';
import { FormLayoutComponent } from '../../layouts/form-layout/form-layout.component';
import { FormField, FormObject } from '../../models/form.model';
import { FormSubmitStatus } from '../../services/response.service';
import { TranslatePipe } from '../../pipe/translate.pipe';
import { IconPickerComponent } from '../../components/icon-picker/icon-picker.component';
import {CustomValidators} from '../../validators/custom-validators';

@Component({
    selector: 'app-vault-edit-modal',
    standalone: true,
    imports: [
        CommonModule,
        ModalComponent,
        ReactiveFormsModule,
        FormLayoutComponent,
        TranslatePipe,
        IconPickerComponent,
    ],
    templateUrl: './vault-edit-modal.component.html',
})
export class VaultEditModalComponent implements OnChanges {

    @Input() isOpen = false;
    @Input() vault: VaultDetail | null = null;
    @Output() close = new EventEmitter<void>();
    @Output() updated = new EventEmitter<void>();

    vaultForm: FormGroup;
    isSubmitting = false;
    submitError: string | null = null;
    submitStatus: FormSubmitStatus | null = null;

    defaultIcon = 'mdi-safe-square-outline';
    defaultColor = 'blue';
    selectedIcon = 'mdi-safe-square-outline';
    selectedColor = 'blue';

    constructor(
        private formBuilder: FormBuilder,
        private vaultService: VaultService,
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
        if (changes['isOpen'] && changes['isOpen'].currentValue && this.vault) {
            this.initFormWithVault(this.vault);
        }
        if (changes['isOpen'] && !changes['isOpen'].currentValue) {
            this.resetForm();
        }
    }

    private initFormWithVault(vault: VaultDetail): void {
        this.selectedIcon = vault.icon || this.defaultIcon;
        this.selectedColor = vault.color || this.defaultColor;
        this.vaultForm.patchValue({
            name: vault.name,
            description: vault.description || '',
            icon: this.selectedIcon,
            color: this.selectedColor,
        });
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

    submitForm() {
        if (this.vaultForm.invalid || !this.vault) {
            this.vaultForm.markAllAsTouched();
            return;
        }

        const { name, description, icon, color } = this.vaultForm.value;
        const payload = {
            name,
            description: description || undefined,
            icon: icon || this.defaultIcon,
            color: color || this.defaultColor,
        };

        this.isSubmitting = true;
        this.submitError = null;
        this.submitStatus = null;
        this.vaultService.updateVault(this.vault.id, payload)
            .pipe(finalize(() => this.isSubmitting = false))
            .subscribe({
                next: () => {
                    this.submitStatus = 'success';
                    this.updated.emit();
                    this.handleClose();
                },
                error: () => {
                    this.submitStatus = 'error';
                },
            });
    }

    shouldShowError(controlName: string): boolean {
        return this.formErrorService.shouldShowError(this.vaultForm.get(controlName));
    }

    fieldError(controlName: string): string | undefined {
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

    get formObject(): FormObject {
        const fields: FormField[] = [
            {
                label: 'vault.form.name',
                name: 'name',
                placeholder: 'vault.form.namePlaceholder',
                type: 'text',
                required: true,
                value: this.vaultForm.get('name')?.value || '',
                valueChange: (value) => this.vaultForm.get('name')?.setValue(value),
                classes: 'space-y-1',
                inputClasses: 'form-input',
                error: this.shouldShowError('name'),
                hint: this.fieldError('name'),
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
                label: 'common.save',
                labelLoading: 'common.loading',
                labelSuccess: 'common.success',
                labelError: 'common.error',
                className: 'min-w-[150px] flex items-center justify-center gap-2',
            },
        };
    }
}
