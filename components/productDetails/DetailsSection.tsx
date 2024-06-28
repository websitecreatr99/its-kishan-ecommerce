import React from "react";
import StarRatingComponent from "react-star-rating-component";
import { useLanguage } from "../../hooks/useLanguage";
import { IProduct } from "../../lib/types/products";
import CallToAction from "./CallToAction";
import Products from "../../dummydata/dummydata"; 

// Define the dummy product data

// const dummyProducts: IProduct[] = [
//   {
//     name: "Product 1",
//     brand: "Brand A",
//     category: ["electronics", "laptops", "gaming"],
//     slug: "product-1",
//     image: [
//       {
//         _key: "image1",
//         _type: "image",
//         asset: {
//           _ref: "image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg",
//           _type: "reference",
//         },
//       },
//     ],
//     price: 1000,
//     discount: 10,
//     isOffer: true,
//     starRating: 4.5,
//     details: [
//       {
//         processor: "Intel i7",
//         screen: "15.6 inch",
//         operating_system: "Windows 10",
//         ram: "16GB",
//         ssd: "512GB",
//         ports: "USB 3.0, HDMI",
//         graphic: "NVIDIA GTX 1650",
//         warranty: "2 years",
//       },
//     ],
//   },
//   {
//     name: "Product 2",
//     brand: "Brand B",
//     category: ["electronics", "laptops", "business"],
//     slug: "product-2",
//     image: [
//       {
//         _key: "image2",
//         _type: "image",
//         asset: {
//           _ref: "image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg",
//           _type: "reference",
//         },
//       },
//     ],
//     price: 1200,
//     discount: 15,
//     isOffer: false,
//     starRating: 4.0,
//     details: [
//       {
//         processor: "Intel i5",
//         screen: "14 inch",
//         operating_system: "Windows 11",
//         ram: "8GB",
//         ssd: "256GB",
//         ports: "USB-C, HDMI",
//         graphic: "Integrated",
//         warranty: "1 year",
//       },
//     ],
//   },
//   {
//     name: "Product 3",
//     brand: "Brand C",
//     category: ["electronics", "phones", "smartphones"],
//     slug: "product-3",
//     image: [
//       {
//         _key: "image3",
//         _type: "image",
//         asset: {
//           _ref: "image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg",
//           _type: "reference",
//         },
//       },
//     ],
//     price: 800,
//     discount: 5,
//     isOffer: true,
//     starRating: 4.7,
//     details: [
//       {
//         back_camera: "12MP",
//         front_camera: "8MP",
//         battery: "4000mAh",
//         operating_system: "Android 10",
//       },
//     ],
//   },
//   {
//     name: "Product 4",
//     brand: "Brand D",
//     category: ["electronics", "tablets", "android"],
//     slug: "product-4",
//     image: [
//       {
//         _key: "image4",
//         _type: "image",
//         asset: {
//           _ref: "image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg",
//           _type: "reference",
//         },
//       },
//     ],
//     price: 500,
//     discount: 20,
//     isOffer: false,
//     starRating: 3.8,
//     details: [
//       {
//         screen: "10.1 inch",
//         operating_system: "Android 11",
//         ram: "4GB",
//         ssd: "128GB",
//         battery: "6000mAh",
//       },
//     ],
//   },
//   {
//     name: "Product 5",
//     brand: "Brand E",
//     category: ["electronics", "headphones", "wireless"],
//     slug: "product-5",
//     image: [
//       {
//         _key: "image5",
//         _type: "image",
//         asset: {
//           _ref: "image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg",
//           _type: "reference",
//         },
//       },
//     ],
//     price: 200,
//     discount: 10,
//     isOffer: true,
//     starRating: 4.2,
//     details: [
//       {
//         frequency_response: "20Hz-20kHz",
//         microphone: true,
//         wireless: true,
//         bluetooth: true,
//         noise_cancelling: true,
//         sound_isolating: true,
//       },
//     ],
//   },
//   {
//     name: "Product 6",
//     brand: "Brand F",
//     category: ["electronics", "watches", "smartwatches"],
//     slug: "product-6",
//     image: [
//       {
//         _key: "image6",
//         _type: "image",
//         asset: {
//           _ref: "image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg",
//           _type: "reference",
//         },
//       },
//     ],
//     price: 300,
//     discount: 5,
//     isOffer: false,
//     starRating: 4.1,
//     details: [
//       {
//         screen: "1.5 inch",
//         battery: "300mAh",
//         operating_system: "Wear OS",
//         wireless: true,
//         bluetooth: true,
//       },
//     ],
//   },
//   {
//     name: "Product 7",
//     brand: "Brand G",
//     category: ["electronics", "cameras", "dslr"],
//     slug: "product-7",
//     image: [
//       {
//         _key: "image7",
//         _type: "image",
//         asset: {
//           _ref: "image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg",
//           _type: "reference",
//         },
//       },
//     ],
//     price: 1500,
//     discount: 15,
//     isOffer: true,
//     starRating: 4.6,
//     details: [
//       {
//         back_camera: "24MP",
//         battery: "1500mAh",
//         wireless: true,
//         bluetooth: true,
//       },
//     ],
//   },
//   {
//     name: "Product 8",
//     brand: "Brand H",
//     category: ["electronics", "audio", "speakers"],
//     slug: "product-8",
//     image: [
//       {
//         _key: "image8",
//         _type: "image",
//         asset: {
//           _ref: "image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg",
//           _type: "reference",
//         },
//       },
//     ],
//     price: 250,
//     discount: 20,
//     isOffer: false,
//     starRating: 4.3,
//     details: [
//       {
//         frequency_response: "50Hz-20kHz",
//         wireless: true,
//         bluetooth: true,
//         connectionType: ["WiFi", "Bluetooth"],
//       },
//     ],
//   },
//   {
//     name: "Product 9",
//     brand: "Brand I",
//     category: ["electronics", "monitors", "4k"],
//     slug: "product-9",
//     image: [
//       {
//         _key: "image9",
//         _type: "image",
//         asset: {
//           _ref: "image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg",
//           _type: "reference",
//         },
//       },
//     ],
//     price: 600,
//     discount: 5,
//     isOffer: true,
//     starRating: 4.4,
//     details: [
//       {
//         screen: "27 inch 4K",
//         ports: "HDMI, DisplayPort, USB-C",
//         warranty: "3 years",
//       },
//     ],
//   },
//   {
//     name: "Product 10",
//     brand: "Brand J",
//     category: ["electronics", "gaming", "accessories"],
//     slug: "product-10",
//     image: [
//       {
//         _key: "image10",
//         _type: "image",
//         asset: {
//           _ref: "image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg",
//           _type: "reference",
//         },
//       },
//     ],
//     price: 80,
//     discount: 10,
//     isOffer: false,
//     starRating: 4.0,
//     details: [
//       {
//         connectionType: ["USB", "Bluetooth"],
//         wireless: true,
//         warranty: "1 year",
//       },
//     ],
//   },
// ];

