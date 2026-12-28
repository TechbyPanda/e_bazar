"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ROUTES } from "@/constants/routes";
import { changeCartItemAction } from "@/features/cart/cart.actions";
import { CART_LABELS, MAX_QUANTITY_PER_ITEM } from "@/features/cart/cart.constants";
import type { CartActionState, CartItem } from "@/features/cart/cart.types";
import { ProductImage } from "@/features/products/components/ProductImage/ProductImage";
import { formatPrice } from "@/features/products/utils/formatPrice";
import styles from "./CartItemRow.module.css";

const INITIAL_STATE: CartActionState = { error: null, added: false };
const IMAGE_SIZE = 80;

type CartItemRowProps = {
  item: CartItem;
};

export function CartItemRow({ item }: CartItemRowProps) {
  const [state, formAction, isPending] = useActionState(changeCartItemAction, INITIAL_STATE);
  const { product, quantity } = item;
  const maxQuantity = Math.min(MAX_QUANTITY_PER_ITEM, product.stock);

  return (
    <li className={styles.row}>
      <ProductImage
        src={product.imageUrl}
        alt=""
        width={IMAGE_SIZE}
        height={IMAGE_SIZE}
        className={styles.image}
      />
      <div className={styles.info}>
        <Link href={ROUTES.productDetail(product.id)} className={styles.name}>
          {product.name}
        </Link>
        <p className={styles.price}>{formatPrice(product.pricePaise)}</p>
        {/* The clicked button's name/value tells the action what to do. */}
        <form action={formAction} className={styles.controls}>
          <input type="hidden" name="productId" value={product.id} />
          <button
            type="submit"
            name="quantity"
            value={quantity - 1}
            disabled={isPending || quantity <= 1}
            aria-label={CART_LABELS.decrease}
            className={styles.step}
          >
            −
          </button>
          <span className={styles.quantity} aria-live="polite">
            {quantity}
          </span>
          <button
            type="submit"
            name="quantity"
            value={quantity + 1}
            disabled={isPending || quantity >= maxQuantity}
            aria-label={CART_LABELS.increase}
            className={styles.step}
          >
            +
          </button>
          <button
            type="submit"
            name="intent"
            value="remove"
            disabled={isPending}
            className={styles.remove}
          >
            {CART_LABELS.remove}
          </button>
        </form>
        {state.error && (
          <p role="alert" className={styles.error}>
            {state.error}
          </p>
        )}
      </div>
      <p className={styles.lineTotal}>{formatPrice(item.lineTotalPaise)}</p>
    </li>
  );
}
