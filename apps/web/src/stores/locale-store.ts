"use client";

import { create } from "zustand";

export type Locale = "en" | "ta";

interface LocaleState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

/** Language switching is disabled; storefront always uses English. */
export const useLocaleStore = create<LocaleState>()(() => ({
  locale: "en",
  setLocale: () => undefined,
  toggleLocale: () => undefined,
}));
