import ProductCard from "@/components/ProductCard";
import type { ProductCard as ProductCardData } from "@/lib/homepage";

interface ProductDuelCopy {
  kicker: string;
  title: string;
  emphasis: string;
  description: string;
}

export default function ProductDuelSection({
  currentProduct,
  companionProduct,
  copy,
}: {
  currentProduct: ProductCardData;
  companionProduct: ProductCardData;
  copy: ProductDuelCopy;
}) {
  return (
    <div className="product-templates product-templates--responsive" data-product-templates>
      <section className="product-template product-template--duel" id="template-06">
        <div className="shell template-duel">
          <header className="template-heading">
            <span>{copy.kicker}</span>
            <h2>
              {copy.title} <em>{copy.emphasis}</em>
            </h2>
            <p>{copy.description}</p>
          </header>
          <div className="template-duel__frame">
            <div className="template-duel__products">
              <div className="template-card">
                <ProductCard product={currentProduct} />
              </div>
              <span className="template-duel__plus" aria-hidden="true">+</span>
              <div className="template-card">
                <ProductCard product={companionProduct} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
