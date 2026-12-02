import { useEffect, useState } from "react";
import { Languages, Volume2, Square, Loader2 } from "lucide-react";
import type { LanguageCode } from "../types";
import { LANGUAGE_LABELS, UI_TRANSLATIONS } from "../i18n/translations";
import { speakTextAsync, stopSpeaking } from "../utils/speech";

interface TranslateAndSpeakBarProps {
  sourceText: string;
  initialTranslatedText?: string;
  activeLang: LanguageCode;
}

export function TranslateAndSpeakBar({
  sourceText,
  initialTranslatedText,
  activeLang,
}: TranslateAndSpeakBarProps) {
  const [targetLang, setTargetLang] = useState<LanguageCode>(activeLang);
  const [translatedText, setTranslatedText] = useState<string>(initialTranslatedText || sourceText);
  const [loading, setLoading] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const ui = UI_TRANSLATIONS[activeLang];

  useEffect(() => {
    setTargetLang(activeLang);
    setTranslatedText(initialTranslatedText || sourceText);
  }, [activeLang, initialTranslatedText, sourceText]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  async function handleTranslate(nextLang?: LanguageCode) {
    const langToUse = nextLang || targetLang;
    if (!sourceText.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sourceText,
          sourceLang: "en",
          targetLang: langToUse,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.translatedText) {
          setTranslatedText(data.translatedText);
        }
      }
    } catch {
      // Retain existing text cleanly on transient network error
    } finally {
      setLoading(false);
    }
  }

  async function handleSpeakToggle() {
    if (speaking || audioLoading) {
      stopSpeaking();
      setAudioLoading(false);
      setSpeaking(false);
      return;
    }
    const textToSpeak = (translatedText || sourceText).trim();
    if (!textToSpeak) return;

    setAudioLoading(true);
    const outcome = await speakTextAsync(textToSpeak, targetLang, {
      speed: "normal",
      onStart: () => {
        setAudioLoading(false);
        setSpeaking(true);
      },
      onEnd: () => {
        setAudioLoading(false);
        setSpeaking(false);
      },
    });
    if (!outcome.ok) {
      setAudioLoading(false);
      setSpeaking(false);
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <Languages className="h-4 w-4 text-emerald-700 shrink-0" />
          <span>{LANGUAGE_LABELS[targetLang].native}</span>
          <span aria-hidden="true">·</span>
          <span>{LANGUAGE_LABELS[targetLang].english}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select translation language"
            value={targetLang}
            onChange={(e) => {
              const next = e.target.value as LanguageCode;
              setTargetLang(next);
              void handleTranslate(next);
            }}
            className="h-9 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
          >
            {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
              <option key={code} value={code}>
                {LANGUAGE_LABELS[code].short} — {LANGUAGE_LABELS[code].native}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => void handleTranslate()}
            disabled={loading}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Languages className="h-3.5 w-3.5 text-emerald-700" />}
            <span>{loading ? ui.common.translating : ui.common.translate}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleSpeakToggle()}
            className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              speaking || audioLoading
                ? "bg-amber-600 text-white hover:bg-amber-700"
                : "bg-emerald-700 text-white hover:bg-emerald-800"
            }`}
          >
            {audioLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : speaking ? (
              <Square className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
            <span>{speaking || audioLoading ? ui.common.stopAudio : ui.common.listen}</span>
          </button>
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-800">{translatedText || sourceText}</p>
    </div>
  );
}
