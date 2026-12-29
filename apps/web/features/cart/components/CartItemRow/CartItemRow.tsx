"use client";

import Link from "next/link";
import { startTransition, useActionState, useOptimistic, type FormEvent } from "react";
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
  const [state, formAction] = useActionState(changeCartItemAction, INITIAL_STATE);
  const { product } = item;
  const maxQuantity = Math.min(MAX_QUANTITY_PER_ITEM, product.stock);

  // What the buyer just asked for, shown until the API has answered. If it refused, this is item.quantity again.
  const [wantedQuantity, setWantedQuantity] = useOptimistic(item.quantity);
  const isRemoving = wantedQuantity === 0;
  const quantity = isRemoving ? item.quantity : wantedQuantity;

  // Without JavaScript the browser sends the form itself, through `action`.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { submitter } = event.nativeEvent as SubmitEvent;
    const formData = new FormData(event.currentTarget, submitter);
    startTransition(() => {
      setWantedQuantity(formData.get("intent") === "remove" ? 0 : Number(formData.get("quantity")));
      formAction(formData);
    });
  }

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
        <form action={formAction} onSubmit={handleSubmit} className={styles.controls}>
          <input type="hidden" name="productId" value={product.id} />
          <button
            type="submit"
            name="quantity"
            value={quantity - 1}
            disabled={isRemoving || quantity <= 1}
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
            disabled={isRemoving || quantity >= maxQuantity}
            aria-label={CART_LABELS.increase}
            className={styles.step}
          >
            +
          </button>
          <button
            type="submit"
            name="intent"
            value="remove"
            disabled={isRemoving}
            className={styles.remove}
          >
            {isRemoving ? CART_LABELS.removing : CART_LABELS.remove}
          </button>
        </form>
        {state.error && (
          <p role="alert" className={styles.error}>
            {state.error}
          </p>
        )}
      </div>
      <p className={styles.lineTotal}>{formatPrice(product.pricePaise * quantity)}</p>
    </li>
  );
}
