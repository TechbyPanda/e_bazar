import { ROUTES } from "@/constants/routes";
import { AUTH_LABELS } from "@/features/auth/auth.constants";

// Same limits as the API (stores.constants.ts and auth.constants.ts there).
const STAFF_NAME_MAX_LENGTH = 60;
const CUSTOMER_NAME_MAX_LENGTH = 80;

export const STAFF_LABELS = {
  addStore: "Add store",
  addAnalyst: "Add analytics account",
  analysts: "Analytics accounts",
  analystsHint: "They can see sales reports, and nothing else of the admin area.",
  noStores: "No stores yet. Add one so its staff can sign in and sell.",
  noAnalysts: "No analytics accounts yet.",
  addCustomer: "Add customer",
  store: "Store",
  name: "Name",
  email: "Signs in with",
  state: "Status",
  on: "On",
  off: "Turned off",
  turnOff: "Turn off",
  turnOn: "Turn on",
  // Start with the visible words, so voice control finds the buttons too.
  turnOffNamed: (name: string) => `Turn off ${name}`,
  turnOnNamed: (name: string) => `Turn on ${name}`,
  confirmOff: (name: string) =>
    `Turn off ${name}? Its staff are signed out and can't sell until you turn it on again.`,
  saving: "Creating…",
  cancel: "Cancel",
  passwordHint: `${AUTH_LABELS.passwordHint}.`,
  suggestPassword: "Suggest a password",
  resetPassword: "Reset password",
  resetPasswordNamed: (name: string) => `Reset password for ${name}`,
  resetHint:
    "The old password stops working, and they are signed out of their devices within 15 minutes.",
  newPassword: "New password",
  savePassword: "Save new password",
  savingPassword: "Saving…",
  created: "Account created. It can sign in now.",
  passwordChanged: "Password changed.",
  showOnce: "Copy these now and send them to the person: the password can't be shown again.",
  copyDetails: "Copy sign-in details",
  done: "Done",
} as const;

export const ACCOUNT_FORMS = {
  store: {
    title: STAFF_LABELS.addStore,
    name: "Store name",
    nameMaxLength: STAFF_NAME_MAX_LENGTH,
    emailHint: "One login for the store.",
    listHref: ROUTES.adminStores,
  },
  analyst: {
    title: STAFF_LABELS.addAnalyst,
    name: AUTH_LABELS.name,
    nameMaxLength: STAFF_NAME_MAX_LENGTH,
    emailHint: undefined,
    listHref: ROUTES.adminStores,
  },
  customer: {
    title: STAFF_LABELS.addCustomer,
    name: AUTH_LABELS.name,
    nameMaxLength: CUSTOMER_NAME_MAX_LENGTH,
    emailHint: undefined,
    listHref: ROUTES.adminCustomers,
  },
} as const;

export type AccountKind = keyof typeof ACCOUNT_FORMS;
