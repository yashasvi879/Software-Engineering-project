import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, MicOff, Send, Square, Volume2, X } from "lucide-react";
import type { LanguageCode, ModuleId } from "../types";
import { LANGUAGE_LABELS, UI_TRANSLATIONS } from "../i18n/translations";
import {
  blobToBase64,
  pickSupportedAudioMimeType,
  SPEECH_LOCALE_MAP,
  speakTextAsync,
  stopSpeaking,
} from "../utils/speech";

interface VoiceAssistantModalProps {
  open: boolean;
  onClose: () => void;
  activeLang: LanguageCode;
  onNavigate: (module: ModuleId) => void;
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
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

const SAMPLE_PROMPTS: Record<LanguageCode, string[]> = {
  en: [
    "Check rice blast leaf disease",
    "Show Fall Armyworm pest IPM",
    "Kharif soil crop recommendation",
    "Check PM-KISAN scheme eligibility",
    "Today safe spraying weather",
    "Open voice translator",
  ],
  te: [
    "వరి అగ్గి తెగులు చూపించు",
    "పంట పురుగుల IPM చూపించు",
    "ఖరీఫ్ పంట సలహా",
    "పీఎం-కిసాన్ పథకాలు",
    "అనువాదం తెరవండి",
  ],
  kn: [
    "ಭತ್ತದ ಬೆಂಕಿ ರೋಗ ತೋರಿಸು",
    "ಕೀಟ ನಿಯಂತ್ರಣ ತೋರಿಸು",
    "ಮುಂಗಾರು ಬೆಳೆ ಸಲಹೆ",
    "ಪಿಎಂ-ಕಿಸಾನ್ ಯೋಜನೆ",
  ],
  hi: [
    "धान का झोंका रोग दिखाएं",
    "कीट प्रबंधन दिखाएं",
    "खरीफ फसल सलाह",
    "पीएम-किसान योजना खोलें",
  ],
  ml: [
    "നെല്ലിലെ കുലവാട്ടം കാണിക്കുക",
    "കീട നിയന്ത്രണം കാണിക്കുക",
    "ഖരീഫ് വിള ഉപദേശം",
    "പി.എം-കിസാൻ പദ്ധതികൾ",
  ],
  ta: [
    "நெல் குலைநோய் காட்டு",
    "பூச்சி மேலாண்மை காட்டு",
    "காரீப் பயிர் ஆலோசனை",
    "பி.எம்-கிசான் திட்டம்",
  ],
};

export function VoiceAssistantModal({
  open,
  onClose,
  activeLang,
  onNavigate,
  voiceCapabilities,
}: VoiceAssistantModalProps) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [reply, setReply] = useState("");
  const [targetModule, setTargetModule] = useState<ModuleId | null>(null);
  const [errorNote, setErrorNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const ui = UI_TRANSLATIONS[activeLang];

  function stopMicCapture() {
    recognitionRef.current?.stop();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    setListening(false);
  }

  useEffect(() => {
    if (!open) {
      stopMicCapture();
      stopSpeaking();
      setSpeaking(false);
    }
  }, [open]);

  if (!open) return null;

  async function playReplyAudio(text: string) {
    if (!text.trim()) return;
    setSpeaking(true);
    const outcome = await speakTextAsync(text, activeLang, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
    if (!outcome.ok) setSpeaking(false);
  }

  async function submitVoiceQuery(text: string, audioBlob?: Blob, mimeType?: string) {
    const query = text.trim();
    if (!query && !audioBlob) return;
    setBusy(true);
    setErrorNote("");
    try {
      const payload: Record<string, string> = { lang: activeLang };
      if (audioBlob) {
        payload.audioBase64 = await blobToBase64(audioBlob);
        payload.mimeType = mimeType || "audio/webm";
      } else {
        payload.transcript = query;
      }
      const res = await fetch("/api/voice-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorNote(data?.error || "Unable to process voice command.");
        return;
      }
      if (data.transcript) setTranscript(data.transcript);
      const replyText = data.spokenReply || data.replyEn || "";
      setReply(replyText);
      const mod = data.targetModule as ModuleId;
      setTargetModule(mod);
      void playReplyAudio(replyText);
      if (mod && mod !== "dashboard") {
        onNavigate(mod);
      }
    } catch {
      setErrorNote("Unable to reach Agrovision voice router.");
    } finally {
      setBusy(false);
    }
  }

  function startBrowserRecognition() {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorNote("Browser SpeechRecognition is unavailable here. Type a command or tap a quick prompt below.");
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = SPEECH_LOCALE_MAP[activeLang] || "en-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const text = event.results?.[0]?.[0]?.transcript || "";
        setTranscript(text);
        setListening(false);
        void submitVoiceQuery(text);
      };
      recognition.onerror = (event) => {
        setListening(false);
        setErrorNote(`Microphone status: ${event.error}. You can also type your query below.`);
      };
      recognition.onend = () => {
        setListening(false);
      };
      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      setErrorNote("Could not access microphone. Use the text input below.");
    }
  }

