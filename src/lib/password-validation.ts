export const SIGNUP_PASSWORD_MIN_LENGTH = 6

/**
 * Mirrors the server signup password policy:
 * - at least 6 characters
 * - at least one uppercase letter (A-Z)
 * - at least one lowercase letter (a-z)
 *
 * Returns the first user-facing error message, or null when valid.
 */
export function getSignupPasswordError(password: string): string | null {
  if (password.length < SIGNUP_PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${SIGNUP_PASSWORD_MIN_LENGTH} characters long.`
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must include at least one uppercase letter (A-Z)."
  }
  if (!/[a-z]/.test(password)) {
    return "Password must include at least one lowercase letter (a-z)."
  }
  return null
}
