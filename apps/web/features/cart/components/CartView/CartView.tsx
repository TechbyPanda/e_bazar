import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { CART_LABELS } from "@/features/cart/cart.constants";
import type { Cart } from "@/features/cart/cart.types";
import { CartItemRow } from "@/features/cart/components/CartItemRow/CartItemRow";
import { formatPrice } from "@/features/products/utils/formatPrice";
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
            <p className={styles.total}>
              {CART_LABELS.total}: {formatPrice(cart.totalPaise)}
            </p>
            <Link href={ROUTES.checkout} className={styles.action}>
              {CART_LABELS.checkout}
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
