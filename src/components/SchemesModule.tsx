import { useEffect, useState } from "react";
import { BookmarkPlus, CheckCircle2, ExternalLink, Landmark } from "lucide-react";
import type { FarmRecord, FarmerProfile, LanguageCode, SchemeAdvisoryResult } from "../types";
import { UI_TRANSLATIONS } from "../i18n/translations";
import { TranslateAndSpeakBar } from "./TranslateAndSpeakBar";

interface SchemesModuleProps {
  activeLang: LanguageCode;
  profile: FarmerProfile;
  statesDistricts: Record<string, string[]>;
  onSaveRecord: (record: Omit<FarmRecord, "id" | "createdAt">) => void;
}

export function SchemesModule({
  activeLang,
  profile,
  statesDistricts,
  onSaveRecord,
}: SchemesModuleProps) {
  const ui = UI_TRANSLATIONS[activeLang];
  const stateList = Object.keys(statesDistricts);

  const [state, setState] = useState(profile.state || "Andhra Pradesh");
  const [landAcres, setLandAcres] = useState(profile.landAcres || 2.5);
  const [farmerCategory, setFarmerCategory] = useState("Small & Marginal");
  const [cropCategory, setCropCategory] = useState("Foodgrains / Cereals");
  const [hasKcc, setHasKcc] = useState(false);
  const [hasSoilCard, setHasSoilCard] = useState(true);
  const [irrigationInterest, setIrrigationInterest] = useState(true);
  const [result, setResult] = useState<SchemeAdvisoryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  async function evaluate() {
    setLoading(true);
    setSavedNotice(false);
    try {
      const res = await fetch("/api/scheme-advisory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          state,
          landAcres,
          farmerCategory,
          cropCategory,
          hasKcc,
          hasSoilCard,
          irrigationInterest,
          lang: activeLang,
        }),
      });
      if (res.ok) {
        const data: SchemeAdvisoryResult = await res.json();
        setResult(data);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void evaluate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLang]);

  function handleSave() {
    if (!result) return;
    onSaveRecord({
      category: "Scheme",
      title: `${result.eligibleCount} Schemes Matched (${result.state})`,
      cropOrContext: `${result.landAcres} acres · ${result.farmerCategory}`,
      summary: result.schemes.slice(0, 3).map((s) => s.name).join("; "),
    });
    setSavedNotice(true);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{ui.schemes.heading}</h1>
        <p className="mt-1 text-sm text-slate-600">{ui.schemes.subheading}</p>
      </div>

      {/* Input Panel */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{ui.common.state}</label>
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            >
              {stateList.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{ui.schemes.landAcres}</label>
            <input
              type="number"
              min={0.1}
              max={100}
              step={0.5}
              value={landAcres}
              onChange={(e) => setLandAcres(Number(e.target.value))}
              className="h-10 w-full rounded-lg border border-slate-300 px-3 font-mono-num text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{ui.schemes.farmerCategory}</label>
            <select
              value={farmerCategory}
              onChange={(e) => setFarmerCategory(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            >
              <option value="Small & Marginal">Small & Marginal (up to 5 acres)</option>
              <option value="Medium">Medium (5 - 25 acres)</option>
              <option value="Large">Large (&gt; 25 acres)</option>
              <option value="Tenant">Tenant / Sharecropper</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{ui.schemes.cropCategory}</label>
            <select
              value={cropCategory}
              onChange={(e) => setCropCategory(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            >
              <option value="Foodgrains / Cereals">Foodgrains / Cereals / Pulses</option>
              <option value="Commercial / Cotton">Commercial (Cotton / Sugarcane)</option>
              <option value="Horticulture / Vegetables">Horticulture / Vegetables / Spices</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 border-t border-slate-100 pt-4 text-sm text-slate-700">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={hasKcc}
              onChange={(e) => setHasKcc(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-emerald-700"
            />
            <span>{ui.schemes.hasKcc}</span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={hasSoilCard}
              onChange={(e) => setHasSoilCard(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-emerald-700"
            />
            <span>{ui.schemes.hasSoilCard}</span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={irrigationInterest}
              onChange={(e) => setIrrigationInterest(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-emerald-700"
            />
            <span>{ui.schemes.dripInterest}</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => void evaluate()}
            disabled={loading}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-5 text-sm font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
          >
            <Landmark className="h-4 w-4" />
            <span>{loading ? ui.common.loading : ui.schemes.checkEligibility}</span>
          </button>

          {result && (
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              {savedNotice ? <CheckCircle2 className="h-4 w-4 text-emerald-700" /> : <BookmarkPlus className="h-4 w-4 text-emerald-700" />}
              <span>{savedNotice ? ui.common.savedToast : ui.common.saveRecord}</span>
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          <TranslateAndSpeakBar
            sourceText="Check eligibility for PM-KISAN and crop insurance under PMFBY before the season deadline."
            initialTranslatedText={result.localizedSummary}
            activeLang={activeLang}
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {result.schemes.map((scheme) => {
              const ineligible = scheme.eligibility.toLowerCase().includes("ineligible");
              return (
                <article key={scheme.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-500">{scheme.level}</span>
                      <span
                        className={`font-semibold ${
                          ineligible ? "text-red-700" : "text-emerald-700"
                        }`}
                      >
                        {scheme.eligibility}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900">{scheme.name}</h3>
                    <p className="text-sm font-medium text-slate-800">{scheme.estimatedBenefit}</p>
                    <p className="text-xs text-slate-600">{scheme.actionTip}</p>
                  </div>

                  <div className="border-t border-slate-100 pt-3 space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-700">{ui.schemes.documentsRequired}</p>
                      <ul className="mt-1 space-y-1 text-xs text-slate-600 list-disc pl-4">
                        {scheme.documents.map((doc) => (
                          <li key={doc}>{doc}</li>
                        ))}
                      </ul>
                    </div>

                    <a
                      href={scheme.portal}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      <span>{ui.common.openPortal}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