  async function handleStartMic() {
    setErrorNote("");
    stopSpeaking();
    setSpeaking(false);

    if (listening) {
      stopMicCapture();
      return;
    }

    const canRecord =
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== "undefined";

    if (voiceCapabilities?.serverTranscribe && canRecord) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        const mimeType = pickSupportedAudioMimeType();
        const recorder = new MediaRecorder(stream, { mimeType });
        chunksRef.current = [];

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
        };
        recorder.onstop = () => {
          const blob = new Blob(chunksRef.current, { type: mimeType });
          chunksRef.current = [];
          if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach((t) => t.stop());
            mediaStreamRef.current = null;
          }
          setListening(false);
          if (blob.size > 0) {
            void submitVoiceQuery("", blob, mimeType);
          }
        };

        mediaRecorderRef.current = recorder;
        setListening(true);
        recorder.start();
        return;
      } catch {
        setListening(false);
      }
    }

    startBrowserRecognition();
  }

  const samples = SAMPLE_PROMPTS[activeLang] || SAMPLE_PROMPTS.en;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={ui.voiceAssistant}
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{ui.voiceAssistant}</h2>
            <p className="text-xs text-slate-500">
              {LANGUAGE_LABELS[activeLang].native} · {SPEECH_LOCALE_MAP[activeLang]}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.common.close}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void handleStartMic()}
              disabled={busy}
              className={`inline-flex h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                listening
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-emerald-700 text-white hover:bg-emerald-800"
              } disabled:opacity-60`}
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : listening ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
              <span>{listening ? "Listening... Tap to Stop" : "Tap & Speak"}</span>
            </button>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submitVoiceQuery(transcript);
              }}
              className="flex flex-1 items-center gap-2"
            >
              <input
                type="text"
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Or type voice command..."
                className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
              />
              <button
                type="submit"
                disabled={busy || !transcript.trim()}
                aria-label="Send voice command"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100 disabled:opacity-50 shrink-0"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>

          {errorNote && (
            <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              {errorNote}
            </p>
          )}

          <div>
            <p className="mb-2 text-xs font-medium text-slate-500">Quick Voice Queries</p>
            <div className="flex flex-wrap gap-2">
              {samples.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setTranscript(sample);
                    void submitVoiceQuery(sample);
                  }}
                  className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {reply && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-emerald-800">
                  {targetModule ? `Navigated to ${ui.nav[targetModule]}` : ui.voiceAssistant}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (speaking) {
                      stopSpeaking();
                      setSpeaking(false);
                    } else {
                      void playReplyAudio(reply);
                    }
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 hover:underline"
                >
                  {speaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  <span>{speaking ? ui.common.stopAudio : ui.common.listen}</span>
                </button>
              </div>
              <p className="mt-1.5 text-sm text-slate-800">{reply}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
