import { ADMIN_LABELS } from "@/features/admin/admin.constants";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { ResetPasswordButton } from "@/features/staff/components/ResetPasswordButton/ResetPasswordButton";
import { STAFF_LABELS as LABELS } from "@/features/staff/staff.constants";
import { getAnalysts } from "@/features/staff/staff.service";

export async function AnalystTable() {
  const analysts = await getAnalysts();
  if (analysts.length === 0) return <p className={adminStyles.muted}>{LABELS.noAnalysts}</p>;

  return (
    <table className={adminStyles.table}>
      <thead>
        <tr>
          <th scope="col">{LABELS.name}</th>
          <th scope="col">{LABELS.email}</th>
          <th scope="col">{ADMIN_LABELS.actions}</th>
        </tr>
      </thead>
      <tbody>
        {analysts.map((analyst) => (
          <tr key={analyst.id}>
            <td data-label={LABELS.name}>{analyst.name}</td>
            <td data-label={LABELS.email}>{analyst.email}</td>
            <td>
              <ResetPasswordButton account={analyst} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
