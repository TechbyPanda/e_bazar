export type AdminStore = {
  id: string;
  name: string;
  email: string;
  /** The account behind the email; null when the store has none. */
  loginId: string | null;
  isActive: boolean;
};

export type StaffAccount = { id: string; name: string; email: string };

export type AccountInput = { name: string; email: string; password: string };

// What the new-account form hands back. The typed values come back; the password never does.
export type AccountFormState = {
  error: string | null;
  isDone: boolean;
  name: string;
  email: string;
};

export type PasswordFormState = { error: string | null; isDone: boolean };
