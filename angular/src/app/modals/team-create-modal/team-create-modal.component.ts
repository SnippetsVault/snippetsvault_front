import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalComponent } from '../../components/modal/modal.component';
import { TranslationService } from '../../services/translation.service';
import { TeamService } from '../../services/team.service';
import { FormErrorService } from '../../services/form-error.service';
import { CreateTeamPayload } from '../../models/team.model';
import { finalize } from 'rxjs';
import { FormLayoutComponent } from '../../layouts/form-layout/form-layout.component';
import { FormField, FormObject } from '../../models/form.model';
import { FormSubmitStatus } from '../../services/response.service';
import { TranslatePipe } from '../../pipe/translate.pipe';
import { IconPickerComponent } from '../../components/icon-picker/icon-picker.component';
import {CustomValidators} from '../../validators/custom-validators';

@Component({
  selector: 'app-team-create-modal',
  standalone: true,
  imports: [
    CommonModule,
    ModalComponent,
    ReactiveFormsModule,
    FormLayoutComponent,
    TranslatePipe,
    IconPickerComponent,
  ],
  templateUrl: './team-create-modal.component.html',
})
export class TeamCreateModalComponent implements OnChanges {

  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();
  @Output() created = new EventEmitter<void>();

  teamForm: FormGroup;
  isCreatingTeam = false;
  submitError: string | null = null;
  submitStatus: FormSubmitStatus | null = null;

  defaultIcon = 'mdi-account-group-outline';
  defaultColor = 'blue';
  selectedIcon = 'mdi-account-group-outline';
  selectedColor = 'blue';

  constructor(
    private formBuilder: FormBuilder,
    private translationService: TranslationService,
    private teamService: TeamService,
    private formErrorService: FormErrorService,
  ) {
    this.teamForm = this.formBuilder.group({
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
    this.teamForm.get('icon')?.setValue(icon);
  }

  onColorChange(color: string): void {
    this.selectedColor = color;
    this.teamForm.get('color')?.setValue(color);
  }

  submitTeamForm() {
    if (this.teamForm.invalid) {
      this.teamForm.markAllAsTouched();
      return;
    }

    const { name, description, icon, color } = this.teamForm.value;
    const payload: CreateTeamPayload = {
      name,
      description: description || undefined,
      icon: icon || this.defaultIcon,
      color: color || this.defaultColor,
    };

    this.isCreatingTeam = true;
    this.submitError = null;
    this.submitStatus = null;
    this.teamService.createTeam(payload)
      .pipe(finalize(() => this.isCreatingTeam = false))
      .subscribe({
        next: () => {
          this.submitStatus = 'success';
          this.created.emit();
          this.handleClose();
        },
        error: () => {
          this.submitStatus = 'error';
        },
      });
  }

  shouldShowTeamError(controlName: string): boolean {
    return this.formErrorService.shouldShowError(this.teamForm.get(controlName));
  }

  teamFieldError(controlName: string): string | undefined {
    return this.formErrorService.firstError(this.teamForm.get(controlName));
  }

  private resetForm() {
    this.teamForm.reset({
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

  get teamFormObject(): FormObject {
    const fields: FormField[] = [
      {
        label: 'team.list.columns.name',
        name: 'name',
        placeholder: 'team.form.titlePlaceholder',
        type: 'text',
        required: true,
        value: this.teamForm.get('name')?.value || '',
        valueChange: (value) => this.teamForm.get('name')?.setValue(value),
        classes: 'space-y-1',
        inputClasses: 'form-input',
        error: this.shouldShowTeamError('name'),
        hint: this.teamFieldError('name'),
      },
      {
        label: 'team.list.columns.description',
        name: 'description',
        placeholder: 'team.form.descriptionPlaceholder',
        type: 'textarea',
        required: false,
        value: this.teamForm.get('description')?.value || '',
        valueChange: (value) => this.teamForm.get('description')?.setValue(value),
        classes: 'space-y-1',
        inputClasses: 'resize-none',
      },
    ];

    return {
      fields,
      recaptcha: false,
      submit: {
        label: 'team.create.title',
        labelLoading: 'common.loading',
        labelSuccess: 'common.success',
        labelError: 'common.error',
        className: 'min-w-[150px] flex items-center justify-center gap-2',
      },
    };
  }
}
