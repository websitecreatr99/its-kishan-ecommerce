import React from "react";
import Image from "next/image";
import { urlFor } from "../../../lib/imageUrl";
import { IProduct } from "../../../lib/types/products";
import Link from "next/link";
import ProductPrice from "../ProductPrice";

interface Props {
  product: IProduct;
}

// Same size for every slide: square image box, one-line name, fixed price block.
const CarouselBoxCard: React.FC<Props> = ({ product }) => {
  return (
    <div className="w-full h-full px-2 my-2">
      <Link
        href={`/${product.category[0]}/${product.category[1]}/${product.category[2]}/${product.slug.current}`}
        className="relative flex flex-col h-full w-full p-3 shadow-lg backdrop-filter backdrop-blur-[10px] bg-palette-card/80 rounded-md"
      >
        <div className="relative w-full aspect-square">
          {product?.image[0] && (
            <Image
              src={urlFor(product?.image[0]).url()}
              alt={product.name}
              fill
              sizes="(min-width: 1280px) 18vw, (min-width: 768px) 30vw, 60vw"
              className="object-contain p-2 hover:scale-105 transition-transform"
            />
          )}
          {product.isOffer ? (
            <span className="block absolute -top-2 -right-2">
              <Image
                src="/images/discount-icon/discount.webp"
                width={40}
                height={40}
                alt="discount-icon"
              />
            </span>
          ) : null}
        </div>
        <p className="truncate mt-2" title={product.name}>
          {product?.name}
        </p>
        <div className="min-h-[3.75rem] flex flex-col justify-end">
          <ProductPrice price={product.price} discount={product.discount} isInSlider={true} />
        </div>
      </Link>
    </div>
  );
};

export default CarouselBoxCard;
