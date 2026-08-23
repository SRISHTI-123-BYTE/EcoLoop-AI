export function validateRegistrationPassword(password: string): string | undefined {
  if (!password) return 'Password is required';
  if (password.length < 8 || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
    return 'Use at least 8 characters, including a number and special character';
  }
  return undefined;
}

export function validateFullName(fullName: string): string | undefined {
  if (!fullName.trim()) return 'Full name is required';
  if (fullName.trim().length < 3) return 'Full name must be at least 3 characters';
  return undefined;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
