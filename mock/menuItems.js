import { BsLaptop, BsBook } from "react-icons/bs";
import { IoShirtOutline, IoShirtSharp } from "react-icons/io5";
import { MdOutlineToys, MdOutlineKitchen, MdOutlineChair, MdOutlineSportsCricket } from "react-icons/md";
import { RiHeartPulseLine, RiFireLine, RiPaletteLine } from "react-icons/ri";
import { AiOutlineHome, AiOutlinePercentage } from "react-icons/ai";
import { BiFootball, BiDumbbell, BiPen } from "react-icons/bi";

import { ImMobile } from "react-icons/im";
import { FiMonitor, FiHeadphones } from "react-icons/fi";

import {
  GiLargeDress,
  GiLipstick,
  GiPerfumeBottle,
  GiDroplets,
  GiPuzzle,
  GiCardRandom,
  GiRaceCar,
  GiMountainRoad,
  GiNotebook,
  GiCalculator,
  GiSofa,
} from "react-icons/gi";
import { FaBaby, FaRedhat } from "react-icons/fa";

const menuItems = [
  {
    category: "digital",
    icon: BsLaptop,
    productsGroup: [
      {
        title: "laptop",
        icon: BsLaptop,
        subtitles: [
          "asus",
          "apple",
          "dell",
          "lenovo",
          "samsung",
          "hp",
          "huawei",
          "acer",
          "msi",
        ],
      },
      {
        title: "mobile",
        icon: ImMobile,
        subtitles: [
          "samsung",
          "apple",
          "nokia",
          "xiaomi",
          "motorola",
          "lg",
          "sony",
        ],
      },
      {
        title: "computer",
        icon: FiMonitor,
        subtitles: ["monitor", "mouse", "keyboard", "hard"],
      },
      {
        title: "other",
        icon: FiHeadphones,
        subtitles: ["tablet", "powerBank", "speaker", "headphones"],
      },
    ],
  },
  {
    category: "fashion",
    icon: IoShirtOutline,
    productsGroup: [
      {
        title: "women",
        icon: GiLargeDress,
        subtitles: ["dress", "jeans", "tShirt", "shoes", "scarf", "skirt"],
      },
      {
        title: "men",
        icon: IoShirtSharp,
        subtitles: ["shirt", "jeans", "tShirt", "shoes", "pants"],
      },
      {
        title: "child",
        icon: FaBaby,
        subtitles: ["tShirt", "shoes", "overalls"],
      },
      {
        title: "other",
        icon: FaRedhat,
        subtitles: ["watch", "wallet", "hat", "belt"],
      },
    ],
  },
  {
    category: "beauty",
    icon: RiHeartPulseLine,
    productsGroup: [
      { title: "skincare", icon: GiDroplets, subtitles: ["faceCream", "serum", "sunscreen"] },
      { title: "makeup", icon: GiLipstick, subtitles: ["lipstick", "foundation", "eyeliner"] },
      { title: "haircare", icon: GiPerfumeBottle, subtitles: ["shampoo", "hairOil"] },
      { title: "fragrance", icon: GiPerfumeBottle, subtitles: ["perfume"] },
    ],
  },
  {
    category: "home",
    icon: AiOutlineHome,
    productsGroup: [
      { title: "kitchen", icon: MdOutlineKitchen, subtitles: ["cookware", "dinnerware", "kettle"] },
      { title: "furniture", icon: MdOutlineChair, subtitles: ["chair", "table", "sofa"] },
      { title: "decor", icon: GiSofa, subtitles: ["lamp", "vase", "wallClock"] },
    ],
  },
  {
    category: "toys",
    icon: MdOutlineToys,
    productsGroup: [
      { title: "soft", icon: MdOutlineToys, subtitles: ["teddy", "plush"] },
      { title: "educational", icon: GiPuzzle, subtitles: ["puzzle", "blocks"] },
      { title: "games", icon: GiCardRandom, subtitles: ["boardGame", "cards"] },
      { title: "vehicles", icon: GiRaceCar, subtitles: ["rcCar", "toyTrain"] },
    ],
  },
  {
    category: "sport",
    icon: BiFootball,
    productsGroup: [
      { title: "fitness", icon: BiDumbbell, subtitles: ["dumbbell", "yogaMat", "resistanceBand"] },
      { title: "teamSports", icon: MdOutlineSportsCricket, subtitles: ["football", "cricketBat", "badminton"] },
      { title: "outdoor", icon: GiMountainRoad, subtitles: ["waterBottle", "backpack", "cycling"] },
    ],
  },
  {
    category: "stationery",
    icon: BsBook,
    productsGroup: [
      { title: "writing", icon: BiPen, subtitles: ["pen", "pencil"] },
      { title: "paper", icon: GiNotebook, subtitles: ["notebook", "diary"] },
      { title: "art", icon: RiPaletteLine, subtitles: ["colourPencils", "paints"] },
      { title: "office", icon: GiCalculator, subtitles: ["deskOrganizer", "calculator"] },
    ],
  },
];

export default menuItems;

export const extraMenu = [
  { title: "offer", icon: AiOutlinePercentage, href: "/offers" },
  { title: "bestSells", icon: RiFireLine, href: "/" },
];
