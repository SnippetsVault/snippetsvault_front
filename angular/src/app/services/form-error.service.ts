import {Injectable} from '@angular/core';
import {AbstractControl, FormGroup, ValidationErrors, ValidatorFn} from '@angular/forms';
import {TranslationService} from './translation.service';

@Injectable({providedIn: 'root'})
export class FormErrorService {
  constructor(private translationService: TranslationService) {}

  shouldShowError(control: AbstractControl | null): boolean {
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  firstError(control: AbstractControl | null): string | undefined {
    if (!this.shouldShowError(control) || !control?.errors) {
      return undefined;
    }

    const entries = Object.entries(control.errors) as [string, unknown][];
    if (!entries.length) return undefined;

    const [key, value] = entries[0];
    return this.translateError(key, value);
  }

  passwordRequirements(): ValidatorFn {
    const pattern = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    return (control: AbstractControl | null): ValidationErrors | null => {
      if (!control) return null;
      const value = control.value ?? '';
      if (!value) return null;
      return pattern.test(value) ? null : {passwordRequirements: true};
    };
  }

  matchFields(primary: string, confirmation: string): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      if (!(group instanceof FormGroup)) return null;

      const primaryControl = group.get(primary);
      const confirmationControl = group.get(confirmation);
      if (!primaryControl || !confirmationControl) return null;

      const mismatch = primaryControl.value !== confirmationControl.value;
      if (mismatch) {
        const existingErrors = confirmationControl.errors || {};
        confirmationControl.setErrors({...existingErrors, mismatch: true});
      } else if (confirmationControl.hasError('mismatch')) {
        const {mismatch, ...rest} = confirmationControl.errors || {};
        const newErrors = Object.keys(rest).length ? rest : null;
        confirmationControl.setErrors(newErrors);
      }

      return null;
    };
  }

  email(): ValidatorFn {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return (control: AbstractControl | null): ValidationErrors | null => {
      if (!control) return null;
      const value = control.value ?? '';
      if (!value) return null;
      return pattern.test(value) ? null : {email: true};
    };
  }

  strictEmail(): ValidatorFn {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    return (control: AbstractControl | null): ValidationErrors | null => {
      if (!control) return null;
      const value = control.value ?? '';
      if (!value) return null;
      return pattern.test(value) ? null : {email: true};
    };
  }

  private translateError(key: string, value: unknown): string {
    switch (key) {
      case 'required':
        return this.translationService.translate('general.formErrors.required');
      case 'email':
        return this.translationService.translate('general.formErrors.email');
      case 'minlength': {
        const min = (value as {requiredLength?: number})?.requiredLength ?? '';
        return this.format(this.translationService.translate('general.formErrors.minlength'), {min});
      }
      case 'maxlength': {
        const max = (value as {requiredLength?: number})?.requiredLength ?? '';
        return this.format(this.translationService.translate('general.formErrors.maxlength'), {max});
      }
      case 'pattern':
        return this.translationService.translate('general.formErrors.pattern');
      case 'passwordRequirements':
        return this.translationService.translate('general.formErrors.passwordRequirements');
      case 'requiredTrue':
        return this.translationService.translate('general.formErrors.requiredTrue');
      case 'mismatch':
        return this.translationService.translate('general.formErrors.mismatch');
      default:
        return this.translationService.translate('general.formErrors.generic');
    }
  }

  private format(template: string, params: Record<string, string | number>): string {
    return Object.entries(params).reduce((result, [key, value]) => {
      return result.replace(new RegExp(`{${key}}`, 'g'), String(value));
    }, template);
  }
}
