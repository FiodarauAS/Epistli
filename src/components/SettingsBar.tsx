"use client";

import { Theme, FontSize } from "@/hooks/useSettings";

const SIZES: { key: FontSize; px: number }[] = [
  { key: "S", px: 11 },
  { key: "M", px: 13 },
  { key: "L", px: 16 },
  { key: "XL", px: 19 },
];

interface Props {
  theme: Theme;
  setTheme: (t: Theme) => void;
  fontSize: FontSize;
  setFontSize: (s: FontSize) => void;
}

export function SettingsBar({ theme, setTheme, fontSize, setFontSize }: Props) {
  return (
    <div className="flex items-center gap-2">
      {/* Theme toggle */}
      <button
        onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-base leading-none"
        title={theme === "light" ? "Тёмный режим" : "Светлый режим"}
      >
        {theme === "light" ? "🌙" : "☀️"}
      </button>

      {/* Font size selector */}
      <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg p-0.5 gap-0.5">
        {SIZES.map(({ key, px }) => (
          <button
            key={key}
            onClick={() => setFontSize(key)}
            style={{ fontSize: px }}
            className={`w-7 h-7 rounded-md flex items-center justify-center font-bold transition-colors leading-none ${
              fontSize === key
                ? "bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 shadow-sm"
                : "text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-200"
            }`}
            title={`Размер шрифта ${key}`}
          >
            A
          </button>
        ))}
      </div>
    </div>
  );
}
