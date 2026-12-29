import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { CART_LABELS } from "@/features/cart/cart.constants";
import type { Cart } from "@/features/cart/cart.types";
import { CartItemRow } from "@/features/cart/components/CartItemRow/CartItemRow";
import { DiscountBox } from "@/features/discounts/components/DiscountBox/DiscountBox";
import { TotalLines } from "@/features/discounts/components/TotalLines/TotalLines";
import styles from "./CartView.module.css";

type CartViewProps = {
  cart: Cart;
  title: string;
};

export function CartView({ cart, title }: CartViewProps) {
  return (
    <section className={styles.cart}>
      <h1 className={styles.title}>{title}</h1>
      {cart.items.length === 0 ? (
        <div className={styles.empty}>
          <p>{CART_LABELS.empty}</p>
          <Link href={ROUTES.home} className={styles.action}>
            {CART_LABELS.browse}
          </Link>
        </div>
      ) : (
        <>
          <ul className={styles.items}>
            {cart.items.map((item) => (
              <CartItemRow key={item.product.id} item={item} />
            ))}
          </ul>
          <div className={styles.summary}>
            <DiscountBox />
            <TotalLines totals={cart} canRemove />
            <Link href={ROUTES.checkout} className={styles.action}>
              {CART_LABELS.checkout}
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
