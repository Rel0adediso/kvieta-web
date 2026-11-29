import { useCallback } from "react";
import { useLanguage } from "./language";
import { translateText } from "@/lib/translate";
export function useText() {
  const { language } = useLanguage();
  return useCallback(<T>(value: T): T => translateText(value, language), [language]);
}
