const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

export const isValidEmail = (email) => EMAIL_REGEX.test(normalizeEmail(email));

export const validatePasswordStrength = (password) => {
  const value = String(password || '');
  if (value.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Z]/.test(value)) {
    return 'Password must include at least one uppercase letter.';
  }
  if (!/[a-z]/.test(value)) {
    return 'Password must include at least one lowercase letter.';
  }
  if (!/[0-9]/.test(value)) {
    return 'Password must include at least one number.';
  }
  return null;
};

export const validateName = (name) => {
  const value = String(name || '').trim();
  if (value.length < 2 || value.length > 60) {
    return 'Name must be between 2 and 60 characters.';
  }
  return null;
};
