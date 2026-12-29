import { APP_NAME } from "@/constants/app";

// Same limits as the API (auth.constants.ts there), so the browser stops bad input before sending it.
export const NAME_MAX_LENGTH = 80;
export const EMAIL_MAX_LENGTH = 254;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

export const AUTH_LABELS = {
  signIn: "Sign in",
  signingIn: "Signing in…",
  signUp: "Create account",
  signingUp: "Creating account…",
  signOut: "Sign out",
  accountMenu: (name: string) => `Account menu for ${name}`,
  profile: "Profile",
  adminDashboard: "Admin dashboard",
  adminDashboardHint: "Products, stock, orders and customers",
  salesReports: "Sales reports",
  salesReportsHint: "Sales per day, per store and per product",
  ordersHint: "See what you bought and where it is",
  storeOrdersHint: "What this store has sold",
  name: "Full name",
  email: "Email",
  password: "Password",
  passwordHint: `At least ${PASSWORD_MIN_LENGTH} characters`,
  changePassword: "Change password",
  changingPassword: "Changing…",
  changePasswordHint: "Signs you out of your other devices",
  passwordChanged: "Password changed. Your other devices are signed out within 15 minutes.",
  currentPassword: "Current password",
  newPassword: "New password",
  showPasswords: "Show passwords",
  cancel: "Cancel",
  noAccount: `New to ${APP_NAME}?`,
  haveAccount: "Already have an account?",
} as const;
