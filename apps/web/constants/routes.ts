export const ROUTES = {
  home: "/",
  signIn: "/sign-in",
  signUp: "/sign-up",
  cart: "/cart",
  checkout: "/checkout",
  order: (id: string) => `/orders/${encodeURIComponent(id)}`,
  products: "/products",
  productDetail: (id: string) => `/products/${encodeURIComponent(id)}`,
} as const;
