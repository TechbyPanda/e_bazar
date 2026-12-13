export const ROUTES = {
  home: "/",
  signIn: "/sign-in",
  cart: "/cart",
  checkout: "/checkout",
  order: (id: string) => `/orders/${encodeURIComponent(id)}`,
  productDetail: (id: string) => `/products/${encodeURIComponent(id)}`,
} as const;
