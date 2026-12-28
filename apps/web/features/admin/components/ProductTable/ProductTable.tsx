import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { ADMIN_PRODUCT_LABELS as LABELS } from "@/features/admin/admin.constants";
import { getAdminProducts } from "@/features/admin/admin.service";
import { HideButton } from "@/features/admin/components/HideButton/HideButton";
import { StockForm } from "@/features/admin/components/StockForm/StockForm";
import adminStyles from "@/features/admin/styles/admin.module.css";
import { Pager } from "@/features/products/components/Pager/Pager";
import { ProductImage } from "@/features/products/components/ProductImage/ProductImage";
import { formatPrice } from "@/features/products/utils/formatPrice";
import styles from "./ProductTable.module.css";

const IMAGE_SIZE = 56;

type ProductTableProps = {
  page: number;
  search?: string;
};

export async function ProductTable({ page, search }: ProductTableProps) {
  const { items, total, totalPages } = await getAdminProducts({ page, ...(search && { search }) });

  if (items.length === 0 && total > 0) {
    return (
      <p className={adminStyles.muted}>
        {LABELS.noPage}{" "}
        <Link href={ROUTES.adminProducts} className={adminStyles.link}>
          {LABELS.firstPage}
        </Link>
      </p>
    );
  }
  if (items.length === 0) {
    return <p className={adminStyles.muted}>{search ? LABELS.noMatch(search) : LABELS.empty}</p>;
  }

  return (
    <>
      <p className={adminStyles.muted}>{LABELS.addStockHint}</p>
      <table className={adminStyles.table}>
        <thead>
          <tr>
            <th scope="col">{LABELS.picture}</th>
            <th scope="col">{LABELS.name}</th>
            <th scope="col">{LABELS.price}</th>
            <th scope="col">{LABELS.stock}</th>
            <th scope="col">{LABELS.actions}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((product) => (
            <tr key={product.id}>
              <td>
                <ProductImage
                  src={product.imageUrl}
                  alt=""
                  width={IMAGE_SIZE}
                  height={IMAGE_SIZE}
                  className={styles.image}
                />
              </td>
              <td className={styles.name}>
                {product.name}{" "}
                {product.isHidden && <span className={adminStyles.badge}>{LABELS.hidden}</span>}
              </td>
              <td data-label={LABELS.price}>{formatPrice(product.pricePaise)}</td>
              <td data-label={LABELS.stock}>{product.stock}</td>
              <td>
                <div className={adminStyles.actions}>
                  <StockForm productId={product.id} productName={product.name} />
                  <Link
                    href={ROUTES.adminProduct(product.id)}
                    aria-label={LABELS.editNamed(product.name)}
                    className={adminStyles.secondary}
                  >
                    {LABELS.edit}
                  </Link>
                  <HideButton product={product} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pager page={page} totalPages={totalPages} basePath={ROUTES.adminProducts} search={search} />
    </>
  );
}
