import { useRouter } from "next/router";
import en from "../locales/en";
import hi from "../locales/hi";

export const useLanguage = () => {
  const { locale } = useRouter();
  const t = locale === "hi" ? hi : en;
  return { t, locale };
};
