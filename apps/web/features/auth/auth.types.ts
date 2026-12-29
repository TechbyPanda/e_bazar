export type CurrentUser = {
  name: string;
  email: string;
  role: "CUSTOMER" | "ADMIN" | "STORE_STAFF" | "ANALYTICS";
  /** The store a STORE_STAFF login belongs to; null for everyone else. */
  store: { id: string; name: string } | null;
};

export type SignInDetails = { email: string; password: string };
export type SignUpDetails = SignInDetails & { name: string };

export type PasswordChange = { currentPassword: string; newPassword: string };

// What a sign-in or sign-up action hands back when it fails (on success it redirects). The typed values
// come back so the form can keep them; the password never does.
export type AuthFormState = { error: string | null; name: string; email: string };
