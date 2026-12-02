import { useEffect, useState } from "react";
import { AlertTriangle, Bug, BookmarkPlus, CheckCircle2, Search } from "lucide-react";
import type { FarmRecord, LanguageCode, PestResult } from "../types";
import { UI_TRANSLATIONS } from "../i18n/translations";
import { TranslateAndSpeakBar } from "./TranslateAndSpeakBar";

interface PestModuleProps {
  activeLang: LanguageCode;
  onSaveRecord: (record: Omit<FarmRecord, "id" | "createdAt">) => void;
}

const MAJOR_PESTS = [
  {
    id: "fall_armyworm",
    name: "Fall Armyworm",
    crops: "Maize, Sorghum, Sugarcane",
    image: "/src/assets/images/pest_fall_armyworm_1796131215125.jpg",
  },
  {
    id: "pink_bollworm",
    name: "Pink Bollworm",
    crops: "Cotton, Okra",
    image: null,
  },
  {
    id: "brown_planthopper",
    name: "Brown Planthopper",
    crops: "Rice (Paddy)",
    image: null,
  },
  {
    id: "whitefly",
    name: "Whitefly",
    crops: "Cotton, Tomato, Chilli",
    image: null,
  },
];

function PestIllustration({ pestId }: { pestId: string }) {
  return (
    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-slate-50 border-b border-slate-200 p-4">
      <svg viewBox="0 0 120 80" className="h-16 w-24 text-emerald-700" fill="none" aria-hidden="true">
        <ellipse cx="60" cy="40" rx="22" ry="12" stroke="currentColor" strokeWidth="2.5" fill="#ecfdf5" />
        <circle cx="36" cy="40" r="7" stroke="currentColor" strokeWidth="2.5" fill="#d1fae5" />
        <path d="M29 36 L18 28 M29 44 L18 52" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M48 29 L44 18 M60 28 L60 16 M72 29 L76 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M48 51 L44 62 M60 52 L60 64 M72 51 L76 62" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="mt-1 font-mono-num text-[11px] text-slate-500 uppercase tracking-wide">
        {pestId.replace("_", " ")}
      </span>
    </div>
  );
}

export function PestModule({ activeLang, onSaveRecord }: PestModuleProps) {
  const ui = UI_TRANSLATIONS[activeLang];
  const [selectedPestId, setSelectedPestId] = useState("fall_armyworm");
  const [symptomText, setSymptomText] = useState("");
  const [result, setResult] = useState<PestResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  async function fetchPest(pestId?: string, textOverride?: string) {
    setLoading(true);
    setSavedNotice(false);
    setErrorMsg("");
    try {
      const res = await fetch("/api/pest-detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pestId: pestId ?? selectedPestId,
          symptomText: textOverride ?? symptomText,
          lang: activeLang,
        }),
      });
      if (!res.ok) {
        setErrorMsg(`Pest analysis failed (HTTP ${res.status}). Ensure the backend server is running on port 3000.`);
        return;
      }
      const data: PestResult = await res.json();
      setResult(data);
      setSelectedPestId(data.id);
    } catch {
      setErrorMsg("Unable to reach /api/pest-detect. Ensure the server is running via 'npm run dev' or 'python server.py'.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchPest("fall_armyworm", "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLang]);

  function handleSave() {
    if (!result) return;
    onSaveRecord({
      category: "Pest",
      title: result.pestName,
      cropOrContext: result.primaryCrops.join(", "),
      summary: result.tiers.biological[0] || result.tiers.chemicalCibrc[0],
    });
    setSavedNotice(true);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{ui.pest.heading}</h1>
        <p className="mt-1 text-sm text-slate-600">{ui.pest.subheading}</p>
      </div>

      {/* Pest Cards & Search */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              {ui.pest.symptomInput}
            </label>
            <input
              type="text"
              value={symptomText}
              onChange={(e) => setSymptomText(e.target.value)}
              placeholder="e.g., Rosetted cotton flowers, hopperburn in paddy, sticky whitefly leaves..."
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
            />
          </div>
          <button
            type="button"
            onClick={() => void fetchPest("", symptomText)}
            disabled={loading}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800 whitespace-nowrap shrink-0"
          >
            <Search className="h-4 w-4" />
            <span>{ui.common.analyze}</span>
          </button>
        </div>

        <div>
          <h2 className="mb-3 text-xs font-semibold text-slate-600">{ui.pest.selectPest}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {MAJOR_PESTS.map((p) => {
              const active = selectedPestId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSymptomText("");
                    void fetchPest(p.id, "");
                  }}
                  className={`overflow-hidden rounded-lg border text-left transition-colors ${
                    active ? "border-emerald-700 bg-emerald-50/50" : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  {p.image && !imgFailed ? (
                    <img
                      src={p.image}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  ) : (
                    <PestIllustration pestId={p.id} />
                  )}
                  <div className="p-3">
                    <p className="text-sm font-semibold text-slate-900">{p.name}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{p.crops}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-red-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 text-red-600 shrink-0" />
            <p className="text-xs font-medium">{errorMsg}</p>
          </div>
        )}
      </div>

      {/* 4-Tier IPM Output */}
      {result && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="italic">{result.scientificName}</span>
                <span aria-hidden="true">·</span>
                <span>{result.primaryCrops.join(", ")}</span>
              </div>
              <h2 className="mt-1 text-xl font-bold text-slate-900">{result.pestName}</h2>
              <p className="mt-2 text-sm text-slate-700">{result.identificationCue}</p>
            </div>

            <button
              type="button"
              onClick={handleSave}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {savedNotice ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
              ) : (
                <BookmarkPlus className="h-3.5 w-3.5 text-emerald-700" />
              )}
              <span>{savedNotice ? ui.common.savedToast : ui.common.saveRecord}</span>
            </button>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
              <Bug className="h-4 w-4" />
              <span>{ui.pest.etlLabel}</span>
            </div>
            <p className="mt-1 text-sm text-amber-950">{result.etl}</p>
          </div>

          <TranslateAndSpeakBar
            sourceText={result.summaryEn}
            initialTranslatedText={result.localizedSummary}
            activeLang={activeLang}
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-4 space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">{ui.pest.tierCultural}</h3>
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                {result.tiers.cultural.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-slate-200 p-4 space-y-2">
              <h3 className="text-sm font-semibold text-emerald-800">{ui.pest.tierBiological}</h3>
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                {result.tiers.biological.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-slate-200 p-4 space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">{ui.pest.tierChemical}</h3>
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                {result.tiers.chemicalCibrc.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-slate-200 p-4 space-y-2">
              <h3 className="text-sm font-semibold text-amber-900">{ui.pest.tierPpe}</h3>
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                {result.tiers.ppeAndSafety.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
