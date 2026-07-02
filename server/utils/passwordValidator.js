/**
 * Returns { valid: boolean, message?: string }
 * Enforces: min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char.
 */
export const validatePasswordStrength = (password) => {
  if (!password || password.length < 8) {
    return { valid: false, message: "Password must be at least 8 characters long" };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: "Password must contain at least one uppercase letter" };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: "Password must contain at least one lowercase letter" };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: "Password must contain at least one number" };
  }
  if (!/[!@#$%^&*(),.?":{}|<>_\-+=[\]/\\;'`~]/.test(password)) {
    return { valid: false, message: "Password must contain at least one special character" };
  }
  return { valid: true };
};

/**
 * Simple 0-4 strength score used by the frontend strength meter endpoint
 * (kept on backend too so client-side meter logic can be cross-checked).
 */
export const scorePasswordStrength = (password) => {
  let score = 0;
  if (!password) return 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[!@#$%^&*(),.?":{}|<>_\-+=[\]/\\;'`~]/.test(password)) score++;
  return Math.min(score, 4);
};
