import { useState } from "react";
import { Download, Trash2, CheckCircle2, UserCheck } from "lucide-react";
import type { FarmRecord, FarmerProfile, LanguageCode } from "../types";
import { LANGUAGE_LABELS, UI_TRANSLATIONS } from "../i18n/translations";

interface RecordsModuleProps {
  activeLang: LanguageCode;
  profile: FarmerProfile;
  statesDistricts: Record<string, string[]>;
  soilTypes: string[];
  records: FarmRecord[];
  onSaveProfile: (profile: FarmerProfile) => void;
  onDeleteRecord: (id: string) => void;
  onClearRecords: () => void;
}

export function RecordsModule({
  activeLang,
  profile,
  statesDistricts,
  soilTypes,
  records,
  onSaveProfile,
  onDeleteRecord,
  onClearRecords,
}: RecordsModuleProps) {
  const ui = UI_TRANSLATIONS[activeLang];
  const stateList = Object.keys(statesDistricts);

  const [draft, setDraft] = useState<FarmerProfile>(profile);
  const [savedOk, setSavedOk] = useState(false);
  const [filterCat, setFilterCat] = useState<string>("All");

  const districts = statesDistricts[draft.state] || ["Guntur"];

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    onSaveProfile(draft);
    setSavedOk(true);
    setTimeout(() => setSavedOk(false), 2000);
  }

  function handleExportCsv() {
    const header = ["Date", "Category", "Title", "Context", "Summary"];
    const rows = records.map((r) => [
      new Date(r.createdAt).toISOString(),
      r.category,
      r.title,
      r.cropOrContext,
      r.summary,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `agrovision-farm-records-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const filteredRecords =
    filterCat === "All" ? records : records.filter((r) => r.category === filterCat);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{ui.records.heading}</h1>
        <p className="mt-1 text-sm text-slate-600">{ui.records.subheading}</p>
      </div>

      {/* Farmer Profile Form */}
      <form onSubmit={handleSaveProfile} className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <UserCheck className="h-4 w-4 text-emerald-700" />
          <h2 className="text-base font-semibold text-slate-900">{ui.records.profileTitle}</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              {ui.records.farmerName}
            </label>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{ui.common.state}</label>
            <select
              value={draft.state}
              onChange={(e) => {
                const nextState = e.target.value;
                setDraft({
                  ...draft,
                  state: nextState,
                  district: (statesDistricts[nextState] || ["Guntur"])[0],
                });
              }}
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
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{ui.common.district}</label>
            <select
              value={draft.district}
              onChange={(e) => setDraft({ ...draft, district: e.target.value })}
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
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              {ui.schemes.landAcres}
            </label>
            <input
              type="number"
              min={0.5}
              max={200}
              step={0.5}
              value={draft.landAcres}
              onChange={(e) => setDraft({ ...draft, landAcres: Number(e.target.value) })}
              className="h-10 w-full rounded-lg border border-slate-300 px-3 font-mono-num text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              {ui.records.primaryCrop}
            </label>
            <input
              type="text"
              value={draft.primaryCrop}
              onChange={(e) => setDraft({ ...draft, primaryCrop: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              {ui.common.soilType}
            </label>
            <select
              value={draft.soilType}
              onChange={(e) => setDraft({ ...draft, soilType: e.target.value })}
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
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Preferred Language</label>
            <select
              value={draft.preferredLang}
              onChange={(e) => setDraft({ ...draft, preferredLang: e.target.value as LanguageCode })}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
            >
              {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_LABELS[code].native} ({LANGUAGE_LABELS[code].english})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-5 text-sm font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
          >
            {savedOk && <CheckCircle2 className="h-4 w-4" />}
            <span>{savedOk ? "Profile Saved" : ui.records.saveProfile}</span>
          </button>
        </div>
      </form>

      {/* Saved Inspection Records */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <h2 className="text-base font-semibold text-slate-900">{ui.records.historyTitle}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {["All", "Disease", "Pest", "Crop Plan", "Scheme"].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  className={`h-7 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    filterCat === cat ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={records.length === 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{ui.common.exportCsv}</span>
            </button>

            <button
              type="button"
              onClick={onClearRecords}
              disabled={records.length === 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{ui.common.clearAll}</span>
            </button>
          </div>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-slate-500">{ui.records.emptyHistory}</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredRecords.map((rec) => (
              <div key={rec.id} className="flex items-start justify-between gap-4 py-3.5">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-emerald-800">{rec.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{rec.cropOrContext}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{new Date(rec.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{rec.title}</p>
                  <p className="text-xs text-slate-600">{rec.summary}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteRecord(rec.id)}
                  aria-label="Delete record"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-red-600 shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
