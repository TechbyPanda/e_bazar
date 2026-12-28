"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { FormError } from "@/components/ui/FormError/FormError";
import { SubmitButton } from "@/components/ui/SubmitButton/SubmitButton";
import { TextAreaField } from "@/components/ui/TextAreaField/TextAreaField";
import { TextField } from "@/components/ui/TextField/TextField";
import { ROUTES } from "@/constants/routes";
import { saveProductAction } from "@/features/admin/admin.actions";
import { PRODUCT_FORM_LABELS as LABELS } from "@/features/admin/admin.constants";
import type {
  AdminProduct,
  ProductFormState,
  ProductFormValues,
} from "@/features/admin/admin.types";
import { ImagePreview } from "@/features/admin/components/ImagePreview/ImagePreview";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { toPriceText } from "@/features/admin/utils/parseProductForm";
import styles from "./ProductForm.module.css";

const INITIAL_STATE: ProductFormState = { error: null, fieldErrors: {}, values: null };
const EMPTY_VALUES: ProductFormValues = {
  name: "",
  description: "",
  price: "",
  imageUrl: "",
  stock: "",
};

function toValues(product: AdminProduct): ProductFormValues {
  return {
    name: product.name,
    description: product.description,
    price: toPriceText(product.pricePaise),
    imageUrl: product.imageUrl,
    stock: String(product.stock),
  };
}

// Without a product it adds a new one. noValidate: our own message appears next to each field instead of the
// browser's, one at a time.
export function ProductForm({ product }: { product?: AdminProduct }) {
  const [state, formAction, isPending] = useActionState(saveProductAction, INITIAL_STATE);
  const values = state.values ?? (product ? toValues(product) : EMPTY_VALUES);
  const [imageUrl, setImageUrl] = useState(values.imageUrl);
  const formRef = useRef<HTMLFormElement>(null);

  // After a failed save, go to the first field that needs fixing.
  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} noValidate className={styles.form}>
      {product && <input type="hidden" name="id" value={product.id} />}
      <TextField
        label={LABELS.name}
        name="name"
        defaultValue={values.name}
        error={state.fieldErrors.name}
      />
      <TextAreaField
        label={LABELS.description}
        name="description"
        rows={4}
        defaultValue={values.description}
        error={state.fieldErrors.description}
      />
      <TextField
        label={LABELS.price}
        name="price"
        inputMode="decimal"
        defaultValue={values.price}
        error={state.fieldErrors.price}
      />
      <TextField
        label={LABELS.imageUrl}
        hint={LABELS.imageUrlHint}
        name="imageUrl"
        inputMode="url"
        defaultValue={values.imageUrl}
        onChange={(event) => setImageUrl(event.target.value.trim())}
        error={state.fieldErrors.imageUrl}
      />
      <ImagePreview key={imageUrl} url={imageUrl} />
      {!product && (
        <TextField
          label={LABELS.stock}
          name="stock"
          inputMode="numeric"
          defaultValue={values.stock}
          error={state.fieldErrors.stock}
        />
      )}
      <FormError message={state.error} />
      <div className={adminStyles.actions}>
        <SubmitButton label={LABELS.save} pendingLabel={LABELS.saving} isPending={isPending} />
        <Link href={ROUTES.adminProducts} className={adminStyles.secondary}>
          {LABELS.cancel}
        </Link>
      </div>
    </form>
  );
}
