// Short: an access token can't be taken back, so a stolen one must stop working soon by itself.
export const ACCESS_TOKEN_DURATION_MS = 15 * 60 * 1000;
// Counted again from every refresh, so someone who keeps coming back stays signed in.
export const REFRESH_TOKEN_DURATION_MS = 7 * 24 * 60 * 60 * 1000;
// A page can load several things at once, and each may refresh with the same token.
export const REFRESH_GRACE_MS = 30 * 1000;

export const PASSWORD_MIN_LENGTH = 8;
// Caps the work of hashing: without it, a huge "password" keeps the server busy.
export const PASSWORD_MAX_LENGTH = 128;
export const PASSWORD_MESSAGE = `must be ${PASSWORD_MIN_LENGTH} to ${PASSWORD_MAX_LENGTH} characters`;
export const NAME_MAX_LENGTH = 80;
export const EMAIL_MAX_LENGTH = 254;

// The same for an unknown email and a wrong password, so signing in doesn't reveal who has an account.
export const INVALID_CREDENTIALS_MESSAGE = "Wrong email or password";
export const WRONG_CURRENT_PASSWORD_MESSAGE = "Your current password is wrong";
export const SHARED_LOGIN_MESSAGE =
  "This login is shared by the store. Ask the shop's admin to change its password.";
export const ACCOUNT_DISABLED_MESSAGE = "This account is turned off. Ask the shop's admin.";
export const SIGNED_OUT_MESSAGE = "Your session has ended. Please sign in again.";
export const EMAIL_TAKEN_MESSAGE = "An account with this email already exists";
