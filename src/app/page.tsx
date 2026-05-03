"use client";

import { useState, useEffect } from "react";
import { UploadZone } from "@/components/UploadZone";
import { DocumentResult } from "@/components/DocumentResult";
import { SettingsBar } from "@/components/SettingsBar";
import { UserMenu } from "@/components/UserMenu";
import { PaywallModal } from "@/components/PaywallModal";
import { DocumentAnalysis } from "@/types";
import { Lang, UI } from "@/i18n";
import { useSettings } from "@/hooks/useSettings";
import { useAuth } from "@/hooks/useAuth";
import { useCredits } from "@/hooks/useCredits";
import { createClient } from "@/lib/supabase/client";

type AppState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "result"; data: DocumentAnalysis }
  | { status: "error"; message: string };

const LANGS: { id: Lang; label: string; flag: string }[] = [
  { id: "ru", label: "Русский", flag: "🇷🇺" },
  { id: "de", label: "Deutsch", flag: "🇩🇪" },
  { id: "en", label: "English", flag: "🇬🇧" },
];

function LoadingView({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const steps = t.loadingSteps as readonly string[];
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setStepIndex((i) => (i + 1) % steps.length);
    }, 1800);
    return () => clearInterval(id);
  }, [steps.length]);

  return (
    <div className="flex flex-col items-center gap-5 py-16">
      <div className="w-10 h-10 border-4 border-blue-200 dark:border-blue-900 border-t-blue-600 dark:border-t-blue-400 rounded-full animate-spin" />
      <div className="text-center">
        <p className="text-gray-700 dark:text-gray-300 text-sm font-medium transition-all">
          {steps[stepIndex]}
        </p>
        <div className="flex gap-1 justify-center mt-3">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                i === stepIndex ? "bg-blue-500" : "bg-gray-200 dark:bg-gray-700"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [state, setState] = useState<AppState>({ status: "idle" });
  const [lang, setLang] = useState<Lang>("ru");
  const [showPaywall, setShowPaywall] = useState(false);
  const { theme, setTheme, fontSize, setFontSize } = useSettings();
  const { user, loading: authLoading, signInWithGoogle, signOut } = useAuth();
  const { credits, refetchCredits } = useCredits(user);

  const t = UI[lang];

  async function handleFileSelect(files: File[]) {
    if (!user) {
      setShowPaywall(true);
      return;
    }

    // Клиентская проверка кредитов — быстрый UX, сервер проверит повторно
    if (credits && !credits.canAnalyze) {
      setShowPaywall(true);
      return;
    }

    setState({ status: "loading" });

    // Получаем токен для авторизации на сервере
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token;

    if (!token) {
      setShowPaywall(true);
      return;
    }

    const formData = new FormData();
    for (const file of files) formData.append("file", file);
    formData.append("lang", lang);

    try {
      const base = process.env.NEXT_PUBLIC_API_BASE ?? "";
      const res = await fetch(`${base}/api/analyze`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const json = await res.json();

      if (!res.ok) {
        if (json.error === "page_limit_exceeded") {
          setState({ status: "error", message: t.pageLimitBody(json.pages) });
        } else if (json.error === "no_credits") {
          setShowPaywall(true);
          setState({ status: "idle" });
        } else {
          setState({ status: "error", message: json.error ?? t.errorTitle });
        }
        return;
      }

      setState({ status: "result", data: json as DocumentAnalysis });
      refetchCredits();
    } catch {
      setState({ status: "error", message: t.retry });
    }
  }

  function handleReset() {
    setState({ status: "idle" });
  }

  const showLangPicker = state.status === "idle" || state.status === "error";

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-12">
      {showPaywall && (
        <PaywallModal
          lang={lang}
          onClose={() => setShowPaywall(false)}
          onSignIn={signInWithGoogle}
          isLoggedIn={!!user}
        />
      )}

      {/* Верхняя панель — фиксирована вверху */}
      <div className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-2 bg-gray-50/80 dark:bg-gray-950/80 backdrop-blur-sm">
        <SettingsBar
          theme={theme}
          setTheme={setTheme}
          fontSize={fontSize}
          setFontSize={setFontSize}
        />
        <UserMenu
          user={user}
          credits={credits}
          loading={authLoading}
          lang={lang}
          onSignIn={signInWithGoogle}
          onSignOut={signOut}
        />
      </div>

      {/* Header */}
      <div className="w-full max-w-xl mx-auto mb-8 mt-2">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
            Epistli
          </h1>
          <p className="mt-2 text-gray-500 dark:text-gray-400 text-sm">{t.tagline}</p>
        </div>
      </div>

      {/* Language picker */}
      {showLangPicker && (
        <div className="flex gap-2 mb-6">
          {LANGS.map(({ id, label, flag }) => (
            <button
              key={id}
              onClick={() => setLang(id)}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                lang === id
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-500"
              }`}
            >
              <span>{flag}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}

      {state.status === "idle" && (
        <UploadZone onFileSelect={handleFileSelect} loading={false} lang={lang} />
      )}

      {state.status === "loading" && <LoadingView lang={lang} />}

      {state.status === "result" && (
        <DocumentResult result={state.data} onReset={handleReset} lang={lang} />
      )}

      {state.status === "error" && (
        <div className="w-full max-w-xl mx-auto space-y-4 mt-2">
          <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-2xl p-5">
            <h2 className="font-semibold text-red-800 dark:text-red-300 mb-1">{t.errorTitle}</h2>
            <p className="text-sm text-red-700 dark:text-red-400">{state.message}</p>
          </div>
          <UploadZone onFileSelect={handleFileSelect} loading={false} lang={lang} />
        </div>
      )}
    </main>
  );
}
