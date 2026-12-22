"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useLocaleStore } from "@/stores/locale-store";

const ANNOUNCEMENT_STORAGE_ID = "zahra-announcement-dismissed-v1";

export function AnnouncementBar() {
  const locale = useLocaleStore((s) => s.locale);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      setVisible(localStorage.getItem(ANNOUNCEMENT_STORAGE_ID) !== "1");
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(ANNOUNCEMENT_STORAGE_ID, "1");
    } catch {
      // Ignore storage errors in private browsing
    }
  };

  return (
    <div className="relative z-50 flex h-8 items-center justify-center bg-earth px-10 text-center text-[11px] font-medium tracking-[0.2em] text-ivory">
      <span className="truncate">
        {locale === "en"
          ? "Shaped by Earth. Crafted with Soul."
          : "மண்ணால் வடிவமைக்கப்பட்டு, ஆன்மாவுடன் உருவாக்கப்பட்டது."}
      </span>
      <button
        type="button"
        aria-label="Dismiss announcement"
        onClick={dismiss}
        className="absolute right-2 flex h-7 w-7 items-center justify-center text-ivory/75 transition-colors hover:text-gold"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
