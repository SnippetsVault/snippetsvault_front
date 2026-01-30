import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges, TemplateRef, ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ItemService } from '../../services/item.service';
import { VaultService } from '../../services/vault.service';
import { TranslatePipe } from '../../pipe/translate.pipe';
import { FormLayoutComponent } from '../../layouts/form-layout/form-layout.component';
import { FormField, FormObject } from '../../models/form.model';
import { FormSubmitStatus } from '../../services/response.service';
import { FormErrorService } from '../../services/form-error.service';
import { finalize } from 'rxjs';
import { CreateItemPayload } from '../../models/item.model';
import { VaultSummary } from '../../models/vault.model';
import { ModalComponent } from '../../components/modal/modal.component';
import { PROGRAMMING_LANGUAGES, SHELL_TYPES } from '../../models/languages.constant';
import { CodeEditorComponent } from '../../components/input/code-editor.component';
import { CustomValidators } from '../../validators/custom-validators';

@Component({
  selector: 'app-item-create-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe, FormLayoutComponent, ModalComponent, CodeEditorComponent],
  templateUrl: './item-create-modal.component.html'
})
export class ItemCreateModalComponent implements OnInit, OnChanges, AfterViewInit {
  @Input() isOpen = false;
  @Input() vaultId: string | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() created = new EventEmitter<void>();

  @ViewChild('typeSelectorTpl') typeSelectorTpl?: TemplateRef<any>;
  @ViewChild('codeEditorTpl') codeEditorTpl?: TemplateRef<any>;
  @ViewChild('commandEditorTpl') commandEditorTpl?: TemplateRef<any>;

  form: FormGroup;
  loading = false;
  error: string | null = null;
  submitStatus: FormSubmitStatus | null = null;
  vaults: VaultSummary[] = [];

  uiItemTypes = [
    { value: 'VARIABLE', label: 'item.types.variable', icon: 'mdi-variable' },
    { value: 'CODE', label: 'item.types.code', icon: 'mdi-code-tags' },
    { value: 'COMMAND', label: 'item.types.command', icon: 'mdi-console-line' }
  ];

  programmingLanguages = PROGRAMMING_LANGUAGES;
  shellTypes = SHELL_TYPES;
  stepLabels = ['item.create.step.basic', 'item.create.step.details'];

