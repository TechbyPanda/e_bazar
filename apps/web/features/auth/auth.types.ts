export type CurrentUser = {
  name: string;
  email: string;
  role: "CUSTOMER" | "ADMIN";
};

export type SignInDetails = { email: string; password: string };
export type SignUpDetails = SignInDetails & { name: string };

// What a sign-in or sign-up action hands back when it fails (on success it redirects). The typed values
// come back so the form can keep them; the password never does.
export type AuthFormState = { error: string | null; name: string; email: string };