interface Props {
  product: IProduct;
}

const DetailsSection: React.FC<Props> = ({ product }) => {
  const { t } = useLanguage();

  const renderDetailsValue = (value: any) => {
    if (Array.isArray(value)) {
      return value.join(" - ");
    } else if (typeof value === "boolean") {
      return value ? t.true : t.false;
    } else {
      return value;
    }
  };

  return (
    <div className="bg-palette-card md:bg-transparent w-[100vw] md:w-auto px-5 flex-grow self-center lg:self-start mt-8 md:mt-0 !-mx-[1rem] lg:ltr:ml-4 lg:rtl:mr-4 py-5 md:py-0 rounded-tl-[4rem] rounded-tr-[3rem] flex flex-col z-10">
      <h2 className="text-palette-mute whitespace-normal text-center rtl:md:text-right ltr:md:text-left">
        {product.name}
      </h2>
      <hr className="mt-1 hidden md:block" />
      <div className="flex items-start flex-wrap relative">
        <div className="flex-grow mt-6">
          <div className="flex items-center self-center">
            <StarRatingComponent
              name="product_rate"
              starCount={5}
              value={product.starRating}
            />
            <p className="text-sm text-palette-mute rtl:mr-2 ltr:ml-2">
              {product.starRating} {t.stars}
            </p>
          </div>
          <h3 className="text-lg mt-2">{t.details}</h3>
          <div className="mt-4">
            {/* {Object.keys(product.details!).map((key) => {
              const detailsValue = Array.isArray(product.details![key])
                ? [...product.details![key]].join(" - ")
                : product.details![key] === true
                ? t.true
                : product.details![key] === false
                ? t.false
                : product.details![key]; */}

              return (
                <div className="flex flex-wrap items-center" key={5}>
                  <h5 className="text-palette-mute text-sm py-1 my-1">
                    {t[5]}
                  </h5>
                  :
                  <p
                    className="rtl:text-left rtl:mr-1 ltr:ml-1"
                    style={{ direction: "ltr" }}
                  >
                    {t.details}
                  </p>
                </div>
              );
            {/* })} */}
          </div>
        </div>
        <CallToAction product={product} />
      </div>
    </div>
  );
};

export default DetailsSection;
