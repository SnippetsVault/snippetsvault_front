import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {ItemService} from '../../../../services/item.service';
import {VaultService} from '../../../../services/vault.service';
import {Router, RouterLink} from '@angular/router';
import {TranslatePipe} from '../../../../pipe/translate.pipe';
import {FormLayoutComponent} from '../../../../layouts/form-layout/form-layout.component';
import {FormField, FormObject} from '../../../../models/form.model';
import {FormSubmitStatus} from '../../../../services/response.service';
import {FormErrorService} from '../../../../services/form-error.service';
import {finalize} from 'rxjs';
import {CreateItemPayload} from '../../../../models/item.model';
import {VaultSummary} from '../../../../models/vault.model';

@Component({
  selector: 'app-item-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, TranslatePipe, FormLayoutComponent],
  templateUrl: './item-create.component.html'
})
export class ItemCreateComponent implements OnInit {
  form: FormGroup;
  loading = false;
  error: string | null = null;
  submitStatus: FormSubmitStatus | null = null;
  vaults: VaultSummary[] = [];

  constructor(
    private fb: FormBuilder,
    private itemService: ItemService,
    private vaultService: VaultService,
    private router: Router,
    private formErrorService: FormErrorService
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required]],
      content: ['', [Validators.required]],
      description: [''],
      type: ['TEXT', [Validators.required]],
      vaultId: [null]
    });
  }

  ngOnInit(): void {
    this.vaultService.getPersonalVaults().subscribe(vaults => {
      this.vaults = vaults;
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = null;
    this.submitStatus = null;

    const payload: CreateItemPayload = this.form.value;

    this.itemService.createItem(payload)
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: () => {
          this.submitStatus = 'success';
          this.router.navigate(['/dashboard/items']);
        },
        error: (err) => {
          this.submitStatus = 'error';
          this.error = err.error?.message || 'item.create.validation.failed';
        }
      });
  }

  shouldShowError(controlName: string): boolean {
    return this.formErrorService.shouldShowError(this.form.get(controlName));
  }

  fieldError(controlName: string): string | undefined {
    return this.formErrorService.firstError(this.form.get(controlName));
  }

  get formObject(): FormObject {
    const fields: FormField[] = [
      {
        label: 'item.list.columns.name',
        name: 'name',
        placeholder: 'item.form.titlePlaceholder',
        type: 'text',
        required: true,
        value: this.form.get('name')?.value || '',
        valueChange: (value) => this.form.get('name')?.setValue(value),
        classes: 'space-y-1',
        error: this.shouldShowError('name'),
        hint: this.fieldError('name'),
      },
      {
        label: 'item.list.columns.type',
        name: 'type',
        type: 'select',
        required: true,
        value: this.form.get('type')?.value || 'TEXT',
        valueChange: (value) => this.form.get('type')?.setValue(value),
        options: [
          {label: 'Text', value: 'TEXT'},
          {label: 'Code', value: 'CODE'},
          {label: 'Password', value: 'PASSWORD'},
        ],
        classes: 'space-y-1',
      },
      {
        label: 'item.detail.vault',
        name: 'vaultId',
        type: 'select',
        required: false,
        value: this.form.get('vaultId')?.value || null,
        valueChange: (value) => this.form.get('vaultId')?.setValue(value),
        options: [
          {label: '-- Select --', value: null},
          ...this.vaults.map(v => ({label: v.name, value: v.id}))
        ],
        classes: 'space-y-1',
      },
      {
        label: 'item.detail.content',
        name: 'content',
        placeholder: 'item.form.contentPlaceholder',
        type: 'textarea',
        required: true,
        value: this.form.get('content')?.value || '',
        valueChange: (value) => this.form.get('content')?.setValue(value),
        classes: 'space-y-1',
        inputClasses: 'resize-none',
        error: this.shouldShowError('content'),
        hint: this.fieldError('content'),
      },
      {
        label: 'item.list.columns.description',
        name: 'description',
        placeholder: 'item.form.descriptionPlaceholder',
        type: 'textarea',
        required: false,
        value: this.form.get('description')?.value || '',
        valueChange: (value) => this.form.get('description')?.setValue(value),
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
        icon: '',
        iconPosition: 'end',
        className: 'min-w-[150px] flex items-center justify-center gap-2',
      },
    };
  }
}
