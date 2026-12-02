import { useEffect, useState } from "react";
import { AlertTriangle, BookmarkPlus, CheckCircle2, Sprout } from "lucide-react";
import type { CropRecommendationResult, FarmRecord, FarmerProfile, LanguageCode } from "../types";
import { UI_TRANSLATIONS } from "../i18n/translations";
import { TranslateAndSpeakBar } from "./TranslateAndSpeakBar";

interface CropAdvisorModuleProps {
  activeLang: LanguageCode;
  profile: FarmerProfile;
  statesDistricts: Record<string, string[]>;
  soilTypes: string[];
  onSaveRecord: (record: Omit<FarmRecord, "id" | "createdAt">) => void;
}

export function CropAdvisorModule({
  activeLang,
  profile,
  statesDistricts,
  soilTypes,
  onSaveRecord,
}: CropAdvisorModuleProps) {
  const ui = UI_TRANSLATIONS[activeLang];
  const stateKeys = Object.keys(statesDistricts);

  const [season, setSeason] = useState<"Kharif" | "Rabi" | "Zaid">("Kharif");
  const [state, setState] = useState(profile.state || "Andhra Pradesh");
  const [district, setDistrict] = useState(profile.district || "Guntur");
  const [soilType, setSoilType] = useState(profile.soilType || "Black Cotton (Regur)");
  const [irrigation, setIrrigation] = useState<"Irrigated" | "Rainfed" | "Drip">("Irrigated");
  const [ph, setPh] = useState(6.8);
  const [nitrogen, setNitrogen] = useState(240);
  const [phosphorus, setPhosphorus] = useState(28);
  const [potassium, setPotassium] = useState(210);
  const [result, setResult] = useState<CropRecommendationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  const districts = statesDistricts[state] || ["Guntur"];

  async function runAdvisory() {
    setLoading(true);
    setSavedNotice(false);
    setErrorMsg("");
    try {
      const res = await fetch("/api/crop-recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          season,
          state,
          district,
          soilType,
          irrigation,
          ph,
          nitrogen,
          phosphorus,
          potassium,
          lang: activeLang,
        }),
      });
      if (!res.ok) {
        setErrorMsg(`Crop recommendation failed (HTTP ${res.status}). Ensure the backend server is running on port 3000.`);
        return;
      }
      const data: CropRecommendationResult = await res.json();
      setResult(data);
    } catch {
      setErrorMsg("Unable to reach /api/crop-recommend. Ensure the server is running via 'npm run dev' or 'python server.py'.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void runAdvisory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLang]);

  function handleSaveTop() {
    if (!result || result.recommendations.length === 0) return;
    const top = result.recommendations[0];
    onSaveRecord({
      category: "Crop Plan",
      title: `${top.name} (${result.season})`,
      cropOrContext: `${result.district}, ${result.state} · ${result.soilType}`,
      summary: top.fertilizerPlan.note,
    });
    setSavedNotice(true);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{ui.crops.heading}</h1>
        <p className="mt-1 text-sm text-slate-600">{ui.crops.subheading}</p>
      </div>

      {/* Form Panel */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{ui.common.season}</label>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
              {(["Kharif", "Rabi", "Zaid"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSeason(s)}
                  className={`h-8 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    season === s ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{ui.common.state}</label>
            <select
              value={state}
              onChange={(e) => {
                const nextState = e.target.value;
                setState(nextState);
                setDistrict((statesDistricts[nextState] || [""])[0]);
              }}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            >
              {stateKeys.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{ui.common.district}</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            >
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{ui.common.soilType}</label>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            >
              {soilTypes.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{ui.crops.irrigation}</label>
            <select
              value={irrigation}
              onChange={(e) => setIrrigation(e.target.value as "Irrigated" | "Rainfed" | "Drip")}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            >
              <option value="Irrigated">Irrigated</option>
              <option value="Rainfed">Rainfed</option>
              <option value="Drip">Drip Micro-Irrigation</option>
            </select>
          </div>
        </div>

        {/* Soil Health Card Sliders */}
        <div className="border-t border-slate-100 pt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 mb-1.5">
              <span>{ui.crops.phLabel}</span>
              <span className="font-mono-num font-semibold text-slate-900">{ph.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={4.5}
              max={9.0}
              step={0.1}
              value={ph}
              onChange={(e) => setPh(Number(e.target.value))}
              className="w-full accent-emerald-700"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{ui.crops.nLabel}</label>
            <input
              type="number"
              min={20}
              max={800}
              value={nitrogen}
              onChange={(e) => setNitrogen(Number(e.target.value))}
              className="h-10 w-full rounded-lg border border-slate-300 px-3 font-mono-num text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{ui.crops.pLabel}</label>
            <input
              type="number"
              min={5}
              max={200}
              value={phosphorus}
              onChange={(e) => setPhosphorus(Number(e.target.value))}
              className="h-10 w-full rounded-lg border border-slate-300 px-3 font-mono-num text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{ui.crops.kLabel}</label>
            <input
              type="number"
              min={20}
              max={700}
              value={potassium}
              onChange={(e) => setPotassium(Number(e.target.value))}
              className="h-10 w-full rounded-lg border border-slate-300 px-3 font-mono-num text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => void runAdvisory()}
            disabled={loading}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-5 text-sm font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
          >
            <Sprout className="h-4 w-4" />
            <span>{loading ? ui.common.loading : ui.crops.getRecommendations}</span>
          </button>

          {result && (
            <button
              type="button"
              onClick={handleSaveTop}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              {savedNotice ? <CheckCircle2 className="h-4 w-4 text-emerald-700" /> : <BookmarkPlus className="h-4 w-4 text-emerald-700" />}
              <span>{savedNotice ? ui.common.savedToast : ui.common.saveRecord}</span>
            </button>
          )}
        </div>

        {errorMsg && (
          <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-red-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 text-red-600 shrink-0" />
            <p className="text-xs font-medium">{errorMsg}</p>
          </div>
        )}
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">{ui.crops.soilSummary}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="rounded-lg bg-slate-50 p-3.5">
                <span className="text-xs text-slate-500">pH Reaction</span>
                <p className="mt-1 font-mono-num text-base font-semibold text-slate-900">
                  {result.soilProfile.ph} · {result.soilProfile.phStatus}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3.5">
                <span className="text-xs text-slate-500">Nitrogen (N)</span>
                <p className="mt-1 font-mono-num text-base font-semibold text-slate-900">
                  {result.soilProfile.nitrogenStatus}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3.5">
                <span className="text-xs text-slate-500">Phosphorus (P)</span>
                <p className="mt-1 font-mono-num text-base font-semibold text-slate-900">
                  {result.soilProfile.phosphorusStatus}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3.5">
                <span className="text-xs text-slate-500">Potassium (K)</span>
                <p className="mt-1 font-mono-num text-base font-semibold text-slate-900">
                  {result.soilProfile.potassiumStatus}
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-700">{result.soilProfile.phRemedy}</p>

            <TranslateAndSpeakBar
              sourceText="Check soil pH and NPK levels using your Soil Health Card before basal fertilizer application."
              initialTranslatedText={result.localizedSummary}
              activeLang={activeLang}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {result.recommendations.map((crop, index) => (
              <div key={crop.name} className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono-num font-semibold text-emerald-700">0{index + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span>{crop.durationDays}</span>
                    </div>
                    <h3 className="mt-1 text-base font-bold text-slate-900">{crop.name}</h3>
                  </div>
                  <span className="font-mono-num text-sm font-semibold text-emerald-800 shrink-0">
                    {crop.suitabilityScore}% match
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500">Expected Yield</span>
                    <p className="mt-0.5 font-mono-num font-semibold text-slate-900">{crop.yieldRange}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Water Need</span>
                    <p className="mt-0.5 font-medium text-slate-900">{crop.waterNeed}</p>
                  </div>
                </div>

                <p className="text-xs text-slate-600">{crop.mspNote}</p>

                <div className="rounded-lg bg-slate-50 p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                    <span>{ui.crops.fertilizerPlan}</span>
                    <span className="font-mono-num text-emerald-800">
                      Urea {crop.fertilizerPlan.perAcreBags.ureaKg} kg · DAP {crop.fertilizerPlan.perAcreBags.dapKg} kg · MOP {crop.fertilizerPlan.perAcreBags.mopKg} kg
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">{crop.fertilizerPlan.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
