import { AuthFormPayload } from '../types/platform';

export type SignUpFieldKey =
  | 'fullName'
  | 'username'
  | 'email'
  | 'country'
  | 'password'
  | 'confirmPassword'
  | 'terms';

export interface AuthValidationResult {
  valid: boolean;
  errors: Partial<Record<SignUpFieldKey | 'identifier', string>>;
}

export interface PasswordStrengthSummary {
  score: number; // 0 to 4
  label: 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: {
    minLength: boolean;
    hasUpperAndLower: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
  errorMessage?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_REGEX = /^[a-z0-9_-]{3,30}$/;

export const COUNTRY_OPTIONS: string[] = [
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'Kenya',
  'Nigeria',
  'South Africa',
  'Ghana',
  'Brazil',
  'France',
  'Germany',
  'Spain',
  'Portugal',
  'India',
  'Philippines',
  'Singapore',
  'New Zealand',
  'Tanzania',
  'Uganda',
  'Other',
];

export function evaluatePasswordStrength(password: string): PasswordStrengthSummary {
  const minLength = password.length >= 8;
  const hasUpperAndLower = /[A-Z]/.test(password) && /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  const score = [minLength, hasUpperAndLower, hasNumber, hasSpecial].filter(Boolean).length;
  const label: PasswordStrengthSummary['label'] =
    score <= 1 ? 'Weak' : score === 2 ? 'Fair' : score === 3 ? 'Good' : 'Strong';

  let errorMessage: string | undefined;
  if (!minLength) {
    errorMessage = 'Password must be at least 8 characters long.';
  } else if (!hasUpperAndLower) {
    errorMessage = 'Include both uppercase and lowercase letters.';
  } else if (!hasNumber) {
    errorMessage = 'Include at least one number.';
  } else if (!hasSpecial) {
    errorMessage = 'Include at least one special character (e.g., !@#$%).';
  }

  return {
    score,
    label,
    checks: { minLength, hasUpperAndLower, hasNumber, hasSpecial },
    errorMessage,
  };
}

export function validateSignInInput(payload: {
  identifier: string;
  password: string;
}): AuthValidationResult {
  const errors: AuthValidationResult['errors'] = {};

  if (!payload.identifier.trim()) {
    errors.identifier = 'Please enter your email address or username.';
  }

  if (!payload.password) {
    errors.password = 'Please enter your password.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateSignUpInput(
  payload: AuthFormPayload & {
    username: string;
    country: string;
    confirmPassword: string;
    acceptedTerms: boolean;
    acceptedPrivacy: boolean;
  }
): AuthValidationResult {
  const errors: AuthValidationResult['errors'] = {};

  if (!payload.fullName || payload.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  const normalizedUsername = payload.username.trim().toLowerCase();
  if (!normalizedUsername) {
    errors.username = 'Please choose a username.';
  } else if (!USERNAME_REGEX.test(normalizedUsername)) {
    errors.username =
      'Use 3–30 lowercase letters, numbers, underscores, or hyphens.';
  }

  if (!payload.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_REGEX.test(payload.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!payload.country.trim()) {
    errors.country = 'Please select your country.';
  }

  const strength = evaluatePasswordStrength(payload.password);
  if (!payload.password) {
    errors.password = 'Please create a password.';
  } else if (strength.errorMessage) {
    errors.password = strength.errorMessage;
  }

  if (payload.confirmPassword !== payload.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!payload.acceptedTerms || !payload.acceptedPrivacy) {
    errors.terms =
      'Please accept both the Terms & Conditions and Privacy Policy.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
