import { useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight,
  Check,
  Copy,
  Languages,
  Loader2,
  Mic,
  Square,
  Trash2,
  Volume2,
} from "lucide-react";
import type { LanguageCode } from "../types";
import { LANGUAGE_LABELS, UI_TRANSLATIONS } from "../i18n/translations";
import {
  blobToBase64,
  pickSupportedAudioMimeType,
  SPEECH_LOCALE_MAP,
  speakTextAsync,
  stopSpeaking,
  type SpeechSpeed,
} from "../utils/speech";

interface TranslatorModuleProps {
  activeLang: LanguageCode;
  phraseSamples: Array<Record<LanguageCode, string>>;
  voiceCapabilities?: {
    serverTranscribe: boolean;
    serverTts: boolean;
  };
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: {
    results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }>;
  }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

interface TranslationHistoryItem {
  id: string;
  sourceLang: LanguageCode;
  targetLang: LanguageCode;
  sourceText: string;
  translatedText: string;
  createdAt: string;
}

function formatSeconds(sec: number): string {
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function TranslatorModule({
  activeLang,
  phraseSamples,
  voiceCapabilities,
}: TranslatorModuleProps) {
  const ui = UI_TRANSLATIONS[activeLang];
  const [sourceLang, setSourceLang] = useState<LanguageCode>(activeLang);
  const [targetLang, setTargetLang] = useState<LanguageCode>(activeLang === "en" ? "te" : "en");
  const [inputText, setInputText] = useState(
    "Spray neem oil 1500 ppm at 3 ml per liter of water in the evening."
  );
  const [translatedText, setTranslatedText] = useState("");
  const [engineUsed, setEngineUsed] = useState("");
  const [loading, setLoading] = useState(false);
  const [voiceProcessing, setVoiceProcessing] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [micLevels, setMicLevels] = useState<number[]>([0.18, 0.24, 0.2, 0.22, 0.16]);
  const [autoListen, setAutoListen] = useState(true);
  const [speechSpeed, setSpeechSpeed] = useState<SpeechSpeed>("normal");
  const [copied, setCopied] = useState(false);
  const [speakingSlot, setSpeakingSlot] = useState<"source" | "target" | string | null>(null);
  const [audioLoadingSlot, setAudioLoadingSlot] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState("");
  const [history, setHistory] = useState<TranslationHistoryItem[]>([]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeVoiceParamsRef = useRef<{ src: LanguageCode; tgt: LanguageCode }>({
    src: sourceLang,
    tgt: targetLang,
  });

  useEffect(() => {
    activeVoiceParamsRef.current = { src: sourceLang, tgt: targetLang };
  }, [sourceLang, targetLang]);

  function cleanupAudioCapture() {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (animFrameRef.current !== null) {
      window.cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setRecording(false);
    setRecordingSeconds(0);
    setMicLevels([0.18, 0.24, 0.2, 0.22, 0.16]);
  }

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      cleanupAudioCapture();
      stopSpeaking();
    };
  }, []);

  function pushHistory(
    srcLang: LanguageCode,
    tgtLang: LanguageCode,
    srcText: string,
    outText: string
  ) {
    if (!srcText.trim() || !outText.trim()) return;
    setHistory((prev) => {
      const next: TranslationHistoryItem[] = [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sourceLang: srcLang,
          targetLang: tgtLang,
          sourceText: srcText.trim(),
          translatedText: outText.trim(),
          createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
        ...prev.filter(
          (item) =>
            !(
              item.sourceText === srcText.trim() &&
              item.targetLang === tgtLang &&
              item.sourceLang === srcLang
            )
        ),
      ];
      return next.slice(0, 6);
    });
  }

  async function playVoiceOutput(
    text: string,
    lang: LanguageCode,
    slot: "source" | "target" | string
  ) {
    const cleaned = text.trim();
    if (!cleaned) return;
    if (speakingSlot === slot || audioLoadingSlot === slot) {
      stopSpeaking();
      setSpeakingSlot(null);
      setAudioLoadingSlot(null);
      return;
    }

    setAudioLoadingSlot(slot);
    setSpeakingSlot(null);
    const outcome = await speakTextAsync(cleaned, lang, {
      speed: speechSpeed,
      onStart: () => {
        setAudioLoadingSlot(null);
        setSpeakingSlot(slot);
      },
      onEnd: () => {
        setAudioLoadingSlot(null);
        setSpeakingSlot(null);
      },
    });
    if (!outcome.ok) {
      setAudioLoadingSlot(null);
      setSpeakingSlot(null);
    }
  }

  async function runTranslate(
    textOverride?: string,
    srcOverride?: LanguageCode,
    tgtOverride?: LanguageCode,
    shouldAutoListen = false
  ) {
    const q = (textOverride ?? inputText).trim();
    const src = srcOverride ?? sourceLang;
    const tgt = tgtOverride ?? targetLang;
    if (!q) return;

    setLoading(true);
    setVoiceError("");
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: q,
          sourceLang: src,
          targetLang: tgt,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const out = data.translatedText || "";
        setTranslatedText(out);
        setEngineUsed(data.engine || "");
        pushHistory(src, tgt, q, out);
        if (shouldAutoListen && out) {
          void playVoiceOutput(out, tgt, "target");
        }
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleAudioBlobSubmit(blob: Blob, mimeType: string) {
    const { src, tgt } = activeVoiceParamsRef.current;
    setVoiceProcessing(true);
    setVoiceError("");
    try {
      const audioBase64 = await blobToBase64(blob);
      const res = await fetch("/api/voice-translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioBase64,
          mimeType,
          sourceLang: src,
          targetLang: tgt,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVoiceError(data?.error || "Unable to transcribe audio. Please speak clearly and retry.");
        return;
      }
      const spoken = data.transcript || "";
      const translated = data.translatedText || "";
      if (spoken) setInputText(spoken);
      setTranslatedText(translated);
      setEngineUsed(data.engine || "");
      pushHistory(src, tgt, spoken, translated);
      if (autoListen && translated) {
        void playVoiceOutput(translated, tgt, "target");
      }
    } catch {
      setVoiceError("Could not reach the voice translation service. Please try again.");
    } finally {
      setVoiceProcessing(false);
    }
  }

  function startBrowserSpeechRecognition() {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceError(
        "Live browser speech recognition is unavailable here. Type your text or pick a farm phrase below."
      );
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = SPEECH_LOCALE_MAP[sourceLang] || "en-IN";
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      let latestText = "";
      recognition.onresult = (event) => {
        let combined = "";
        let isFinalResult = false;
        for (let i = 0; i < event.results.length; i += 1) {
          combined += event.results[i]?.[0]?.transcript || "";
          if (event.results[i]?.isFinal) {
            isFinalResult = true;
          }
        }
        latestText = combined.trim();
        if (latestText) {
          setInputText(latestText);
        }
        if (isFinalResult && latestText) {
          recognition.stop();
          cleanupAudioCapture();
          const { src, tgt } = activeVoiceParamsRef.current;
          void runTranslate(latestText, src, tgt, autoListen);
        }
      };

      recognition.onerror = (event) => {
        cleanupAudioCapture();
        if (event.error === "not-allowed") {
          setVoiceError("Microphone permission was denied. Allow microphone access in your browser settings.");
        } else if (event.error === "network") {
          setVoiceError("Browser speech service is unreachable. Type or tap a phrase below.");
        } else if (event.error !== "aborted") {
          setVoiceError(`Microphone status: ${event.error}. You can also type below.`);
        }
      };

      recognition.onend = () => {
        cleanupAudioCapture();
      };

      recognitionRef.current = recognition;
      setRecording(true);
      setRecordingSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
      recognition.start();
    } catch {
      cleanupAudioCapture();
      setVoiceError("Could not start microphone recognition. Please type your text below.");
    }
  }

  async function startMediaRecorderCapture() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const mimeType = pickSupportedAudioMimeType();
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];

      // Real-time microphone level meter using Web Audio API
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 32;
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(dataArray);
          const bins = [0, 2, 4, 6, 8].map((idx) => {
            const val = (dataArray[idx] || 0) / 255;
            return Math.max(0.18, Math.min(1, val * 1.35));
          });
          setMicLevels(bins);
          animFrameRef.current = window.requestAnimationFrame(tick);
        };
        animFrameRef.current = window.requestAnimationFrame(tick);
      }

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        chunksRef.current = [];
        cleanupAudioCapture();
        if (blob.size > 0) {
          void handleAudioBlobSubmit(blob, mimeType);
        }
      };

      mediaRecorderRef.current = recorder;
      setRecording(true);
      setRecordingSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => {
          if (prev + 1 >= 30) {
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
              mediaRecorderRef.current.stop();
            }
          }
          return prev + 1;
        });
      }, 1000);
      recorder.start();
    } catch {
      cleanupAudioCapture();
      // Fallback to browser SpeechRecognition if MediaRecorder fails
      startBrowserSpeechRecognition();
    }
  }

  async function handleToggleSpeakToTranslate() {
    setVoiceError("");
    stopSpeaking();
    setSpeakingSlot(null);
    setAudioLoadingSlot(null);

    if (recording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        cleanupAudioCapture();
      }
      return;
    }

    const canRecord =
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== "undefined";

    if (voiceCapabilities?.serverTranscribe && canRecord) {
      await startMediaRecorderCapture();
    } else {
      startBrowserSpeechRecognition();
    }
  }

  function handleSwap() {
    const nextSrc = targetLang;
    const nextTgt = sourceLang;
    setSourceLang(nextSrc);
    setTargetLang(nextTgt);
    if (translatedText) {
      setInputText(translatedText);
      void runTranslate(translatedText, nextSrc, nextTgt, false);
    }
  }

  function handleCopy() {
    if (!translatedText) return;
    navigator.clipboard?.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const engineLabel =
    engineUsed === "phrase_bank"
      ? "Agricultural Phrase Bank"
      : engineUsed === "gemini_translate"
      ? "Gemini Agricultural Translator"
      : engineUsed === "public_translate"
      ? "Live Multilingual Engine"
      : engineUsed === "offline_glossary"
      ? "Offline Glossary Engine"
      : "";

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{ui.translator.heading}</h1>
        <p className="mt-1 text-sm text-slate-600">{ui.translator.subheading}</p>
      </div>

      {/* Primary Voice-to-Translate & Listen Workbench */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        {/* Language Selector Row */}
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[170px]">
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              {ui.translator.sourceLang}
            </label>
            <select
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value as LanguageCode)}
              className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            >
              {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_LABELS[code].native} ({LANGUAGE_LABELS[code].english})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
          >
            <ArrowLeftRight className="h-4 w-4" />
            <span>{ui.translator.swapAction}</span>
          </button>

          <div className="flex-1 min-w-[170px]">
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              {ui.translator.targetLang}
            </label>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value as LanguageCode)}
              className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            >
              {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_LABELS[code].native} ({LANGUAGE_LABELS[code].english})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dedicated Farmer Voice Capture & Listen Settings Bar */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void handleToggleSpeakToTranslate()}
                disabled={voiceProcessing}
                className={`inline-flex h-12 items-center gap-2.5 rounded-lg px-5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  recording
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-emerald-700 text-white hover:bg-emerald-800"
                } disabled:opacity-60`}
              >
                {voiceProcessing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : recording ? (
                  <Square className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
                <span>
                  {voiceProcessing
                    ? ui.translator.processingVoice
                    : recording
                    ? ui.translator.stopMicAction
                    : ui.translator.speakAction}
                </span>
              </button>

              {recording ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-end gap-1 h-5" aria-hidden="true">
                    {micLevels.map((lvl, idx) => (
                      <span
                        key={idx}
                        className="w-1 rounded-sm bg-red-600 transition-transform duration-75"
                        style={{
                          height: "20px",
                          transform: `scaleY(${lvl})`,
                          transformOrigin: "bottom",
                        }}
                      />
                    ))}
                  </div>
                  <span className="font-mono-num text-xs font-semibold text-red-700">
                    {formatSeconds(recordingSeconds)}
                  </span>
                  <span className="text-xs text-slate-600">{ui.translator.listeningStatus}</span>
                </div>
              ) : (
                <p className="text-xs text-slate-600 max-w-md">{ui.translator.voicePromptHint}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoListen}
                  onChange={(e) => setAutoListen(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
                />
                <span>{ui.translator.autoListen}</span>
              </label>

              <div
                className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5"
                role="group"
                aria-label="Audio playback speed"
              >
                <button
                  type="button"
                  onClick={() => setSpeechSpeed("normal")}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    speechSpeed === "normal"
                      ? "bg-emerald-700 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {ui.translator.speedNormal} (1.0×)
                </button>
                <button
                  type="button"
                  onClick={() => setSpeechSpeed("slow")}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    speechSpeed === "slow"
                      ? "bg-emerald-700 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {ui.translator.speedSlow} (0.85×)
                </button>
              </div>
            </div>
          </div>

          {voiceError && (
            <p className="mt-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              {voiceError}
            </p>
          )}
        </div>

        {/* Source & Translated Two-Column Workspace */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-100 pb-2 mb-3">
                <span className="font-medium text-slate-700">
                  {LANGUAGE_LABELS[sourceLang].native} · {LANGUAGE_LABELS[sourceLang].english}
                </span>
                {inputText && (
                  <button
                    type="button"
                    onClick={() => {
                      setInputText("");
                      setTranslatedText("");
                      setEngineUsed("");
                    }}
                    className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
              <textarea
                rows={4}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={ui.translator.inputPlaceholder}
                className="w-full rounded-lg border border-slate-300 p-3 text-sm leading-relaxed text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => void playVoiceOutput(inputText, sourceLang, "source")}
                disabled={!inputText.trim()}
                className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap disabled:opacity-50 ${
                  speakingSlot === "source" || audioLoadingSlot === "source"
                    ? "bg-amber-600 text-white hover:bg-amber-700"
                    : "border border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100"
                }`}
              >
                {audioLoadingSlot === "source" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : speakingSlot === "source" ? (
                  <Square className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
                <span>
                  {speakingSlot === "source" || audioLoadingSlot === "source"
                    ? ui.common.stopAudio
                    : ui.translator.listenOriginal}
                </span>
              </button>

              <button
                type="button"
                onClick={() => void runTranslate(inputText, sourceLang, targetLang, autoListen)}
                disabled={loading || !inputText.trim()}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Languages className="h-4 w-4" />}
                <span>{loading ? ui.common.translating : ui.translator.translateAction}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 border-b border-slate-200 pb-2">
                <span className="font-medium text-slate-700">
                  {ui.translator.resultLabel} · {LANGUAGE_LABELS[targetLang].native}
                </span>
                {engineLabel && (
                  <span className="text-[11px] text-slate-500">{engineLabel}</span>
                )}
              </div>
              <p className="mt-3 min-h-[104px] text-base leading-relaxed text-slate-900">
                {translatedText || "Speak above or click Translate Text to view and hear the localized advisory."}
              </p>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3">
              <button
                type="button"
                onClick={() =>
                  void playVoiceOutput(
                    translatedText || inputText,
                    translatedText ? targetLang : sourceLang,
                    "target"
                  )
                }
                disabled={!(translatedText || inputText).trim()}
                className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap disabled:opacity-50 ${
                  speakingSlot === "target" || audioLoadingSlot === "target"
                    ? "bg-amber-600 text-white hover:bg-amber-700"
                    : "bg-emerald-700 text-white hover:bg-emerald-800"
                }`}
              >
                {audioLoadingSlot === "target" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : speakingSlot === "target" ? (
                  <Square className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
                <span>
                  {speakingSlot === "target" || audioLoadingSlot === "target"
                    ? ui.common.stopAudio
                    : ui.translator.listenTranslation}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                disabled={!translatedText}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Recent Voice & Text Translations */}
        {history.length > 0 && (
          <div className="border-t border-slate-100 pt-4">
            <h2 className="mb-2.5 text-xs font-semibold text-slate-600">
              {ui.translator.recentHistory}
            </h2>
            <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
              {history.map((item) => {
                const isThisPlaying = speakingSlot === item.id || audioLoadingSlot === item.id;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-3 px-4 py-3 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-medium text-slate-700">
                          {LANGUAGE_LABELS[item.sourceLang].native} → {LANGUAGE_LABELS[item.targetLang].native}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{item.createdAt}</span>
                      </div>
                      <p className="text-xs text-slate-500 truncate">{item.sourceText}</p>
                      <p className="text-sm font-medium text-slate-900">{item.translatedText}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => void playVoiceOutput(item.translatedText, item.targetLang, item.id)}
                      className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isThisPlaying
                          ? "bg-amber-600 text-white hover:bg-amber-700"
                          : "border border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100"
                      }`}
                    >
                      {audioLoadingSlot === item.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : speakingSlot === item.id ? (
                        <Square className="h-3.5 w-3.5" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5 text-emerald-700" />
                      )}
                      <span>{isThisPlaying ? ui.common.stopAudio : ui.common.listen}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Quick Phrase Bank */}
        <div className="border-t border-slate-100 pt-4">
          <h2 className="mb-2.5 text-xs font-semibold text-slate-600">{ui.translator.quickPhrases}</h2>
          <div className="flex flex-wrap gap-2">
            {phraseSamples.map((phrase, idx) => {
              const display = phrase[sourceLang] || phrase.en;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setInputText(display);
                    void runTranslate(display, sourceLang, targetLang, autoListen);
                  }}
                  className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:border-emerald-400 hover:bg-emerald-50"
                >
                  {display}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
