import "@/app/tovar/product.css";
import Link from "next/link";
import type { ProductDetail } from "@/lib/product";
import { toInternalPath } from "@/lib/url";
import ProductGallery from "@/components/product/ProductGallery";
import ProductPurchase from "@/components/product/ProductPurchase";
import ProductAccordions from "@/components/product/ProductAccordions";
import ProductDuelSection from "@/components/product/ProductDuelSection";
import RecentlyViewedTracker from "@/components/product/RecentlyViewedTracker";
import ProductViewCount from "@/components/product/ProductViewCount";
import ProductDecisionGuide from "@/components/product/ProductDecisionGuide";
import { getProductDecisionGuide } from "@/lib/product-decision-content";
import type { Locale } from "@/i18n/config";
import { localizePathname } from "@/i18n/pathname";
import type { StorefrontDictionary } from "@/i18n/dictionaries/types";
import type { ProductCard as ProductCardData } from "@/lib/homepage";

function stars(rating: number): string {
  const rounded = Math.round(rating);
  return "★".repeat(rounded) + "☆".repeat(5 - rounded);
}

export default function ProductDetailView({
  product,
  productCard,
  locale,
  dictionary,
}: {
  product: ProductDetail;
  productCard: ProductCardData | null;
  locale: Locale;
  dictionary: StorefrontDictionary;
}) {
  const labels = dictionary.productDetail;
  const decisionGuide = getProductDecisionGuide(product, locale);
  const ingredientsSummary = product.ingredients.map((item) => item.title).join(", ");

  const accordionItems = [
    { title: labels.aboutProduct, html: product.descriptionHtml },
    { title: labels.keyIngredients, html: `<p>${ingredientsSummary}.</p>` },
    {
      title: labels.deliveryAndReturns,
      html: `<p>${labels.deliveryAndReturnsText}</p><p><a href="${localizePathname("/dostavka-i-oplata", locale)}">${labels.deliveryPolicyLink}</a></p><p><a href="${localizePathname("/povernennya", locale)}">${labels.returnsPolicyLink}</a></p>`,
    },
  ];

  return (
    <main className="maruderm-product-page maruderm-catalog">
      <RecentlyViewedTracker productId={product.databaseId} />
      <section className="product-detail">
        <div className="shell">
          <nav className="breadcrumbs product-breadcrumbs" aria-label={labels.breadcrumbs}>
            <Link href={localizePathname("/", locale)}>{dictionary.navigation.home}</Link>
            <span>/</span>
            <Link href={localizePathname(toInternalPath(product.categoryUrl), locale)}>{product.categoryName}</Link>
            <span>/</span>
            <span>{product.name}</span>
          </nav>
          <div className="product-detail__grid">
            <ProductGallery
              images={product.images}
              productName={product.name}
              productId={product.databaseId}
            />
            <div className="product-summary">
              <Link className="product-summary__category" href={localizePathname(toInternalPath(product.categoryUrl), locale)}>
                {product.categoryName}
              </Link>
              {product.sku && (
                <span className="product-summary__sku">
                  <span>{labels.sku}</span> <strong>{product.sku}</strong>
                </span>
              )}
              <h1>{product.name}</h1>
              <div className="product-summary__rating">
                <span
                  className="product-summary__stars"
                  aria-label={`${product.ratingAverage.toFixed(1)} ${labels.ratingOutOfFive}`}
                >
                  {stars(product.ratingAverage)}
                </span>
                <a href="#product-reviews">
                  {product.reviewCount > 0
                    ? `${product.ratingAverage.toFixed(1)} · ${product.reviewCount} ${labels.reviews}`
                    : labels.noReviewsYet}
                </a>
              </div>
              <ProductViewCount
                productId={product.databaseId}
                productName={product.name}
                categoryName={product.categoryName}
              />
              <p className="product-summary__lead">{product.lead}</p>
              {decisionGuide && (
                <a className="product-summary__guide-link" href="#chy-pidiide-meni">
                  Чи підійде мені? <span aria-hidden="true">↓</span>
                </a>
              )}
              <div
                className="product-summary__price"
                dangerouslySetInnerHTML={{ __html: product.priceHtml }}
              />
              <div className="product-summary__highlights">
                {product.highlights.map((highlight) => (
                  <span key={highlight}>{highlight}</span>
                ))}
              </div>
              <ProductPurchase product={product} />
              <p className="product-summary__availability" data-stock-status={product.inStock ? "in-stock" : "out-of-stock"}>
                <span />
                <span>
                  {product.inStock
                    ? labels.availableDispatch
                    : labels.currentlyUnavailable}
                </span>
              </p>
              <div className="product-perks">
                <article>
                  <span className="product-perks__icon">01</span>
                  <div>
                    <strong>{labels.authenticProducts}</strong>
                    <small>{labels.directSupply}</small>
                  </div>
                </article>
                <article>
                  <span className="product-perks__icon">02</span>
                  <div>
                    <strong>{labels.freeDelivery}</strong>
                    <small>{labels.freeDeliveryThreshold}</small>
                  </div>
                </article>
              </div>
              <ProductAccordions items={accordionItems} />
            </div>
          </div>
        </div>
      </section>

      {decisionGuide && <ProductDecisionGuide guide={decisionGuide} />}

      <section className="section product-specifications" id="product-specifications">
        <div className="shell">
          <header className="product-specifications__heading">
            <div>
              <span className="kicker">{labels.detailsKicker}</span>
              <h2>
                {labels.detailsTitleBeforeBreak}<br />
                {labels.detailsTitleAfterBreak}
              </h2>
            </div>
            <p>
              {labels.detailsDescription}
            </p>
          </header>
          <div className="product-specifications__grid">
            <article className="product-specifications__ingredients">
              <span>{labels.fullIngredients}</span>
              <p>{product.fullIngredients}</p>
              <small>{labels.ingredientsNotice}</small>
            </article>
            <dl className="product-specifications__facts">
              <div>
                <dt>{labels.netWeight}</dt>
                <dd>{product.netWeight}</dd>
              </div>
              <div>
                <dt>{labels.boxDimensions}</dt>
                <dd>{product.boxDimensions}</dd>
              </div>
              <div>
                <dt>{labels.countryOfOrigin}</dt>
                <dd>{product.origin}</dd>
              </div>
              <div>
                <dt>{labels.shelfLife}</dt>
                <dd>{product.shelfLife}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {productCard && product.related[0] && (
        <ProductDuelSection
          currentProduct={productCard}
          companionProduct={product.related[0]}
          copy={{
            kicker: labels.pairKicker,
            title: labels.pairTitle,
            emphasis: labels.pairTitleEmphasis,
            description: labels.pairDescription,
          }}
        />
      )}

      <section className="section product-benefits">
        <div className="shell">
          <header className="product-section-heading">
            <span className="kicker">{labels.benefitsKicker}</span>
            <h2>{labels.benefitsTitle}</h2>
            <p>{labels.benefitsDescription}</p>
          </header>
          <div className="product-benefits__grid">
            {product.benefits.map((benefit, index) => {
              const tones = ["mint", "lilac", "peach"];
              return (
                <article key={benefit.title} className={`product-benefit product-benefit--${tones[index % 3]}`}>
                  <span>0{index + 1}</span>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section product-ingredients">
        <div className="shell product-ingredients__grid">
          <div className="ingredient-visual" aria-hidden="true">
            <span className="ingredient-visual__circle ingredient-visual__circle--large" />
            <span className="ingredient-visual__circle ingredient-visual__circle--small" />
            <div className="ingredient-visual__formula">
              <small>{labels.activeComplex}</small>
              <strong dangerouslySetInnerHTML={{ __html: product.formula }} />
              <span>{labels.targetedCare}</span>
            </div>
            <span className="ingredient-visual__label ingredient-visual__label--one">{labels.activeCare}</span>
            <span className="ingredient-visual__label ingredient-visual__label--two">{labels.dailyRitual}</span>
          </div>
          <div className="product-ingredients__copy">
            <span className="kicker">{labels.formulaKicker}</span>
            <h2>
              {labels.formulaTitleBeforeBreak}
              <br />
              {labels.formulaTitleAfterBreak}
            </h2>
            <p>{labels.formulaDescription}</p>
            <dl>
              {product.ingredients.map((ingredient) => (
                <div key={ingredient.title}>
                  <dt>{ingredient.title}</dt>
                  <dd>{ingredient.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="section product-use">
        <div className="shell product-use__grid">
          <div className="product-use__intro">
            <span className="kicker">{labels.usageKicker}</span>
            <h2>{labels.usageTitle}</h2>
            <p>{labels.usageDescription}</p>
          </div>
          <ol className="product-use__steps">
            {product.routine.map((step, index) => (
              <li key={step.title}>
                <span>0{index + 1}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section product-reviews" id="product-reviews">
        <div className="shell product-reviews__grid">
          <div className="product-review-score">
            <span className="kicker">{labels.reviewsKicker}</span>
            <strong>{product.reviewCount > 0 ? product.ratingAverage.toFixed(1) : "—"}</strong>
            <div aria-label={`${product.ratingAverage.toFixed(1)} ${labels.ratingOutOfFive}`}>{stars(product.ratingAverage)}</div>
            <p>{product.reviewCount > 0 ? `${labels.basedOnReviews} ${product.reviewCount} ${labels.reviews}` : labels.noReviews}</p>
          </div>
          <blockquote>
            {product.review ? (
              <>
                <p>&ldquo;{product.review.content}&rdquo;</p>
                <footer>
                  <span>{product.review.authorName}</span>
                  <small>{labels.verifiedReview}</small>
                </footer>
              </>
            ) : (
              <>
                <p>{labels.firstReviewPrompt}</p>
                <footer>
                  <span>{labels.experienceMatters}</span>
                  <small>{labels.helpOthers}</small>
                </footer>
              </>
            )}
          </blockquote>
        </div>
      </section>

    </main>
  );
}
