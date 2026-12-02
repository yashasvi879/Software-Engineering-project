import {
  Bug,
  CloudSun,
  Landmark,
  Languages,
  Leaf,
  Sprout,
  ArrowRight,
  ClipboardList,
  Droplets,
  Wind,
  Thermometer,
} from "lucide-react";
import type { FarmRecord, FarmerProfile, LanguageCode, ModuleId, WeatherRadarResult } from "../types";
import { UI_TRANSLATIONS } from "../i18n/translations";

interface DashboardModuleProps {
  activeLang: LanguageCode;
  profile: FarmerProfile;
  weather: WeatherRadarResult | null;
  records: FarmRecord[];
  onNavigate: (module: ModuleId) => void;
}

export function DashboardModule({
  activeLang,
  profile,
  weather,
  records,
  onNavigate,
}: DashboardModuleProps) {
  const ui = UI_TRANSLATIONS[activeLang];

  const tools: Array<{
    id: ModuleId;
    title: string;
    desc: string;
    icon: typeof Leaf;
  }> = [
    {
      id: "disease",
      title: ui.nav.disease,
      desc: "Leaf scan, PlantVillage samples, CIBRC fungicides",
      icon: Leaf,
    },
    {
      id: "pest",
      title: ui.nav.pest,
      desc: "Fall Armyworm, Pink Bollworm, BPH, Whitefly IPM",
      icon: Bug,
    },
    {
      id: "crops",
      title: ui.nav.crops,
      desc: "Kharif/Rabi/Zaid & Soil Health Card NPK doses",
      icon: Sprout,
    },
    {
      id: "schemes",
      title: ui.nav.schemes,
      desc: "PM-KISAN, PMFBY, PMKSY Drip, KUSUM, State portals",
      icon: Landmark,
    },
    {
      id: "weather",
      title: ui.nav.weather,
      desc: "Open-Meteo forecast, fungal risk & spray timing",
      icon: CloudSun,
    },
    {
      id: "translator",
      title: ui.nav.translator,
      desc: "Voice-to-translate & listen in English, Telugu, Kannada, Hindi, Malayalam & Tamil",
      icon: Languages,
    },
  ];

  const safeWindow = weather?.radar.sprayWindows.find((w) => w.status === "Safe");

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <span>{profile.state}</span>
              <span aria-hidden="true">·</span>
              <span>{profile.district}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{profile.landAcres} acres</span>
              <span aria-hidden="true">·</span>
              <span>{profile.primaryCrop}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {ui.dashboard.heading}
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">{ui.dashboard.subheading}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate("disease")}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0"
            >
              <Leaf className="h-4 w-4" />
              <span>{ui.nav.disease}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("crops")}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Sprout className="h-4 w-4 text-emerald-700" />
              <span>{ui.nav.crops}</span>
            </button>
          </div>
        </div>

        <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
          {ui.dashboard.voiceHint}
        </p>
      </section>

      {/* Local Weather & Spraying Summary Strip */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">{ui.dashboard.fieldWeather}</h2>
            <p className="text-xs text-slate-500">
              {weather ? `${weather.district}, ${weather.state}` : `${profile.district}, ${profile.state}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("weather")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
          >
            <span>{ui.nav.weather}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {weather ? (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Thermometer className="h-3.5 w-3.5 text-slate-600" />
                <span>Temperature</span>
              </div>
              <p className="mt-1 font-mono-num text-2xl font-semibold text-slate-900">
                {weather.current.temperatureC}°C
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Droplets className="h-3.5 w-3.5 text-slate-600" />
                <span>Humidity / Rain Prob</span>
              </div>
              <p className="mt-1 font-mono-num text-2xl font-semibold text-slate-900">
                {weather.current.humidityPct}% · {weather.current.rainProbPct}%
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Wind className="h-3.5 w-3.5 text-slate-600" />
                <span>Wind & Fungal Risk</span>
              </div>
              <p className="mt-1 font-mono-num text-lg font-semibold text-slate-900">
                {weather.current.windKmh} km/h · {weather.radar.fungalRisk.level}
              </p>
            </div>

            <div className="rounded-lg bg-emerald-50/70 p-4">
              <span className="text-xs font-medium text-emerald-800">Recommended Spray Window</span>
              <p className="mt-1 font-mono-num text-sm font-semibold text-slate-900">
                {safeWindow ? safeWindow.window : "Hold Spraying Today"}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="h-20 animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        )}
      </section>

      {/* Core Modules Grid */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900">{ui.dashboard.quickTools}</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate(tool.id)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-emerald-600"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-700" />
                </div>
                <div className="mt-4">
                  <h3 className="text-sm font-semibold text-slate-900">{tool.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{tool.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Farm Records */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-emerald-700" />
            <h2 className="text-base font-semibold text-slate-900">{ui.dashboard.recentLogs}</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("records")}
            className="text-xs font-semibold text-emerald-700 hover:underline whitespace-nowrap"
          >
            {ui.nav.records}
          </button>
        </div>

        {records.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-slate-500">{ui.dashboard.noLogs}</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {records.slice(0, 4).map((rec) => (
              <div key={rec.id} className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">{rec.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{rec.cropOrContext}</span>
                  </div>
                  <p className="mt-0.5 text-sm font-medium text-slate-900">{rec.title}</p>
                </div>
                <span className="font-mono-num text-xs text-slate-500 shrink-0">
                  {new Date(rec.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
