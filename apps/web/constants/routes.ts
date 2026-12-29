// The id of the products section, on the home page and /products: links jump to the grid with it.
export const PRODUCTS_SECTION_ID = "products";

export const ROUTES = {
  home: "/",
  signIn: "/sign-in",
  signUp: "/sign-up",
  profile: "/profile",
  changePassword: "/profile/password",
  cart: "/cart",
  checkout: "/checkout",
  orders: "/orders",
  /** One order beside the list. */
  ordersWith: (id: string, page: number) =>
    `/orders?${page > 1 ? `page=${page}&` : ""}order=${encodeURIComponent(id)}`,
  order: (id: string) => `/orders/${encodeURIComponent(id)}`,
  pay: (id: string) => `/orders/${encodeURIComponent(id)}/pay`,
  invoice: (id: string) => `/orders/${encodeURIComponent(id)}/invoice`,
  products: "/products",
  walkIns: "/walk-ins",
  analytics: "/analytics",
  admin: "/admin",
  adminCoupons: "/admin/coupons",
  adminNewCoupon: "/admin/coupons/new",
  adminCustomers: "/admin/customers",
  adminNewCustomer: "/admin/customers/new",
  adminGiftCards: "/admin/gift-cards",
  adminNewGiftCard: "/admin/gift-cards/new",
  adminOrders: "/admin/orders",
  adminOrdersExport: "/admin/orders/export",
  adminProducts: "/admin/products",
  adminStores: "/admin/stores",
  adminNewStore: "/admin/stores/new",
  adminNewAnalyst: "/admin/stores/new-analyst",
  adminNewProduct: "/admin/products/new",
  adminProduct: (id: string) => `/admin/products/${encodeURIComponent(id)}`,
  productDetail: (id: string) => `/products/${encodeURIComponent(id)}`,
} as const;
