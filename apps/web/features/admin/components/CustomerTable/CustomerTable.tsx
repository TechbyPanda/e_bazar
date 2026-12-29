import { ROUTES } from "@/constants/routes";
import { ADMIN_LABELS, CUSTOMER_LABELS as LABELS } from "@/features/admin/admin.constants";
import { getAdminCustomers } from "@/features/admin/admin.service";
import { PageMissing } from "@/features/admin/components/PageMissing/PageMissing";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { Pager } from "@/features/products/components/Pager/Pager";
import { ResetPasswordButton } from "@/features/staff/components/ResetPasswordButton/ResetPasswordButton";
import { formatDate } from "@/lib/formatDate";

export async function CustomerTable({ page }: { page: number }) {
  const { items, total, totalPages } = await getAdminCustomers(page);

  if (items.length === 0 && total > 0) return <PageMissing firstPageHref={ROUTES.adminCustomers} />;
  if (items.length === 0) return <p className={adminStyles.muted}>{LABELS.empty}</p>;

  return (
    <>
      <table className={adminStyles.table}>
        <thead>
          <tr>
            <th scope="col">{LABELS.name}</th>
            <th scope="col">{LABELS.email}</th>
            <th scope="col">{LABELS.joined}</th>
            <th scope="col">{LABELS.orders}</th>
            <th scope="col">{ADMIN_LABELS.actions}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((customer) => (
            <tr key={customer.id}>
              <td data-label={LABELS.name}>{customer.name}</td>
              <td data-label={LABELS.email}>{customer.email}</td>
              <td data-label={LABELS.joined}>{formatDate(customer.createdAt)}</td>
              <td data-label={LABELS.orders}>{customer.orderCount}</td>
              <td>
                <ResetPasswordButton account={customer} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pager page={page} totalPages={totalPages} basePath={ROUTES.adminCustomers} />
    </>
  );
}
