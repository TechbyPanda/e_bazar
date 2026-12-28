"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ROUTES } from "@/constants/routes";
import { addToCartAction } from "@/features/cart/cart.actions";
import { CART_LABELS } from "@/features/cart/cart.constants";
import type { CartActionState } from "@/features/cart/cart.types";
import { WALK_IN_LABELS } from "@/features/walkIns/walkIns.constants";
import styles from "./AddToCartButton.module.css";

const INITIAL_STATE: CartActionState = { error: null, added: false };

function getButtonLabel({ isOutOfStock, customerName }: AddToCartButtonProps, isPending: boolean) {
  if (isOutOfStock) return CART_LABELS.outOfStock;
  if (isPending) return CART_LABELS.adding;
  return customerName ? WALK_IN_LABELS.addToCart(customerName) : CART_LABELS.addToCart;
}

type AddToCartButtonProps = {
  productId: string;
  isOutOfStock: boolean;
  /** For store staff: whose cart this fills. */
  customerName?: string | undefined;
};

export function AddToCartButton(props: AddToCartButtonProps) {
  const { productId, isOutOfStock } = props;
  const [state, formAction, isPending] = useActionState(addToCartAction, INITIAL_STATE);

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="productId" value={productId} />
      <button type="submit" className={styles.button} disabled={isOutOfStock || isPending}>
        {getButtonLabel(props, isPending)}
      </button>
      {state.added && (
        <p role="status" className={styles.added}>
          {CART_LABELS.added}{" "}
          <Link href={ROUTES.cart} className={styles.link}>
            {CART_LABELS.viewCart}
          </Link>
        </p>
      )}
      {state.error && (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      )}
    </form>
  );
}
