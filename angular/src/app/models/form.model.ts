import {TemplateRef} from '@angular/core';
import {HttpContextToken} from '@angular/common/http';

type Primitive = string | number | boolean | null;
export type FormValueChange = (value: Primitive) => void;

export interface FormOption {
  label: string;
  value: Primitive;
}

export interface FormField {
  label: string;
  name: string;
  placeholder?: string;
  type: string;
  required?: boolean;
  validators?: any;
  value: Primitive;
  valueChange?: FormValueChange;
  classes: string;
  minValue?: string;
  maxValue?: string;
  visibleIf?: () => boolean;
  multiple?: boolean;
  disabled?: boolean;
  stepIndex?: number;
  hint?: string;
  error?: boolean;
  allowPasswordToggle?: boolean;
  wrapperClasses?: string;
  inputClasses?: string;
  rows?: number;
  options?: FormOption[];
  template?: TemplateRef<any>;
}

export interface FormSubmit {
  label: string;
  labelLoading?: string;
  labelSuccess: string;
  labelError: string;
  icon?: string;
  iconPosition?: 'start' | 'end';
  className?: string;
}

export type FormLayoutContent = TemplateRef<unknown> | string | null | undefined;

export interface FormObject {
  fields: FormField[];
  recaptcha: boolean;
  submit: FormSubmit;
  headerContent?: FormLayoutContent;
  footerContent?: FormLayoutContent;
  resetOnSuccess?: boolean;
  resetOnError?: boolean;
}

export const FORM_ERROR_KEYS = {
  signIn: 'auth-signin',
  signUp: 'auth-signup',
  forgotPassword: 'auth-forgot-password',
  resetPassword: 'auth-reset-password',
  createPassword: 'auth-create-password',
  twoStepVerification: 'auth-two-step',
  twoFactorEmail: 'account-2fa-email',
  twoFactorGoogle: 'account-2fa-google',
  twoFactorDisable: 'account-2fa-disable',
  changePassword: 'account-change-password',
  accountFullName: 'account-fullname',
  accountChangeEmail: 'account-change-email',
} as const;

export type FormErrorKey = typeof FORM_ERROR_KEYS[keyof typeof FORM_ERROR_KEYS];
export const FORM_ERROR_CONTEXT = new HttpContextToken<string | null>(() => null);
