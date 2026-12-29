import { ADMIN_LABELS } from "@/features/admin/admin.constants";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { ResetPasswordButton } from "@/features/staff/components/ResetPasswordButton/ResetPasswordButton";
import { StoreActiveButton } from "@/features/staff/components/StoreActiveButton/StoreActiveButton";
import { STAFF_LABELS as LABELS } from "@/features/staff/staff.constants";
import { getStores } from "@/features/staff/staff.service";

export async function StoreTable() {
  const stores = await getStores();
  if (stores.length === 0) return <p className={adminStyles.muted}>{LABELS.noStores}</p>;

  return (
    <table className={adminStyles.table}>
      <thead>
        <tr>
          <th scope="col">{LABELS.store}</th>
          <th scope="col">{LABELS.email}</th>
          <th scope="col">{LABELS.state}</th>
          <th scope="col">{ADMIN_LABELS.actions}</th>
        </tr>
      </thead>
      <tbody>
        {stores.map((store) => (
          <tr key={store.id}>
            <td data-label={LABELS.store}>{store.name}</td>
            <td data-label={LABELS.email}>{store.email}</td>
            <td data-label={LABELS.state}>{store.isActive ? LABELS.on : LABELS.off}</td>
            <td>
              <div className={adminStyles.actions}>
                {store.loginId && (
                  <ResetPasswordButton
                    account={{ id: store.loginId, name: store.name, email: store.email }}
                  />
                )}
                <StoreActiveButton store={store} />
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
