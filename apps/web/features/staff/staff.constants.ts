import { AUTH_LABELS } from "@/features/auth/auth.constants";

// Same limit as the API (stores.constants.ts there).
export const NAME_MAX_LENGTH = 60;

export const STAFF_LABELS = {
  addStore: "Add store",
  addAnalyst: "Add analytics account",
  analysts: "Analytics accounts",
  analystsHint: "They can see sales reports, and nothing else of the admin area.",
  noStores: "No stores yet. Add one so its staff can sign in and sell.",
  noAnalysts: "No analytics accounts yet.",
  created: "Account created. It can sign in now.",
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
  passwordHint: `${AUTH_LABELS.passwordHint}. Share it with them: you can't look it up later.`,
} as const;

export const STAFF_FORMS = {
  store: {
    title: STAFF_LABELS.addStore,
    name: "Store name",
    emailHint: "One login for the store.",
  },
  analyst: { title: STAFF_LABELS.addAnalyst, name: "Full name", emailHint: undefined },
} as const;

export type StaffKind = keyof typeof STAFF_FORMS;
