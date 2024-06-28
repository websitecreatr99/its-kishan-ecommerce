import React from "react";
import CarouselBox from "../UI/CarouselBox/CarouselBox";
import { useSelector } from "react-redux";
import { IProduct } from "../../lib/types/products";
import CarouselBoxCard from "../UI/CarouselBox/CarouselBoxCard";
import Products from "../../dummydata/dummydata"

// Dummy data for testing
// const dummyOfferProducts: IProduct[] = [
//   {
//     image: "/path/to/image1.jpg",
//     name: "Product 1",
//     slug: { _type: "slug", current: "laptop-xyz" }, // Correctly using string type for slug
//     price: 100,
//     brand: "Brand A",
//     category: ["Category A", "Category B"],
//     starRating: 4.5,
//   },
//   {
//     image: "/path/to/image2.jpg",
//     name: "Product 2",
//     slug: { _type: "slug", current: "laptop-xyz" },
//     price: 200,
//     discount: 20,
//     brand: "Brand B",
//     category: ["Category C"],
//     starRating: 4.0,
//   },
//   {
//     image: "/path/to/image3.jpg",
//     name: "Product 3",
//     slug: { _type: "slug", current: "laptop-xyz" },
//     price: 300,
//     brand: "Brand C",
//     category: ["Category A", "Category D"],
//     isOffer: true,
//     starRating: 4.2,
//   },
//   {
//     image: "/path/to/image4.jpg",
//     name: "Product 4",
//     slug: { _type: "slug", current: "laptop-xyz" },
//     price: 400,
//     brand: "Brand D",
//     category: ["Category A", "Category D"],
//     isOffer: true,
//     starRating: 4.2,
//   },
//   {
//     image: "/path/to/image5.jpg",
//     name: "Product 5",
//     slug: { _type: "slug", current: "laptop-xyz" },
//     price: 500,
//     brand: "Brand D",
//     category: ["Category A", "Category D"],
//     isOffer: true,
//     starRating: 4.2,
//   },
//   {
//     image: "/path/to/image6.jpg",
//     name: "Product 6",
//     slug: { _type: "slug", current: "laptop-xyz" },
//     price: 600,
//     brand: "Brand D",
//     category: ["Category A", "Category D"],
//     isOffer: true,
//     starRating: 4.2,
//   },
//   {
//     image: "/path/to/image7.jpg",
//     name: "Product 7",
//     slug: { _type: "slug", current: "laptop-xyz" },
//     price: 700,
//     brand: "Brand D",
//     category: ["Category A", "Category D"],
//     isOffer: true,
//     starRating: 4.2,
//   },
//   {
//     image: "/path/to/image8.jpg",
//     name: "Product 8",
//     slug: { _type: "slug", current: "laptop-xyz" },
//     price: 800,
//     brand: "Brand D",
//     category: ["Category A", "Category D"],
//     isOffer: true,
//     starRating: 4.2,
//   },
//   {
//     image: "/path/to/image9.jpg",
//     name: "Product 9",
//     slug: { _type: "slug", current: "laptop-xyz" },
//     price: 900,
//     brand: "Brand D",
//     category: ["Category A", "Category D"],
//     isOffer: true,
//     starRating: 4.2,
//   },
//   {
//     image: "/path/to/image10.jpg",
//     name: "Product 10",
//     slug: { _type: "slug", current: "laptop-xyz" },
//     price: 1000,
//     brand: "Brand D",
//     category: ["Category A", "Category D"],
//     isOffer: true,
//     starRating: 4.2,
//   },
//   // Add more dummy products as needed
// ];

const Offers = () => {
  // Using dummy data instead of fetching from Redux
  const OfferProducts = Products;

  return (
    <div className="md:mt-10 w-full xl:max-w-[2100px] mx-auto">
      <CarouselBox title="offers" className="bg-offersBG" href="/">
        {OfferProducts.slice(0, 10).map((product: IProduct) => {
          return <CarouselBoxCard key={product.name} product={product} />;
        })}
      </CarouselBox>
    </div>
  );
};

export default Offers;
