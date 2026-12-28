export type AdminStore = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
};

export type StaffAccount = { id: string; name: string; email: string };

export type AccountInput = { name: string; email: string; password: string };

// What the new-account form hands back when it fails. The typed values come back; the password never does.
export type StaffFormState = { error: string | null; name: string; email: string };
