const DEFAULT_NEXT_PATH = "/dashboard"

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  access_denied:
    "Google sign-in was cancelled. You can try again or sign in with your email and password.",
  state_not_found:
    "Your sign-in session expired before Google responded. Please try again.",
  state_mismatch:
    "Your sign-in session expired before Google responded. Please try again.",
  state_security_mismatch:
    "Your sign-in session expired before Google responded. Please try again.",
  invalid_callback_request:
    "Your sign-in session expired before Google responded. Please try again.",
  invalid_code:
    "Google sign-in could not be completed. Please try again.",
  no_code: "Google sign-in could not be completed. Please try again.",
  unable_to_get_user_info:
    "Google sign-in could not be completed. Please try again.",
  issuer_missing: "Google sign-in could not be completed. Please try again.",
  issuer_mismatch: "Google sign-in could not be completed. Please try again.",
  email_not_found:
    "Google did not share an email address for that account. Try another Google account.",
  email_does_not_match:
    "We could not verify the email address on that Google account. Try another Google account.",
  email_not_verified:
    "We could not verify the email address on that Google account. Try another Google account.",
  account_already_linked_to_different_user:
    "That Google account is already linked to a different CareSync account.",
  unable_to_link_account:
    "We could not link that Google account. Sign in with your email and password instead.",
}

export function getSafeNextPath(fallback = DEFAULT_NEXT_PATH): string {
  if (typeof window === "undefined") return fallback
  const next = new URLSearchParams(window.location.search).get("next")
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    return next
  }
  return fallback
}

export function buildAuthPageUrl(pathname: string, next?: string): string {
  const origin = window.location.origin
  if (next && next !== DEFAULT_NEXT_PATH) {
    return `${origin}${pathname}?next=${encodeURIComponent(next)}`
  }
  return `${origin}${pathname}`
}

function describeOAuthError(code: string): string {
  const normalized = code.trim().toLowerCase().replace(/\s+/g, "_")
  return (
    OAUTH_ERROR_MESSAGES[normalized] ??
    "Google sign-in could not be completed. Please try again."
  )
}

/**
 * Reads a Better Auth OAuth error from the current URL query string, maps it
 * to a safe user-facing message, and removes the error params from the URL so
 * a refresh does not show the message again. Never echoes raw query values.
 */
export function readAuthErrorFromQuery(): string | null {
  if (typeof window === "undefined") return null
  const params = new URLSearchParams(window.location.search)
  const code = params.get("error")
  if (!code) return null

  const message = describeOAuthError(code)
  params.delete("error")
  params.delete("error_description")
  const query = params.toString()
  const cleanUrl = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`
  window.history.replaceState(null, "", cleanUrl)
  return message
}
