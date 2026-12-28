// open: being served. ordered: they bought something. closed: they left without buying.
export const WALK_IN_STATUSES = ["open", "ordered", "closed"] as const;

export const WALK_IN_REQUIRED_MESSAGE = "Add or choose a walk-in customer first";
export const WALK_IN_NOT_FOUND_MESSAGE = "This walk-in is no longer open";
export const STORE_STAFF_REQUIRED_MESSAGE = "Only store staff can do this";
export const USE_STORE_ORDER_MESSAGE = "Store staff place orders for a walk-in customer";
