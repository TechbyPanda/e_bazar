export const ROUTES = {
  home: "/",
  signIn: "/sign-in",
  signUp: "/sign-up",
  cart: "/cart",
  checkout: "/checkout",
  order: (id: string) => `/orders/${encodeURIComponent(id)}`,
  products: "/products",
  admin: "/admin",
  adminProducts: "/admin/products",
  adminNewProduct: "/admin/products/new",
  adminProduct: (id: string) => `/admin/products/${encodeURIComponent(id)}`,
  productDetail: (id: string) => `/products/${encodeURIComponent(id)}`,
} as const;
