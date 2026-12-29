// Same limits as the API (products.constants.ts there).
export const NAME_MAX_LENGTH = 120;
export const DESCRIPTION_MAX_LENGTH = 2000;
// The most pieces one save can add or take away, so also the most a new product starts with.
export const MAX_STOCK_CHANGE = 10_000;

export const ADMIN_LABELS = {
  navigation: "Admin",
  overview: "Overview",
  products: "Products",
  orders: "Orders",
  customers: "Customers",
  stores: "Stores",
  actions: "Actions",
  loading: "Loading…",
  error: "We couldn't load this page.",
  retry: "Try again",
  noPage: "This page doesn't exist.",
  firstPage: "Go to the first page",
} as const;

export const OVERVIEW_LABELS = {
  sales: "Sales",
  lowStock: "Running low",
  noneLow: "Every product has more than 5 units left.",
  product: "Product",
  left: "Units left",
} as const;

export const CUSTOMER_LABELS = {
  empty: "No customers yet.",
  name: "Name",
  email: "Email",
  joined: "Joined",
  orders: "Orders",
} as const;

export const ADMIN_PRODUCT_LABELS = {
  search: "Search products",
  submitSearch: "Search",
  add: "Add product",
  editTitle: "Edit product",
  saved: "Product saved.",
  empty: "No products yet. Add the first one.",
  noMatch: (search: string) => `No products match “${search}”.`,
  picture: "Picture",
  name: "Name",
  price: "Price",
  stock: "Stock",
  actions: "Actions",
  hidden: "Hidden",
  edit: "Edit",
  editNamed: (name: string) => `Edit ${name}`,
  hide: "Hide",
  show: "Show",
  hideNamed: (name: string) => `Hide ${name} from the shop`,
  showNamed: (name: string) => `Show ${name} in the shop`,
  change: "Units",
  changeNamed: (name: string) => `Units to add to ${name}`,
  addStock: "Add stock",
  addStockHint: "To take units out, enter a minus number, for example -3.",
  stockNow: (stock: number) => `Stock is now ${stock}.`,
} as const;

export const ADMIN_ORDER_LABELS = {
  filter: "Show orders by status",
  sourceFilter: "Show orders by where they were placed",
  everywhere: "Everywhere",
  online: "Online",
  all: "All",
  empty: "No orders yet.",
  noMatch: "No orders match these filters.",
  date: "Date",
  source: "Placed in",
  customer: "Customer",
  items: "Items",
  total: "Total",
  invoice: "Invoice",
  afterGiftCard: (price: string) => `${price} after gift card`,
  status: "Status",
  nextStep: "Next step",
  advance: { shipped: "Mark as shipped", delivered: "Mark as delivered" },
  // Starts with the visible words, so voice control finds the button too.
  advanceNamed: {
    shipped: (name: string) => `Mark as shipped: order for ${name}`,
    delivered: (name: string) => `Mark as delivered: order for ${name}`,
  },
  done: "Done",
} as const;

export const EXPORT_LABELS = {
  start: (total: number) =>
    `Export ${total.toLocaleString("en-IN")} ${total === 1 ? "order" : "orders"} (CSV)`,
  nothing: "No orders to export",
  running: "Exporting…",
  progress: (done: number, total: number) =>
    `${done.toLocaleString("en-IN")} of ${total.toLocaleString("en-IN")}`,
  progressName: "Orders exported",
  cancel: "Cancel",
  cancelled: "Export cancelled. Nothing was saved.",
  done: (count: number) =>
    `Downloaded ${count.toLocaleString("en-IN")} ${count === 1 ? "order" : "orders"}.`,
  failed: "The export didn't finish, so nothing was saved. If it happens again, reload the page.",
  retry: "Try again",
} as const;

export const PRODUCT_FORM_LABELS = {
  name: "Name",
  description: "Description",
  price: "Price in ₹",
  imageUrl: "Picture link",
  imageUrlHint:
    "For a new picture, paste a link that starts with https://. Use one you are allowed to show.",
  stock: "Units in stock",
  save: "Save product",
  saving: "Saving…",
  cancel: "Cancel",
  previewAlt: "The picture shoppers will see",
  previewFailed: "This picture can't be loaded. Check the link.",
} as const;

export const PRODUCT_FORM_ERRORS = {
  nameRequired: "Enter a name.",
  nameTooLong: `Use at most ${NAME_MAX_LENGTH} characters.`,
  descriptionTooLong: `Use at most ${DESCRIPTION_MAX_LENGTH} characters.`,
  price: "Enter a price from ₹0.01 to ₹1,00,000, for example 499 or 499.50.",
  imageUrl: "Enter a link that starts with https://.",
  stock: "Enter a whole number from 0 to 10,000.",
  stockChange: "Enter a whole number, such as 10 or -3.",
} as const;
