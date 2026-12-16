import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";
import type { CartItem } from "@/lib/cart";
import type { CartSet } from "@/lib/holidayCart";
import { imageDimensions, toInternalPath } from "@/lib/url";
import styles from "./CartSetProducts.module.css";

export function CartQuantity({ item }: { item: CartItem | CartSet }) {
  const { pending, updateItem } = useCart();
  const { dictionary: { ui } } = useStorefrontI18n();

  return (
    <div className="quantity-control cart-line__quantity" role="group" aria-label={item.name}>
      <button
        type="button"
        aria-label={ui.decreaseQuantity}
        disabled={pending || item.quantity <= item.minQuantity}
        onClick={() => updateItem(item.key, item.quantity - 1)}
      >
        −
      </button>
      <input className="qty" type="text" readOnly value={item.quantity} aria-label={ui.quantity} />
      <button
        type="button"
        aria-label={ui.increaseQuantity}
        disabled={pending || item.quantity >= item.maxQuantity}
        onClick={() => updateItem(item.key, item.quantity + 1)}
      >
        +
      </button>
    </div>
  );
}

export default function CartSetProducts({ set, editable = false }: { set: CartSet; editable?: boolean }) {
  const { pending, removeItem } = useCart();
  const { locale, dictionary } = useStorefrontI18n();

  return (
    <section className={editable ? styles.group : styles.compact} aria-label={set.name}>
      <div className={styles.heading}>
        <strong>{set.name}</strong>
        {editable && <CartQuantity item={set} />}
        <button
          type="button"
          className={styles.remove}
          aria-label={`${dictionary.ui.remove} ${set.name}`}
          disabled={pending}
          onClick={() => removeItem(set.key)}
        >
          ×
        </button>
      </div>
      <ul className={styles.products}>
        {set.members.map((product) => (
          <li key={product.key}>
            <Link href={localizePathname(toInternalPath(product.permalink), locale)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={product.image} alt="" {...imageDimensions(product.image)} />
              <span>
                {product.name}
                {product.quantity > 1 && <small>{product.quantity} × {product.priceHtml}</small>}
              </span>
            </Link>
            <strong>{product.lineTotalHtml}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
