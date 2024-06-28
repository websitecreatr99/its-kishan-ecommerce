import { IProduct, IProductDetails, TSlug } from "../lib/types/products";

const Products: IProduct[] = [
  {
    image: {
    _key: "image1",
    _type: "image",
    asset: {
      _ref: "imageAsset1",
      _type: "reference",
    },
    url: "/path/to/image1.jpg", // Add image path here
  },
    name: "Laptop XYZ",
    slug: { _type: "slug", current: "laptop-xyz" } as TSlug,
    price: 1200,
    discount: 100,
    details: [
      {
        processor: "Intel Core i7",
        screen: "15.6 inches",
        operating_system: "Windows 10",
        ram: "16 GB DDR4",
        ssd: "512 GB",
        ports: "USB-C, HDMI, USB 3.0",
        graphic: "NVIDIA GeForce RTX 3060",
        warranty: "1 year",
      }
    ] as IProductDetails[],
    brand: "ABC Electronics",
    category: ["Laptops", "Electronics", "AVC"],
    isOffer: true,
    registerDate: "2023-05-10",
    timeStamp: 1622000000,
    starRating: 4.5,
  },
  {
    image: {
    _key: "image1",
    _type: "image",
    asset: {
      _ref: "imageAsset1",
      _type: "reference",
    },
    url: "/path/to/image1.jpg", // Add image path here
  },
    name: "Smartphone ABC",
    slug: { _type: "slug", current: "smartphone-abc" } as TSlug,
    price: 800,
    details: [
      {
        screen: "6.5 inches",
        operating_system: "Android 12",
        ram: "8 GB",
        back_camera: "Quad camera setup",
        front_camera: "20 MP",
        battery: "4500 mAh",
      }
    ] as IProductDetails[],
    brand: "XYZ Mobiles",
    category: ["Smartphones", "Electronics"],
    starRating: 4.0,
  },
  {
    image: {
    _key: "image1",
    _type: "image",
    asset: {
      _ref: "imageAsset1",
      _type: "reference",
    },
    url: "/path/to/image1.jpg", // Add image path here
  },
    name: "Wireless Headphones",
    slug: { _type: "slug", current: "wireless-headphones" } as TSlug,
    price: 150,
    details: [
      {
        wireless: true,
        wireless_standby_time: true,
        connectionType: ["Bluetooth 5.0"],
        noise_cancelling: true,
        sound_isolating: true,
      }
    ] as IProductDetails[],
    brand: "SoundTech",
    category: ["Headphones", "Electronics"],
    starRating: 4.2,
  },
  {
    image: {
    _key: "image1",
    _type: "image",
    asset: {
      _ref: "imageAsset1",
      _type: "reference",
    },
    url: "/path/to/image1.jpg", // Add image path here
  },
    name: "Gaming Monitor XYZ",
    slug: { _type: "slug", current: "gaming-monitor-xyz" } as TSlug,
    price: 500,
    details: [
      {
        screen: "27 inches",
        resolution: "2560x1440",
        refresh_rate: "144 Hz",
        ports: "DisplayPort, HDMI",
      }
    ] as IProductDetails[],
    brand: "TechGamer",
    category: ["Monitors", "Electronics"],
    starRating: 4.8,
  },
  {
    image: {
    _key: "image1",
    _type: "image",
    asset: {
      _ref: "imageAsset1",
      _type: "reference",
    },
    url: "/path/to/image1.jpg", // Add image path here
  },
    name: "Tablet ABC",
    slug: { _type: "slug", current: "tablet-abc" } as TSlug,
    price: 300,
    discount: 50,
    details: [
      {
        screen: "10.1 inches",
        operating_system: "Android 11",
        ram: "4 GB",
        ssd: "128 GB",
        back_camera: "12 MP",
        front_camera: "8 MP",
        battery: "6000 mAh",
      }
    ] as IProductDetails[],
    brand: "TabTech",
    category: ["Tablets", "Electronics"],
    isOffer: true,
    registerDate: "2023-03-15",
    timeStamp: 1625000000,
    starRating: 4.3,
  },
  {
    image: {
    _key: "image1",
    _type: "image",
    asset: {
      _ref: "imageAsset1",
      _type: "reference",
    },
    url: "/path/to/image1.jpg", // Add image path here
  },
    name: "Smartwatch XYZ",
    slug: { _type: "slug", current: "smartwatch-xyz" } as TSlug,
    price: 200,
    details: [
      {
        screen: "1.5 inches",
        operating_system: "Wear OS",
        ram: "1 GB",
        battery: "350 mAh",
        wireless: true,
        bluetooth: true,
      }
    ] as IProductDetails[],
    brand: "WatchTech",
    category: ["Wearables", "Electronics"],
    starRating: 4.1,
  },
  {
    image: {
    _key: "image1",
    _type: "image",
    asset: {
      _ref: "imageAsset1",
      _type: "reference",
    },
    url: "/path/to/image1.jpg", // Add image path here
  },
    name: "Bluetooth Speaker ABC",
    slug: { _type: "slug", current: "bluetooth-speaker-abc" } as TSlug,
    price: 100,
    details: [
      {
        frequency_response: "20Hz - 20kHz",
        bluetooth: true,
        battery: "3000 mAh",
        wireless: true,
      }
    ] as IProductDetails[],
    brand: "SoundWave",
    category: ["Speakers", "Electronics"],
    starRating: 4.4,
  },
  {
    image: {
    _key: "image1",
    _type: "image",
    asset: {
      _ref: "imageAsset1",
      _type: "reference",
    },
    url: "/path/to/image1.jpg", // Add image path here
  },
    name: "Camera XYZ",
    slug: { _type: "slug", current: "camera-xyz" } as TSlug,
    price: 1500,
    details: [
      {
        back_camera: "24 MP",
        front_camera: "12 MP",
        battery: "1200 mAh",
        wireless: true,
        bluetooth: true,
      }
    ] as IProductDetails[],
    brand: "CaptureIt",
    category: ["Cameras", "Electronics"],
    starRating: 4.6,
  },
  {
    image: {
    _key: "image1",
    _type: "image",
    asset: {
      _ref: "imageAsset1",
      _type: "reference",
    },
    url: "/path/to/image1.jpg", // Add image path here
  },
    name: "Desktop PC ABC",
    slug: { _type: "slug", current: "desktop-pc-abc" } as TSlug,
    price: 2000,
    details: [
      {
        processor: "AMD Ryzen 9",
        ram: "32 GB DDR4",
        ssd: "1 TB",
        graphic: "NVIDIA GeForce RTX 3080",
        ports: "USB-C, HDMI, USB 3.0, Ethernet",
      }
    ] as IProductDetails[],
    brand: "PC Master",
    category: ["Desktops", "Electronics"],
    starRating: 4.7,
  },
  {
    image: {
    _key: "image1",
    _type: "image",
    asset: {
      _ref: "imageAsset1",
      _type: "reference",
    },
    url: "/path/to/image1.jpg", // Add image path here
  },
    name: "Smart Home Assistant",
    slug: { _type: "slug", current: "smart-home-assistant" } as TSlug,
    price: 250,
    details: [
      {
        wireless: true,
        bluetooth: true,
        microphone: true,
      }
    ] as IProductDetails[],
    brand: "HomeTech",
    category: ["Smart Home", "Electronics"],
    starRating: 4.3,
  },
  {
    image: {
    _key: "image1",
    _type: "image",
    asset: {
      _ref: "imageAsset1",
      _type: "reference",
    },
    url: "/path/to/image1.jpg", // Add image path here
  },
    name: "Smart Assistant",
    slug: { _type: "slug", current: "smart-assistant" } as TSlug,
    price: 250,
    details: [
      {
        wireless: true,
        bluetooth: true,
        microphone: true,
      }
    ] as IProductDetails[],
    brand: "HomeTech",
    category: ["Smart Home", "Electronics"],
    starRating: 4.3,
  },
  {
    image: {
    _key: "image1",
    _type: "image",
    asset: {
      _ref: "imageAsset1",
      _type: "reference",
    },
    url: "/path/to/image1.jpg", // Add image path here
  },
    name: "Smart Home",
    slug: { _type: "slug", current: "smart-home" } as TSlug,
    price: 250,
    details: [
      {
        wireless: true,
        bluetooth: true,
        microphone: true,
      }
    ] as IProductDetails[],
    brand: "HomeTech",
    category: ["Smart Home", "Electronics"],
    starRating: 4.3,
  }
];

export default Products;
