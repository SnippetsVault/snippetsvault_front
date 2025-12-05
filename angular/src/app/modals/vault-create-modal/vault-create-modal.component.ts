import {CommonModule} from '@angular/common';
import {Component, EventEmitter, Input, OnChanges, Output, SimpleChanges} from '@angular/core';
import {ReactiveFormsModule, FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ModalComponent} from '../../components/modal/modal.component';
import {LabelComponent} from '../../components/form/label/label.component';
import {InputFieldComponent} from '../../components/form/input/input-field.component';
import {TextAreaComponent} from '../../components/form/input/text-area.component';
import {ButtonComponent} from '../../components/button/button.component';
import {TranslationService} from '../../services/translation.service';
import {VaultService} from '../../services/vault.service';
import {ResponseService} from '../../services/response.service';
import {FormErrorService} from '../../services/form-error.service';
import {CreateVaultPayload} from '../../models/vault.model';
import {finalize} from 'rxjs';

@Component({
  selector: 'app-vault-create-modal',
  standalone: true,
  imports: [
    CommonModule,
    ModalComponent,
    ReactiveFormsModule,
    LabelComponent,
    InputFieldComponent,
    TextAreaComponent,
    ButtonComponent,
  ],
  templateUrl: './vault-create-modal.component.html',
})
export class VaultCreateModalComponent implements OnChanges {

  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();
  @Output() created = new EventEmitter<void>();

  vaultForm: FormGroup;
  isCreatingVault = false;

  constructor(
    private formBuilder: FormBuilder,
    private translationService: TranslationService,
    private vaultService: VaultService,
    private responseService: ResponseService,
    private formErrorService: FormErrorService,
  ) {
    this.vaultForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isOpen'] && !changes['isOpen'].currentValue) {
      this.resetForm();
    }
  }

  t(key: string, fallback: string): string {
    const translated = this.translationService.translate(key);
    return translated === key ? fallback : translated;
  }

  handleClose() {
    this.resetForm();
    this.close.emit();
  }

  submitVaultForm() {
    if (this.vaultForm.invalid) {
      this.vaultForm.markAllAsTouched();
      return;
    }

    const {name, description} = this.vaultForm.value;
    const payload: CreateVaultPayload = {
      name,
      description: description || undefined,
    };

    this.isCreatingVault = true;
    this.vaultService.createVault(payload)
      .pipe(finalize(() => this.isCreatingVault = false))
      .subscribe({
        next: (response) => {
          this.responseService.notifySuccess(response, 'response.vault.create.success');
          this.created.emit();
          this.handleClose();
        },
        error: (error) => {
          this.responseService.notifyError(error, 'response.vault.create.error');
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
    });
  }
}
