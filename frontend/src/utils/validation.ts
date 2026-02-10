/**
 * Client-side validation – mirrors backend Joi rules:
 * Email: valid format
 * Name: min 3 chars
 * Password: min 8 chars, 1 letter, 1 number, 1 special char (!@#$%^&*(),.?":{}|<>)
 */
export type ValidationKey =
  | 'emailRequired'
  | 'emailInvalid'
  | 'nameRequired'
  | 'nameMin'
  | 'passwordRequired'
  | 'passwordMin'
  | 'passwordLetter'
  | 'passwordNumber'
  | 'passwordSpecial';

export function validateEmail(value: string): 'emailRequired' | 'emailInvalid' | null {
  if (!value) return 'emailRequired';
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(value) ? null : 'emailInvalid';
}

export function validateName(value: string): 'nameRequired' | 'nameMin' | null {
  if (!value) return 'nameRequired';
  return value.length >= 3 ? null : 'nameMin';
}

export function validatePassword(value: string): 'passwordRequired' | 'passwordMin' | 'passwordLetter' | 'passwordNumber' | 'passwordSpecial' | null {
  if (!value) return 'passwordRequired';
  if (value.length < 8) return 'passwordMin';
  if (!/[a-zA-Z]/.test(value)) return 'passwordLetter';
  if (!/[0-9]/.test(value)) return 'passwordNumber';
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) return 'passwordSpecial';
  return null;
}
