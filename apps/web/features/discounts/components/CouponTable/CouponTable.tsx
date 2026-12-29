import { ADMIN_LABELS } from "@/features/admin/admin.constants";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { ActiveButton } from "@/features/discounts/components/ActiveButton/ActiveButton";
import { setCouponActiveAction } from "@/features/discounts/discounts.actions";
import { COUPON_LABELS as LABELS } from "@/features/discounts/discounts.constants";
import { getCoupons } from "@/features/discounts/discounts.service";
import {
  describeDiscount,
  describePeriod,
  describeStatus,
} from "@/features/discounts/utils/describeCoupon";
import { formatPrice } from "@/features/products/utils/formatPrice";

export async function CouponTable() {
  const coupons = await getCoupons();
  if (coupons.length === 0) return <p className={adminStyles.muted}>{LABELS.empty}</p>;
  const now = new Date();

  return (
    <table className={adminStyles.table}>
      <thead>
        <tr>
          <th scope="col">{LABELS.code}</th>
          <th scope="col">{LABELS.kind}</th>
          <th scope="col">{LABELS.discount}</th>
          <th scope="col">{LABELS.valid}</th>
          <th scope="col">{LABELS.used}</th>
          <th scope="col">{LABELS.status}</th>
          <th scope="col">{ADMIN_LABELS.actions}</th>
        </tr>
      </thead>
      <tbody>
        {coupons.map((coupon) => (
          <tr key={coupon.id}>
            <td data-label={LABELS.code}>{coupon.code}</td>
            <td data-label={LABELS.kind}>{LABELS.kinds[coupon.kind]}</td>
            <td data-label={LABELS.discount}>
              {describeDiscount(coupon)}
              {coupon.minOrderPaise > 0 && (
                <p className={adminStyles.muted}>
                  {LABELS.ordersFrom(formatPrice(coupon.minOrderPaise))}
                </p>
              )}
            </td>
            <td data-label={LABELS.valid}>{describePeriod(coupon)}</td>
            <td data-label={LABELS.used}>
              {coupon.maxUses === null
                ? coupon.usedCount
                : LABELS.usedOf(coupon.usedCount, coupon.maxUses)}
            </td>
            <td data-label={LABELS.status}>{describeStatus(coupon, now)}</td>
            <td>
              <ActiveButton
                id={coupon.id}
                name={coupon.code}
                isActive={coupon.isActive}
                action={setCouponActiveAction}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
