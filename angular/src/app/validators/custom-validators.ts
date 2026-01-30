import { AbstractControl, ValidationErrors } from '@angular/forms';

export class CustomValidators {
  static required(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    const isWhitespace = value === null || value === undefined || value.toString().trim().length === 0;
    return isWhitespace ? { 'required': true } : null;
  }
}
