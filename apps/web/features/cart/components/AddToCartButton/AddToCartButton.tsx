"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ROUTES } from "@/constants/routes";
import { addToCartAction } from "@/features/cart/cart.actions";
import { CART_LABELS } from "@/features/cart/cart.constants";
import type { CartActionState } from "@/features/cart/cart.types";
import styles from "./AddToCartButton.module.css";

const INITIAL_STATE: CartActionState = { error: null, added: false };

function getButtonLabel(isOutOfStock: boolean, isPending: boolean) {
  if (isOutOfStock) return CART_LABELS.outOfStock;
  return isPending ? CART_LABELS.adding : CART_LABELS.addToCart;
}

type AddToCartButtonProps = {
  productId: string;
  isOutOfStock: boolean;
};

export function AddToCartButton({ productId, isOutOfStock }: AddToCartButtonProps) {
  const [state, formAction, isPending] = useActionState(addToCartAction, INITIAL_STATE);

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="productId" value={productId} />
      <button type="submit" className={styles.button} disabled={isOutOfStock || isPending}>
        {getButtonLabel(isOutOfStock, isPending)}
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
