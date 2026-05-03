"use client";

import { Lang, UI } from "@/i18n";

interface Props {
  lang: Lang;
  onClose: () => void;
  onSignIn: () => void;
  isLoggedIn: boolean;
}

export function PaywallModal({ lang, onClose, onSignIn, isLoggedIn }: Props) {
  const t = UI[lang];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6">
        <div className="text-center mb-6">
          <div className="text-4xl mb-3">📊</div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">
            {t.noCreditsTitle}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t.noCreditsBody}
          </p>
        </div>

        <div className="space-y-3">
          {/* Buy 1 */}
          <div className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 opacity-60 cursor-not-allowed">
            <div className="text-left">
              <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">1 анализ</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Разовая покупка</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full font-medium">скоро</span>
              <div className="text-base font-bold text-gray-900 dark:text-gray-100">1€</div>
            </div>
          </div>

          {/* Buy 10 */}
          <div className="w-full flex items-center justify-between px-4 py-3 bg-blue-50 dark:bg-blue-900/30 rounded-xl border border-blue-200 dark:border-blue-700 opacity-60 cursor-not-allowed">
            <div className="text-left">
              <div className="text-sm font-semibold text-blue-900 dark:text-blue-100">10 анализов</div>
              <div className="text-xs text-blue-600 dark:text-blue-400">Экономия 50%</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full font-medium">скоро</span>
              <div className="text-base font-bold text-blue-700 dark:text-blue-300">5€</div>
            </div>
          </div>

          {/* Subscription */}
          <div className="w-full flex items-center justify-between px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl opacity-60 cursor-not-allowed">
            <div className="text-left">
              <div className="text-sm font-semibold text-white">{t.subscribe}</div>
              <div className="text-xs text-blue-200">Безлимитные анализы</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full font-medium">скоро</span>
              <div className="text-base font-bold text-white">∞</div>
            </div>
          </div>

          <p className="text-center text-xs text-gray-400 dark:text-gray-500 pt-1">
            Оплата через Stripe — будет доступна скоро
          </p>

          {!isLoggedIn && (
            <button
              onClick={onSignIn}
              className="w-full text-center text-sm text-blue-600 dark:text-blue-400 hover:underline py-1"
            >
              {t.signInGoogle}
            </button>
          )}
        </div>

        <button
          onClick={onClose}
          className="mt-4 w-full text-center text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
        >
          ✕ Закрыть
        </button>
      </div>
    </div>
  );
}
