"use client";

import { useState } from "react";
import Image from "next/image";
import type { ProductImage } from "@/lib/product";
import { imageDimensions } from "@/lib/url";
import WishlistButton from "@/components/wishlist/WishlistButton";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
  productId: number;
}

export default function ProductGallery({ images, productName, productId }: ProductGalleryProps) {
  const { dictionary } = useStorefrontI18n();
  const slots = images.length === 0 ? [] : padTo(images, 3);
  const [activeKey, setActiveKey] = useState(slots[0]?.key);
  const active = slots.find((image) => image.key === activeKey) ?? slots[0];

  if (!active) return null;

  return (
    <div className="product-gallery">
      <div className="product-gallery__thumbs" aria-label={dictionary.product.images}>
        {slots.map((image, index) => (
          <button
            key={`${image.key}-${index}`}
            type="button"
            className={`product-gallery__thumb${image.key === active.key ? " is-active" : ""}`}
            aria-label={`${dictionary.product.image} ${index + 1}`}
            onClick={() => setActiveKey(image.key)}
          >
            <Image
              src={image.thumbnailUrl}
              alt={productName}
              loading="lazy"
              sizes="72px"
              {...(imageDimensions(image.thumbnailUrl) ?? { width: 300, height: 300 })}
            />
          </button>
        ))}
      </div>
      <div className="product-gallery__stage">
        <WishlistButton productId={productId} className="product-gallery__wishlist" />
        <span className="product-gallery__orbit product-gallery__orbit--one" />
        <span className="product-gallery__orbit product-gallery__orbit--two" />
        <Image
          className="product-gallery__main-image"
          src={active.url}
          alt={productName}
          loading="eager"
          fetchPriority="high"
          sizes="(max-width: 700px) 70vw, (max-width: 1100px) 45vw, 520px"
          {...(imageDimensions(active.url) ?? { width: 1400, height: 1400 })}
        />
        <span className="product-gallery__note">{dictionary.product.ritual}</span>
      </div>
    </div>
  );
}

function padTo(images: ProductImage[], min: number): ProductImage[] {
  if (images.length >= min || images.length === 0) return images;
  const padded = [...images];
  while (padded.length < min) {
    padded.push(images[0]);
  }
  return padded;
}
