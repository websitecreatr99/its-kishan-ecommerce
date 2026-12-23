import React from "react";
import Image from "next/image";
import Link from "next/link";
import StarRating from "../StarRating";
import { IProduct } from "../../../lib/types/products";
import { urlFor } from "../../../lib/imageUrl";
import CardActions from "./CardActions";
import ProductPrice from "../ProductPrice";

interface Props {
  product: IProduct;
}

// Every card has the same shape whatever the photo or name: a square image
// box, a two-line title and a fixed-height price block. The grid stretches
// cards in a row to the same height.
const Card: React.FC<Props> = ({ product }) => {
  return (
    <div className="col-span-6 sm:col-span-3 md:col-span-4 lg:col-span-3 2xl:col-span-2 shadow-xl my-1 md:my-4 mr-2 md:mx-6 bg-palette-card rounded-xl flex relative h-[calc(100%-0.5rem)] md:h-[calc(100%-2rem)]">
      <Link
        href={`/${product.category[0]}/${product.category[1]}/${product.category[2]}/${product.slug.current}`}
        className="flex md:flex-col relative w-full h-full"
      >
        <div className="w-1/2 md:w-full shrink-0 relative bg-slate-400/30 rounded-l-xl md:rounded-bl-none md:rounded-tr-xl overflow-hidden">
          <div className="relative w-full aspect-square">
            <Image
              src={urlFor(product?.image[0]).url()}
              fill
              sizes="(min-width: 1536px) 16vw, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
              alt={product.name}
              className="object-contain p-3 md:p-6 drop-shadow-xl hover:scale-110 transition-transform duration-300 ease-in-out"
            />
          </div>
          {product?.discount ? (
            <span className="w-8 sm:w-10 block absolute top-1 right-1">
              <Image
                src="/images/discount-icon/discount.webp"
                width={40}
                height={40}
                alt="discount-icon"
              />
            </span>
          ) : null}
        </div>
        <div className="flex flex-col justify-between flex-grow min-w-0 px-2 md:px-3 py-2 md:py-4">
          <div className="flex flex-col items-center gap-1">
            <StarRating value={product.starRating} />
            <h3
              title={product.name}
              className="text-[12px] md:text-sm leading-5 text-center text-palette-mute line-clamp-2 min-h-[2.5rem] break-words"
            >
              {product.name}
            </h3>
          </div>
          <div className="min-h-[3.75rem] flex flex-col justify-end">
            <ProductPrice price={product.price} discount={product.discount} />
          </div>
        </div>
      </Link>

      <CardActions product={product} />
    </div>
  );
};

export default Card;
