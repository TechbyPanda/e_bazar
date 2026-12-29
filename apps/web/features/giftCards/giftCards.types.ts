export type GiftCard = {
  id: string;
  /** The end of the code; the rest can't be shown again. */
  last4: string;
  amountPaise: number;
  /** What is left on it. */
  balancePaise: number;
  /** null: works for anyone who has the code. */
  customerEmail: string | null;
  /** ISO 8601, UTC. */
  expiresAt: string | null;
  isActive: boolean;
};

export type GiftCardInput = Pick<GiftCard, "amountPaise" | "customerEmail" | "expiresAt">;

export type GiftCardFormValues = { amount: string; customerEmail: string; endsOn: string };

export type CreatedGiftCard = { code: string; amountPaise: number; customerEmail: string | null };

export type GiftCardFormState = {
  error: string | null;
  amountError: string | null;
  values: GiftCardFormValues;
  /** The new card, with the only sight of its code. */
  created: CreatedGiftCard | null;
};
