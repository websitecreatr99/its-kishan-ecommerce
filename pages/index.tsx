import type { NextPage } from "next";
import { useEffect } from "react";
import dynamic from "next/dynamic";

import { useDispatch } from "react-redux";
import { specialOfferProductsActions } from "../store/specialOfferProducts-slice";
import { newestProductsActions } from "../store/newestProduct-slice";

import { client } from "../lib/client";

import Benefits from "../components/Benefits";
import Carousel from "../components/carousel";
const Offers = dynamic(() => import("../components/Offers/Offers"));
const Category = dynamic(() => import("../components/category/Category"));
const Newest = dynamic(() => import("../components/newest/Newest"));
const Brands = dynamic(() => import("../components/brands"));
const Banners = dynamic(() => import("../components/banners"), { ssr: false });

import { IProduct } from "../lib/types/products";
import { newestProductsFn } from "../utilities/sortByTimeStamp";

const Home: NextPage<{ products: IProduct[] }> = ({ products }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    //add products to offers list
    const offersProducts = products.filter((item) => item.discount);
    dispatch(specialOfferProductsActions.addProducts(offersProducts));

    //add products to newest list
    const sortedProductsByTimeStamp = newestProductsFn(products);
    dispatch(newestProductsActions.addProducts(sortedProductsByTimeStamp));
  }, [dispatch, products]);

  return (
    <div>
      <Carousel />
      <Benefits />
      <Offers />
      <Category />
      <Newest />
      <Banners />
      <Brands />
    </div>
  );
};

export default Home;

// The home page shows at most 10 offers and a handful of new arrivals, so
// only those are sent to the browser (not the whole catalogue).
const HOME_OFFERS = 10;
const HOME_NEWEST = 12;

export const getStaticProps = async () => {
  const products: IProduct[] = await client.fetch(`*[_type=='product']`);
  const offers = products.filter((p) => p.discount).slice(0, HOME_OFFERS);
  const newest = newestProductsFn(products).slice(0, HOME_NEWEST);
  const bySlug = new Map([...offers, ...newest].map((p) => [p.slug.current, p]));
  return {
    props: {
      products: Array.from(bySlug.values()).map(({ details, ...card }) => card),
    },
  };
};
