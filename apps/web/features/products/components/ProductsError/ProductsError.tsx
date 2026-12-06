"use client";

import { catchError, type ErrorInfo } from "next/error";
import styles from "./ProductsError.module.css";

// Never shows error.message: in production a Server Component error carries only a digest anyway.
function ProductsErrorFallback(_props: object, { retry }: ErrorInfo) {
  return (
    <div role="alert" className={styles.error}>
      <p>We couldn&apos;t load products.</p>
      <button type="button" className={styles.retry} onClick={() => retry()}>
        Try again
      </button>
    </div>
  );
}

// Error boundary for the products section only, so the banner stays visible.
export const ProductsError = catchError(ProductsErrorFallback);
