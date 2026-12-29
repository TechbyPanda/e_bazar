"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { useToast } from "@/components/ui/Toast/ToastProvider";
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
  const showToast = useToast();

  // Every answer of the action is a new object, so adding the same product twice shows it twice. Not done by wrapping the
  // action: then the form would stop working without JavaScript.
  useEffect(() => {
    if (!state.added) return;
    showToast({
      message: CART_LABELS.added,
      link: { href: ROUTES.cart, label: CART_LABELS.viewCart },
    });
  }, [state, showToast]);

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="productId" value={productId} />
      <button type="submit" className={styles.button} disabled={isOutOfStock || isPending}>
        {getButtonLabel(props, isPending)}
      </button>
      {state.added && (
        <noscript>
          <p className={styles.added}>
            {CART_LABELS.added}{" "}
            <Link href={ROUTES.cart} className={styles.link}>
              {CART_LABELS.viewCart}
            </Link>
          </p>
        </noscript>
      )}
      {state.error && (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      )}
    </form>
  );
}