  constructor(
    private fb: FormBuilder,
    private itemService: ItemService,
    private vaultService: VaultService,
    private formErrorService: FormErrorService,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      name: ['', [CustomValidators.required]],
      content: ['', [CustomValidators.required]],
      description: [''],
      itemType: [null, [CustomValidators.required]],
      language: ['javascript'],
      vaultId: [null, [CustomValidators.required]],
      isSecret: [false],
      variableKey: [null]
    });
  }

  ngOnInit(): void {
    this.vaultService.getPersonalVaults().subscribe(vaults => {
      this.vaults = vaults;
    });

    this.form.get('itemType')?.valueChanges.subscribe(itemType => {
      this.updateFormForType(itemType);
    });

    this.form.get('isSecret')?.valueChanges.subscribe(isSecret => {
      const currentType = this.form.get('itemType')?.value;
      if (currentType === 'VARIABLE' || currentType === 'SECRET') {
        this.form.get('itemType')?.setValue(isSecret ? 'SECRET' : 'VARIABLE', { emitEvent: false });
      }
    });

    this.updateFormForType(this.form.get('itemType')?.value);
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isOpen'] && !changes['isOpen'].currentValue) {
      this.resetForm();
    }

    if (changes['vaultId'] && changes['vaultId'].currentValue) {
      this.form.patchValue({ vaultId: this.vaultId });
    }
  }

  get formObject(): FormObject {
    return {
      fields: this.buildFields(),
      recaptcha: false,
      submit: {
        label: 'common.save',
        labelLoading: 'common.saving',
        labelSuccess: 'common.save',
        labelError: 'common.save',
      }
    };
  }

  private buildFields(): FormField[] {
    return [
      {
        name: 'name',
        label: 'item.form.name',
        type: 'text',
        required: true,
        stepIndex: 0,
        placeholder: 'item.form.namePlaceholder',
        value: this.form.get('name')?.value,
        valueChange: (v) => this.form.get('name')?.setValue(v),
        error: this.shouldShowError('name'),
        hint: this.fieldError('name'),
        classes: 'w-full'
      },
      {
        name: 'description',
        label: 'item.form.description',
        type: 'textarea',
        stepIndex: 0,
        placeholder: 'item.form.descriptionPlaceholder',
        value: this.form.get('description')?.value,
        valueChange: (v) => this.form.get('description')?.setValue(v),
        classes: 'w-full',
        rows: 3
      },
      {
        name: 'itemType',
        label: 'item.form.item_type',
        type: 'custom',
        stepIndex: 0,
        template: this.typeSelectorTpl,
        required: true,
        value: this.form.get('itemType')?.value,
        error: this.shouldShowError('itemType'),
        hint: this.fieldError('itemType'),
        classes: 'w-full'
      },
      {
        name: 'vaultId',
        label: 'item.form.vault',
        type: 'select',
        stepIndex: 1,
        visibleIf: () => !this.vaultId,
        required: true,
        value: this.form.get('vaultId')?.value,
        valueChange: (v) => this.form.get('vaultId')?.setValue(v),
        options: this.vaults.map(v => ({ label: v.name, value: v.id })),
        error: this.shouldShowError('vaultId'),
        hint: this.fieldError('vaultId'),
        classes: 'w-full'
      },
      {
        name: 'variableKey',
        label: 'item.form.key',
        type: 'text',
        stepIndex: 1,
        visibleIf: () => this.isVariableOrSecret,
        required: true,
        placeholder: 'item.form.keyPlaceholder',
        value: this.form.get('variableKey')?.value,
        valueChange: (v) => this.form.get('variableKey')?.setValue(v),
        error: this.shouldShowError('variableKey'),
        hint: this.fieldError('variableKey'),
        classes: 'w-full'
      },
      {
        name: 'content',
        label: 'item.form.value',
        type: 'textarea',
        stepIndex: 1,
        visibleIf: () => this.isVariableOrSecret,
        required: true,
        placeholder: 'item.form.variablePlaceholder',
        value: this.form.get('content')?.value,
        valueChange: (v) => this.form.get('content')?.setValue(v),
        error: this.shouldShowError('content'),
        hint: this.fieldError('content'),
        classes: 'w-full',
        rows: 4
      },
      {
        name: 'isSecret',
        label: 'item.form.markAsSecret',
        type: 'switch',
        stepIndex: 1,
        visibleIf: () => this.isVariableOrSecret,
        value: this.form.get('isSecret')?.value,
        valueChange: (v) => this.form.get('isSecret')?.setValue(v),
        classes: 'w-full mb-0',
        hint: 'item.form.secretHint'
      },
      {
        name: 'language',
        label: 'item.form.language',
        type: 'select',
        stepIndex: 1,
        visibleIf: () => this.isCodeType,
        required: true,
        options: this.programmingLanguages,
        value: this.form.get('language')?.value,
        valueChange: (v) => this.form.get('language')?.setValue(v),
        classes: 'w-full'
      },
      {
        name: 'content',
        label: 'item.form.code',
        type: 'custom',
        stepIndex: 1,
        visibleIf: () => this.isCodeType,
        template: this.codeEditorTpl,
        required: true,
        value: this.form.get('content')?.value,
        classes: 'w-full'
      },
      {
        name: 'language',
        label: 'item.form.shellType',
        type: 'select',
        stepIndex: 1,
        visibleIf: () => this.isCommandType,
        required: true,
        options: this.shellTypes,
        value: this.form.get('language')?.value || 'bash',
        valueChange: (v) => this.form.get('language')?.setValue(v),
        classes: 'w-full'
      },
      {
        name: 'content',
        label: 'item.form.command',
        type: 'custom',
        stepIndex: 1,
        visibleIf: () => this.isCommandType,
        template: this.commandEditorTpl,
        required: true,
        value: this.form.get('content')?.value,
        classes: 'w-full'
      }
    ];
  }

  get selectedType(): string {
    return this.form.get('itemType')?.value || null;
  }

  get isCodeType(): boolean {
    return this.selectedType === 'CODE';
  }

  get isCommandType(): boolean {
    return this.selectedType === 'COMMAND';
  }

  get isVariableOrSecret(): boolean {
    return this.selectedType === 'VARIABLE' || this.selectedType === 'SECRET';
  }

  get contentValue(): string {
    return this.form.get('content')?.value || '';
  }

  get languageValue(): string {
    return this.form.get('language')?.value || 'javascript';
  }

  handleClose() {
    this.resetForm();
    this.close.emit();
  }

  onCodeChange(value: string): void {
    this.form.get('content')?.setValue(value);
    this.form.get('content')?.markAsTouched();
  }

  onContentChange(event: Event): void {
    const element = event.target as HTMLInputElement | HTMLTextAreaElement;
    this.form.get('content')?.setValue(element.value);
  }

  onTypeSelect(typeValue: string): void {
    const currentIsSecret = this.form.get('isSecret')?.value;
    if (typeValue === 'VARIABLE' && currentIsSecret) {
      typeValue = 'SECRET';
    }
    this.form.get('itemType')?.setValue(typeValue);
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

    console.log(payload)

    // this.itemService.createItem(payload)
    //   .pipe(finalize(() => this.loading = false))
    //   .subscribe({
    //     next: () => {
    //       this.submitStatus = 'success';
    //       this.created.emit();
    //       this.handleClose();
    //     },
    //     error: (err) => {
    //       this.submitStatus = 'error';
    //       this.error = err.error?.message || 'item.create.validation.failed';
    //     }
    //   });
  }

  shouldShowError(controlName: string): boolean {
    return this.formErrorService.shouldShowError(this.form.get(controlName));
  }

  fieldError(controlName: string): string | undefined {
    return this.formErrorService.firstError(this.form.get(controlName));
  }

  private updateFormForType(type: string): void {
    const languageControl = this.form.get('language');
    const variableKeyControl = this.form.get('variableKey');

    if (type === 'CODE' || type === 'COMMAND') {
      languageControl?.setValidators([CustomValidators.required]);
      if (!languageControl?.value) {
        languageControl?.setValue(type === 'CODE' ? 'javascript' : 'bash');
      }
    } else {
      languageControl?.clearValidators();
    }
    languageControl?.updateValueAndValidity();

    if (type === 'VARIABLE' || type === 'SECRET') {
      variableKeyControl?.setValidators([CustomValidators.required]);
    } else {
      variableKeyControl?.clearValidators();
    }
    variableKeyControl?.updateValueAndValidity();
  }

  private resetForm() {
    this.form.reset({
      name: '',
      content: '',
      description: '',
      itemType: null,
      vaultId: null
    });
    this.error = null;
    this.submitStatus = null;
  }
}
