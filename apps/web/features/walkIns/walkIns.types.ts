export type WalkIn = {
  id: string;
  name: string;
  phone: string;
  itemCount: number;
  /** When they came in. ISO 8601, UTC. */
  openedAt: string;
};

// What the new walk-in form hands back when it fails, with what was typed.
export type WalkInFormState = { error: string | null; name: string; phone: string };

export type WalkInActionState = { error: string | null };
