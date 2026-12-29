import type {
  AdminCustomer,
  AdminOrder,
  AdminProduct,
  AdminSummary,
  ProductDetailsInput,
} from "@/features/admin/admin.types";
import type { Page } from "@/types/shared.types";
import type { OrderStatus } from "@/features/orders/orders.types";
import { postGraphql } from "@/lib/graphql";

// The API refuses all of these unless the signed-in user is an admin.

const PRODUCT_FIELDS = "id name description pricePaise imageUrl stock isHidden";

const SUMMARY_QUERY =
  "query AdminSummary { adminSummary { orderCount salesPaise productCount customerCount lowStock { id name stock } } }";
const CUSTOMERS_QUERY =
  "query AdminCustomers($page: Int!) { adminCustomers(page: $page) { page total totalPages items { id name email createdAt orderCount } } }";
const PRODUCTS_QUERY = `query AdminProducts($page: Int!, $search: String) { adminProducts(page: $page, search: $search) { page total totalPages items { ${PRODUCT_FIELDS} } } }`;
const ORDERS_QUERY =
  "query AdminOrders($page: Int!, $status: OrderStatus, $channel: OrderChannel, $storeId: ID) { adminOrders(page: $page, status: $status, channel: $channel, storeId: $storeId) { page total totalPages items { id createdAt status totalPaise payablePaise paymentMethod paymentStatus name phone address store { name } items { productId name quantity } } } }";
const ORDER_COUNT_QUERY =
  "query CountAdminOrders($status: OrderStatus, $channel: OrderChannel, $storeId: ID) { adminOrders(limit: 1, status: $status, channel: $channel, storeId: $storeId) { total } }";
const ADVANCE_ORDER_MUTATION =
  "mutation AdvanceOrder($id: ID!, $to: OrderStatus!) { advanceOrder(id: $id, to: $to) { id } }";
const PRODUCT_QUERY = `query AdminProduct($id: ID!) { adminProduct(id: $id) { ${PRODUCT_FIELDS} } }`;
const CREATE_PRODUCT_MUTATION =
  "mutation CreateProduct($input: ProductInput!) { createProduct(input: $input) { id } }";
const UPDATE_PRODUCT_MUTATION =
  "mutation UpdateProduct($id: ID!, $input: ProductDetailsInput!) { updateProduct(id: $id, input: $input) { id } }";
const ADJUST_STOCK_MUTATION =
  "mutation AdjustStock($id: ID!, $change: Int!) { adjustStock(id: $id, change: $change) { stock } }";
const SET_HIDDEN_MUTATION =
  "mutation SetProductHidden($id: ID!, $isHidden: Boolean!) { setProductHidden(id: $id, isHidden: $isHidden) { id } }";

export async function getAdminSummary(): Promise<AdminSummary> {
  const data = await postGraphql<{ adminSummary: AdminSummary }>("admin summary", SUMMARY_QUERY);
  return data.adminSummary;
}

export async function getAdminCustomers(page: number): Promise<Page<AdminCustomer>> {
  const data = await postGraphql<{ adminCustomers: Page<AdminCustomer> }>(
    "admin customers",
    CUSTOMERS_QUERY,
    { page },
  );
  return data.adminCustomers;
}

export async function getAdminOrders(variables: {
  page: number;
  status?: OrderStatus | undefined;
  channel?: string;
  storeId?: string;
}): Promise<Page<AdminOrder>> {
  const data = await postGraphql<{ adminOrders: Page<AdminOrder> }>(
    "admin orders",
    ORDERS_QUERY,
    variables,
  );
  return data.adminOrders;
}

export async function countAdminOrders(variables: {
  status?: OrderStatus | undefined;
  channel?: string;
  storeId?: string;
}): Promise<number> {
  const data = await postGraphql<{ adminOrders: { total: number } }>(
    "count admin orders",
    ORDER_COUNT_QUERY,
    variables,
  );
  return data.adminOrders.total;
}

export async function advanceOrder(id: string, to: OrderStatus) {
  await postGraphql("advance order", ADVANCE_ORDER_MUTATION, { id, to });
}

export async function getAdminProducts(variables: {
  page: number;
  search?: string;
}): Promise<Page<AdminProduct>> {
  const data = await postGraphql<{ adminProducts: Page<AdminProduct> }>(
    "admin products",
    PRODUCTS_QUERY,
    variables,
  );
  return data.adminProducts;
}

export async function getAdminProduct(id: string): Promise<AdminProduct | null> {
  const data = await postGraphql<{ adminProduct: AdminProduct | null }>(
    "admin product",
    PRODUCT_QUERY,
    { id },
  );
  return data.adminProduct;
}

export async function createProduct(input: ProductDetailsInput & { stock: number }) {
  await postGraphql("create product", CREATE_PRODUCT_MUTATION, { input });
}

export async function updateProduct(id: string, input: ProductDetailsInput) {
  await postGraphql("update product", UPDATE_PRODUCT_MUTATION, { id, input });
}

// Returns the new stock.
export async function adjustStock(id: string, change: number): Promise<number> {
  const data = await postGraphql<{ adjustStock: { stock: number } }>(
    "adjust stock",
    ADJUST_STOCK_MUTATION,
    { id, change },
  );
  return data.adjustStock.stock;
}

export async function setProductHidden(id: string, isHidden: boolean) {
  await postGraphql("set product hidden", SET_HIDDEN_MUTATION, { id, isHidden });
}
