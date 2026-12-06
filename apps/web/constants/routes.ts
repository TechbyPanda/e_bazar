export const ROUTES = {
  home: "/",
  signIn: "/sign-in",
  cart: "/cart",
  productDetail: (id: string) => `/products/${encodeURIComponent(id)}`,
} as const;
