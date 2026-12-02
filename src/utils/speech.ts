import type { LanguageCode } from "../types";

export const SPEECH_LOCALE_MAP: Record<LanguageCode, string> = {
  en: "en-IN",
  te: "te-IN",
  kn: "kn-IN",
  hi: "hi-IN",
  ml: "ml-IN",
  ta: "ta-IN",
};

export type SpeechSpeed = "slow" | "normal";

export interface SpeakOptions {
  speed?: SpeechSpeed;
  onStart?: () => void;
  onEnd?: () => void;
  signal?: AbortSignal;
}

export interface SpeakOutcome {
  ok: boolean;
  mode: "gemini_tts" | "browser_tts" | "cancelled" | "unavailable";
}

let activeAudioEl: HTMLAudioElement | null = null;
let activePlayId = 0;
const ttsBlobUrlCache = new Map<string, string>();

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || "audio/wav" });
  return URL.createObjectURL(blob);
}

export function stopSpeaking(): void {
  activePlayId += 1;
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // Ignore audio pause errors
    }
    activeAudioEl = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function speakViaBrowser(
  text: string,
  lang: LanguageCode,
  speed: SpeechSpeed,
  playId: number,
  onStart?: () => void,
  onEnd?: () => void
): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) {
    onEnd?.();
    return false;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const locale = SPEECH_LOCALE_MAP[lang] || "en-IN";
  utterance.lang = locale;
  utterance.rate = speed === "slow" ? 0.82 : 0.96;

  const voices = window.speechSynthesis.getVoices();
  const exactVoice =
    voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase()));
  if (exactVoice) {
    utterance.voice = exactVoice;
  }

  let ended = false;
  const finish = () => {
    if (ended) return;
    ended = true;
    if (playId === activePlayId) {
      onEnd?.();
    }
  };

  utterance.onstart = () => {
    if (playId === activePlayId) onStart?.();
  };
  utterance.onend = finish;
  utterance.onerror = finish;
  onStart?.();
  window.speechSynthesis.speak(utterance);
  return true;
}

export function speakText(
  text: string,
  lang: LanguageCode,
  onEnd?: () => void
): boolean {
  const playId = ++activePlayId;
  stopSpeaking();
  activePlayId = playId;
  return speakViaBrowser(text, lang, "normal", playId, undefined, onEnd);
}

export async function speakTextAsync(
  text: string,
  lang: LanguageCode,
  options: SpeakOptions = {}
): Promise<SpeakOutcome> {
  const cleaned = text.trim();
  const speed: SpeechSpeed = options.speed || "normal";
  if (!cleaned) {
    options.onEnd?.();
    return { ok: false, mode: "unavailable" };
  }

  stopSpeaking();
  const playId = activePlayId;
  const cacheKey = `${lang}:${speed}:${cleaned}`;

  try {
    let audioUrl = ttsBlobUrlCache.get(cacheKey);
    if (!audioUrl) {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: cleaned, lang, speed }),
        signal: options.signal,
      });

      if (playId !== activePlayId) {
        return { ok: false, mode: "cancelled" };
      }

      if (res.ok) {
        const data = await res.json();
        if (data?.audioBase64) {
          audioUrl = base64ToBlobUrl(data.audioBase64, data.mimeType || "audio/wav");
          if (ttsBlobUrlCache.size > 40) {
            const firstKey = ttsBlobUrlCache.keys().next().value;
            if (firstKey) {
              const oldUrl = ttsBlobUrlCache.get(firstKey);
              if (oldUrl) URL.revokeObjectURL(oldUrl);
              ttsBlobUrlCache.delete(firstKey);
            }
          }
          ttsBlobUrlCache.set(cacheKey, audioUrl);
        }
      }
    }

    if (playId !== activePlayId) {
      return { ok: false, mode: "cancelled" };
    }

    if (audioUrl) {
      const audio = new Audio(audioUrl);
      activeAudioEl = audio;
      audio.onended = () => {
        if (activeAudioEl === audio) activeAudioEl = null;
        if (playId === activePlayId) options.onEnd?.();
      };
      audio.onerror = () => {
        if (activeAudioEl === audio) activeAudioEl = null;
        if (playId === activePlayId) options.onEnd?.();
      };
      options.onStart?.();
      await audio.play();
      return { ok: true, mode: "gemini_tts" };
    }
  } catch {
    if (playId !== activePlayId) {
      return { ok: false, mode: "cancelled" };
    }
    // Fall back to browser speech synthesis
  }

  const started = speakViaBrowser(cleaned, lang, speed, playId, options.onStart, options.onEnd);
  return { ok: started, mode: started ? "browser_tts" : "unavailable" };
}

export function pickSupportedAudioMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "audio/webm";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return "audio/webm";
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = typeof reader.result === "string" ? reader.result : "";
      const comma = res.indexOf(",");
      resolve(comma >= 0 ? res.slice(comma + 1) : res);
    };
    reader.onerror = () => reject(new Error("Failed to read recorded audio."));
    reader.readAsDataURL(blob);
  });
}
