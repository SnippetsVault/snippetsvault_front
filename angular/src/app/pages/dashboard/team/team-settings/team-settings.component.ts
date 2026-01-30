import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TeamService } from '../../../../services/team.service';
import { TeamDetail } from '../../../../models/team.model';
import { TranslatePipe } from '../../../../pipe/translate.pipe';
import { IconPickerComponent } from '../../../../components/icon-picker/icon-picker.component';
import { FormLayoutComponent } from '../../../../layouts/form-layout/form-layout.component';
import { FormField, FormObject } from '../../../../models/form.model';
import { FormSubmitStatus } from '../../../../services/response.service';
import { FormErrorService } from '../../../../services/form-error.service';
import { finalize } from 'rxjs';
import {CustomValidators} from '../../../../validators/custom-validators';

@Component({
    selector: 'app-team-settings',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        TranslatePipe,
        IconPickerComponent,
        FormLayoutComponent
    ],
    templateUrl: './team-settings.component.html'
})
export class TeamSettingsComponent implements OnInit {
    team: TeamDetail | null = null;
    loading = true;
    teamForm: FormGroup;
    isSubmitting = false;
    submitError: string | null = null;
    submitStatus: FormSubmitStatus | null = null;

    selectedIcon = 'mdi-account-group-outline';
    selectedColor = 'blue';

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private teamService: TeamService,
        private formBuilder: FormBuilder,
        private formErrorService: FormErrorService
    ) {
        this.teamForm = this.formBuilder.group({
            name: ['', [CustomValidators.required, Validators.minLength(3)]],
            description: [''],
            icon: ['mdi-account-group-outline'],
            color: ['blue'],
        });
    }

    ngOnInit(): void {
        const id = this.route.parent?.snapshot.paramMap.get('id');
        if (id) {
            this.teamService.getTeam(id).subscribe({
                next: (team) => {
                    this.team = team;
                    this.loading = false;
                    this.initFormWithTeam(team);
                },
                error: () => {
                    this.loading = false;
                    this.router.navigate(['/dashboard']);
                }
            });
        }
    }

    private initFormWithTeam(team: TeamDetail): void {
        this.selectedIcon = team.icon || 'mdi-account-group-outline';
        this.selectedColor = team.color || 'blue';
        this.teamForm.patchValue({
            name: team.name,
            description: team.description || '',
            icon: this.selectedIcon,
            color: this.selectedColor,
        });
    }

    onIconChange(icon: string): void {
        this.selectedIcon = icon;
        this.teamForm.get('icon')?.setValue(icon);
    }

    onColorChange(color: string): void {
        this.selectedColor = color;
        this.teamForm.get('color')?.setValue(color);
    }

    submitForm(): void {
        if (this.teamForm.invalid || !this.team) {
            this.teamForm.markAllAsTouched();
            return;
        }

        const { name, description, icon, color } = this.teamForm.value;
        const payload = {
            name,
            description: description || undefined,
            icon: icon || this.selectedIcon,
            color: color || this.selectedColor,
        };

        this.isSubmitting = true;
        this.submitError = null;
        this.submitStatus = null;

        this.teamService.updateTeam(this.team.id, payload)
            .pipe(finalize(() => this.isSubmitting = false))
            .subscribe({
                next: () => {
                    this.submitStatus = 'success';
                    if (this.team) {
                        this.team.name = name;
                        this.team.description = description;
                        this.team.icon = icon;
                        this.team.color = color;
                    }
                },
                error: () => {
                    this.submitStatus = 'error';
                },
            });
    }

    shouldShowError(controlName: string): boolean {
        return this.formErrorService.shouldShowError(this.teamForm.get(controlName));
    }

    fieldError(controlName: string): string | undefined {
        return this.formErrorService.firstError(this.teamForm.get(controlName));
    }

    get formObject(): FormObject {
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
                error: this.shouldShowError('name'),
                hint: this.fieldError('name'),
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
                label: 'common.save',
                labelLoading: 'common.loading',
                labelSuccess: 'common.success',
                labelError: 'common.error',
                className: 'min-w-[150px] flex items-center justify-center gap-2',
            },
        };
    }
}
