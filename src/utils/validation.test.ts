import { describe, expect, it } from 'vitest';
import { isValidEmail, validateFullName, validateRegistrationPassword } from './validation';

describe('Module 1 registration validation', () => {
  it('requires a full name with at least three characters', () => {
    expect(validateFullName('')).toBe('Full name is required');
    expect(validateFullName('Al')).toBe('Full name must be at least 3 characters');
    expect(validateFullName('Alice')).toBeUndefined();
  });

  it('requires a strong password', () => {
    expect(validateRegistrationPassword('short')).toBeTruthy();
    expect(validateRegistrationPassword('longpassword')).toBeTruthy();
    expect(validateRegistrationPassword('Longpass1!')).toBeUndefined();
  });

  it('validates email format', () => {
    expect(isValidEmail('user@example.com')).toBe(true);
    expect(isValidEmail('invalid-email')).toBe(false);
  });
});
