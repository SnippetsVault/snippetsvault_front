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
