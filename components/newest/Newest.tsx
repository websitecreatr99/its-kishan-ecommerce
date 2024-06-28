import React from "react";
import { useSelector } from "react-redux";
import { useLanguage } from "../../hooks/useLanguage";
import { useWindowDimensions } from "../../hooks/useWindowDimensions";
import Link from "next/link";
import Card from "../UI/card/Card";
import { IProduct } from "../../lib/types/products";
import SectionTitle from "../UI/SectionTitle";
import Products from "../../dummydata/dummydata"


// Dummy data for testing
// const dummyProducts: IProduct[] = [
//   {
//     name: "Product 1",
//     brand: "Brand A",
//     category: ["electronics", "laptops", "gaming"],
//     slug: "product-1",
//     image: ["images/benefit-icons/004-headphones.webp"],
//     price: 1000,
//     discount: 10,
//     isOffer: true,
//     starRating: 4.5,
//   },
//   {
//     name: "Product 2",
//     brand: "Brand B",
//     category: ["electronics", "laptops", "business"],
//     slug: "product-2",
//     image: ["images/benefit-icons/004-headphones.webp"],
//     price: 1200,
//     discount: 15,
//     isOffer: false,
//     starRating: 4.0,
//   },
//   {
//     name: "Product 3",
//     brand: "Brand C",
//     category: ["electronics", "phones", "smartphones"],
//     slug: "product-3",
//     image: ["images/benefit-icons/004-headphones.webp"],
//     price: 800,
//     discount: 5,
//     isOffer: true,
//     starRating: 4.7,
//   },
//   {
//     name: "Product 4",
//     brand: "Brand D",
//     category: ["electronics", "tablets", "android"],
//     slug: "product-4",
//     image: ["images/benefit-icons/004-headphones.webp"],
//     price: 500,
//     discount: 20,
//     isOffer: false,
//     starRating: 3.8,
//   },
//   {
//     name: "Product 5",
//     brand: "Brand E",
//     category: ["electronics", "headphones", "wireless"],
//     slug: "product-5",
//     image: ["images/benefit-icons/004-headphones.webp"],
//     price: 300,
//     discount: 0,
//     isOffer: false,
//     starRating: 4.2,
//   },
//   {
//     name: "Product 6",
//     brand: "Brand F",
//     category: ["electronics", "cameras", "digital"],
//     slug: "product-6",
//     image: ["images/benefit-icons/004-headphones.webp"],
//     price: 1500,
//     discount: 30,
//     isOffer: true,
//     starRating: 4.9,
//   },
//   {
//     name: "Product 7",
//     brand: "Brand G",
//     category: ["electronics", "wearables", "smartwatches"],
//     slug: "product-7",
//     image: ["images/benefit-icons/004-headphones.webp"],
//     price: 700,
//     discount: 10,
//     isOffer: true,
//     starRating: 4.3,
//   },
//   {
//     name: "Product 8",
//     brand: "Brand H",
//     category: ["electronics", "accessories", "chargers"],
//     slug: "product-8",
//     image: ["images/benefit-icons/004-headphones.webp"],
//     price: 50,
//     discount: 0,
//     isOffer: false,
//     starRating: 3.5,
//   },
//   {
//     name: "Product 9",
//     brand: "Brand I",
//     category: ["electronics", "monitors", "gaming"],
//     slug: "product-9",
//     image: ["images/benefit-icons/004-headphones.webp"],
//     price: 1200,
//     discount: 15,
//     isOffer: true,
//     starRating: 4.6,
//   },
//   {
//     name: "Product 10",
//     brand: "Brand J",
//     category: ["electronics", "keyboards", "mechanical"],
//     slug: "product-10",
//     image: ["images/benefit-icons/004-headphones.webp"],
//     price: 200,
//     discount: 0,
//     isOffer: false,
//     starRating: 4.0,
//   },
//   {
//     name: "Product 11",
//     brand: "Brand K",
//     category: ["electronics", "speakers", "wireless"],
//     slug: "product-11",
//     image: ["images/benefit-icons/004-headphones.webp"],
//     price: 300,
//     discount: 0,
//     isOffer: false,
//     starRating: 4.2,
//   },
//   {
//     name: "Product 12",
//     brand: "Brand L",
//     category: ["electronics", "printers", "office"],
//     slug: "product-12",
//     image: ["images/benefit-icons/004-headphones.webp"],
//     price: 400,
//     discount: 0,
//     isOffer: false,
//     starRating: 3.8,
//   },
//   {
//     name: "Product 13",
//     brand: "Brand M",
//     category: ["electronics", "cables", "usb"],
//     slug: "product-13",
//     image: ["images/benefit-icons/004-headphones.webp"],
//     price: 20,
//     discount: 0,
//     isOffer: false,
//     starRating: 3.0,
//   },
//   // {
//   //   name: "Product 4",
//   //   brand: "Brand D",
//   //   category: ["electronics", "tablets", "android"],
//   //   slug: "product-4",
//   //   image: ["/images/product4.jpg"],
//   //   price: 500,
//   //   discount: 20,
//   //   isOffer: false,
//   //   starRating: 3.8,
//   // },
// ];

const Newest = () => {
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  let numProductToShow = width >= 1536 ? 12 : 8;

  const newestProducts: IProduct[] = Products;

  return (
    <div className="mx-auto my-4 md:my-8 flex flex-col xl:max-w-[2130px]">
      <SectionTitle title={"newest"} />

      <div className="grid gap-4 md:gap-2 grid-cols-6 md:grid-cols-12 ">
        {newestProducts
          ? newestProducts
              .slice(0, numProductToShow)
              .map((product: IProduct) => {
                return <Card key={product.name} product={product} />;
              })
          : null}
      </div>

      <div className="text-center">
        <Link href="/newestProducts">
          <a className="inline-block py-3 px-8 md:px-12 mt-4 text-sm md:text-base bg-palette-primary text-palette-side rounded-xl shadow-lg">
            {t.seeAllNewProducts}
          </a>
        </Link>
      </div>
    </div>
  );
};

export default Newest;
