// The delivery details an order needs.
export type DeliveryDetails = {
  name: string;
  phone: string;
  address: string;
};

// What the account knows so far: a new one has no phone or address yet.
export type SavedDeliveryDetails = {
  name: string;
  phone: string | null;
  address: string | null;
};

// What the place-order action hands back to the form when it fails (on success it redirects).
// `details`: what was typed, so the form keeps it.
export type PlaceOrderState = { error: string | null; details: DeliveryDetails | null };
