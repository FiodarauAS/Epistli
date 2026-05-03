"use client";

import { useState, useEffect } from "react";

export type Theme = "light" | "dark";
export type FontSize = "S" | "M" | "L" | "XL";

const FONT_SIZES_PX: Record<FontSize, number> = { S: 14, M: 16, L: 18, XL: 21 };
const VALID_SIZES: FontSize[] = ["S", "M", "L", "XL"];

export function useSettings() {
  const [theme, setThemeState] = useState<Theme>("light");
  const [fontSize, setFontSizeState] = useState<FontSize>("M");

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as Theme | null;
    const savedSize = localStorage.getItem("fontSize") as FontSize | null;
    if (savedTheme === "dark" || savedTheme === "light") setThemeState(savedTheme);
    if (savedSize && VALID_SIZES.includes(savedSize)) setFontSizeState(savedSize);
  }, []);

  function setTheme(t: Theme) {
    setThemeState(t);
    if (t === "dark") document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
    localStorage.setItem("theme", t);
  }

  function setFontSize(s: FontSize) {
    setFontSizeState(s);
    document.documentElement.style.fontSize = `${FONT_SIZES_PX[s]}px`;
    localStorage.setItem("fontSize", s);
  }

  return { theme, setTheme, fontSize, setFontSize };
}
