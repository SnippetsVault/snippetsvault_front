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

  formErrors(form: FormGroup): string[] {
    const messages = new Set<string>();

    Object.values(form.controls).forEach((control) => {
      const message = this.firstError(control);
      if (message) {
        messages.add(message);
      }
    });

    return Array.from(messages);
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

  private translateError(key: string, value: unknown): string {
    switch (key) {
      case 'required':
        return this.translationService.translate('formErrors.required');
      case 'email':
        return this.translationService.translate('formErrors.email');
      case 'minlength': {
        const min = (value as {requiredLength?: number})?.requiredLength ?? '';
        return this.format(this.translationService.translate('formErrors.minlength'), {min});
      }
      case 'maxlength': {
        const max = (value as {requiredLength?: number})?.requiredLength ?? '';
        return this.format(this.translationService.translate('formErrors.maxlength'), {max});
      }
      case 'pattern':
        return this.translationService.translate('formErrors.pattern');
      case 'requiredTrue':
        return this.translationService.translate('formErrors.requiredTrue');
      case 'mismatch':
        return this.translationService.translate('formErrors.mismatch');
      default:
        return this.translationService.translate('formErrors.generic');
    }
  }

  private format(template: string, params: Record<string, string | number>): string {
    return Object.entries(params).reduce((result, [key, value]) => {
      return result.replace(new RegExp(`{${key}}`, 'g'), String(value));
    }, template);
  }
}
