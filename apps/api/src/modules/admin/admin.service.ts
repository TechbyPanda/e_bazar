import { toPage, type Page } from "#constants/pagination";
import * as orderReportsRepository from "#modules/orders/orders.reports.repository";
import type { AdminProduct } from "#modules/products/products.repository";
import * as productsRepository from "#modules/products/products.repository";
import type { Customer } from "#modules/users/users.repository";
import * as usersRepository from "#modules/users/users.repository";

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
    orderReportsRepository.countSoldOrders(),
    orderReportsRepository.sumSalesPaise(),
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
  const orderCounts = await orderReportsRepository.countOrdersByUser(customers.map(({ id }) => id));
  const items = customers.map((customer) => ({
    ...customer,
    orderCount: orderCounts.get(customer.id) ?? 0,
  }));
  return toPage(items, total, { page, limit });
}
