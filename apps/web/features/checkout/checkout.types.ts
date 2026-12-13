// The signed-in user's saved details, used to prefill the checkout form.
export type Customer = {
  name: string;
  phone: string;
  address: string;
};

// What the place-order action hands back to the form when it fails (on success it redirects).
export type PlaceOrderState = { error: string | null };
