import type { Page } from "../../constants/pagination.ts";
import * as ordersRepository from "../orders/orders.repository.ts";
import type { AdminProduct } from "../products/products.repository.ts";
import * as productsRepository from "../products/products.repository.ts";
import type { Customer } from "../users/users.repository.ts";
import * as usersRepository from "../users/users.repository.ts";

// Read-only numbers and lists across modules, for the admin only; the resolvers check that.

const LOW_STOCK_MAX = 5;
const LOW_STOCK_SHOWN = 10;

export type AdminSummary = {
  orderCount: number;
  salesPaise: number;
  productCount: number;
  customerCount: number;
  lowStock: AdminProduct[];
};

export type CustomerWithOrders = Customer & { orderCount: number };

export async function getSummary(): Promise<AdminSummary> {
  const [orderCount, salesPaise, productCount, customerCount, lowStock] = await Promise.all([
    ordersRepository.countOrders(),
    ordersRepository.sumSalesPaise(),
    productsRepository.countProducts(),
    usersRepository.countCustomers(),
    productsRepository.listLowStock(LOW_STOCK_MAX, LOW_STOCK_SHOWN),
  ]);
  return { orderCount, salesPaise, productCount, customerCount, lowStock };
}

export async function listCustomers({
  page,
  limit,
}: {
  page: number;
  limit: number;
}): Promise<Page<CustomerWithOrders>> {
  const [customers, total] = await Promise.all([
    usersRepository.listCustomers({ skip: (page - 1) * limit, limit }),
    usersRepository.countCustomers(),
  ]);
  const orderCounts = await ordersRepository.countOrdersByUser(customers.map(({ id }) => id));
  const items = customers.map((customer) => ({
    ...customer,
    orderCount: orderCounts.get(customer.id) ?? 0,
  }));
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
}
