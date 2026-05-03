"use client";

import { useRef, useState, DragEvent, ChangeEvent } from "react";
import { Lang, UI } from "@/i18n";

interface UploadZoneProps {
  onFileSelect: (files: File[]) => void;
  loading: boolean;
  lang: Lang;
}

const ACCEPT = ".jpg,.jpeg,.png,.gif,.webp,.pdf";

export function UploadZone({ onFileSelect, loading, lang }: UploadZoneProps) {
  const t = UI[lang];
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  function addFiles(incoming: FileList | null) {
    if (!incoming) return;
    const next = Array.from(incoming);
    setFiles((prev) => {
      const names = new Set(prev.map((f) => f.name + f.size));
      const deduped = next.filter((f) => !names.has(f.name + f.size));
      return [...prev, ...deduped];
    });
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    setDragging(true);
  }

  function handleDragLeave() {
    setDragging(false);
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    addFiles(e.target.files);
    if (inputRef.current) inputRef.current.value = "";
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function handleAnalyze() {
    if (files.length > 0) onFileSelect(files);
  }

  function handleClear() {
    setFiles([]);
    if (inputRef.current) inputRef.current.value = "";
  }

  const hasFiles = files.length > 0;

  return (
    <div className="w-full max-w-xl mx-auto">
      {/* Скрытые инпуты вне label чтобы label не активировал camera input */}
      <input
        ref={inputRef}
        id="file-upload"
        type="file"
        accept={ACCEPT}
        multiple
        onChange={handleChange}
        className="hidden"
      />
      {/* Camera input — только мобильные, открывает заднюю камеру */}
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleChange}
        className="hidden"
      />

      <label
        htmlFor="file-upload"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={[
          "relative border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer block",
          dragging
            ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40 scale-[1.01]"
            : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/30",
        ].join(" ")}
      >
        <div className="space-y-2">
          <div className="text-4xl">📨</div>
          <p className="text-base font-semibold text-gray-700 dark:text-gray-200">
            {hasFiles ? t.dropTitleMore : t.dropTitle}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">{t.dropClick}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500">{t.dropHint}</p>
        </div>
        {/* Кнопка камеры — только на мобильных (md:hidden скрывает на десктопе) */}
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); cameraRef.current?.click(); }}
          className="mt-4 md:hidden inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
        >
          📷 {t.takePhoto}
        </button>
      </label>

      <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-3">🔒 {t.privacy}</p>
      <p className="text-center text-xs text-amber-600 dark:text-amber-500 mt-1.5">⚠ {t.oneDocNotice}</p>

      {hasFiles && (
        <div className="mt-3 space-y-2">
          {files.map((file, i) => (
            <div
              key={i}
              className="flex items-center gap-3 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-4 py-2.5 shadow-sm"
            >
              <span className="text-lg">{file.type === "application/pdf" ? "📄" : "🖼️"}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{file.name}</p>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); removeFile(i); }}
                disabled={loading}
                className="text-gray-300 dark:text-gray-600 hover:text-gray-500 dark:hover:text-gray-400 transition-colors text-lg leading-none"
              >
                ✕
              </button>
            </div>
          ))}

          <div className="flex gap-3 mt-4">
            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
            >
              {loading
                ? "…"
                : files.length === 1
                ? t.analyzeOne
                : t.analyzeMany(files.length)}
            </button>
            <button
              onClick={handleClear}
              disabled={loading}
              className="px-4 py-3 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors text-sm"
            >
              {t.clearAll}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
