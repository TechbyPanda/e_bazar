import Form from "next/form";
import { TextField } from "@/components/ui/TextField/TextField";
import { ROUTES } from "@/constants/routes";
import { ADMIN_PRODUCT_LABELS } from "@/features/admin/admin.constants";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { SEARCH_MAX_LENGTH, SEARCH_PARAM } from "@/features/products/products.constants";
import styles from "./AdminSearch.module.css";

export function AdminSearch({ search = "" }: { search?: string }) {
  return (
    <Form action={ROUTES.adminProducts} role="search" className={styles.form}>
      <TextField
        // A new search (or going back) refills the box.
        key={search}
        label={ADMIN_PRODUCT_LABELS.search}
        name={SEARCH_PARAM}
        type="search"
        defaultValue={search}
        maxLength={SEARCH_MAX_LENGTH}
      />
      <button type="submit" className={adminStyles.secondary}>
        {ADMIN_PRODUCT_LABELS.submitSearch}
      </button>
    </Form>
  );
}
