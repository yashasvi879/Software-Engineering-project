import { useEffect, useState } from "react";
import { CloudSun, RefreshCw, ShieldAlert, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import type { FarmerProfile, LanguageCode, WeatherRadarResult } from "../types";
import { UI_TRANSLATIONS } from "../i18n/translations";
import { TranslateAndSpeakBar } from "./TranslateAndSpeakBar";

interface WeatherModuleProps {
  activeLang: LanguageCode;
  profile: FarmerProfile;
  statesDistricts: Record<string, string[]>;
  onWeatherUpdated: (weather: WeatherRadarResult) => void;
}

export function WeatherModule({
  activeLang,
  profile,
  statesDistricts,
  onWeatherUpdated,
}: WeatherModuleProps) {
  const ui = UI_TRANSLATIONS[activeLang];
  const stateKeys = Object.keys(statesDistricts);

  const [state, setState] = useState(profile.state || "Andhra Pradesh");
  const [district, setDistrict] = useState(profile.district || "Guntur");
  const [weather, setWeather] = useState<WeatherRadarResult | null>(null);
  const [loading, setLoading] = useState(false);

  const districts = statesDistricts[state] || ["Guntur"];

  async function fetchWeather(st = state, dist = district) {
    setLoading(true);
    try {
      const res = await fetch("/api/weather", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state: st, district: dist, lang: activeLang }),
      });
      if (res.ok) {
        const data: WeatherRadarResult = await res.json();
        setWeather(data);
        onWeatherUpdated(data);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchWeather(state, district);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLang]);

  function riskBadgeText(level: string) {
    if (level === "High") return "text-red-700";
    if (level === "Moderate") return "text-amber-700";
    return "text-emerald-700";
  }

  function riskBarColor(level: string) {
    if (level === "High") return "bg-red-600";
    if (level === "Moderate") return "bg-amber-500";
    return "bg-emerald-600";
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{ui.weather.heading}</h1>
        <p className="mt-1 text-sm text-slate-600">{ui.weather.subheading}</p>
      </div>

      {/* Location Selector */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-600 mb-1.5">{ui.common.state}</label>
            <select
              value={state}
              onChange={(e) => {
                const nextState = e.target.value;
                const firstDist = (statesDistricts[nextState] || ["Guntur"])[0];
                setState(nextState);
                setDistrict(firstDist);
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

          <div className="flex-1">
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

          <button
            type="button"
            onClick={() => void fetchWeather()}
            disabled={loading}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            <span>{ui.common.refresh}</span>
          </button>
        </div>
      </div>

      {weather && (
        <div className="space-y-6">
          {/* Current Weather Metrics */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <span className="text-xs text-slate-500">Ambient Temperature</span>
              <p className="mt-1 font-mono-num text-2xl font-bold text-slate-900">
                {weather.current.temperatureC}°C
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <span className="text-xs text-slate-500">Relative Humidity</span>
              <p className="mt-1 font-mono-num text-2xl font-bold text-slate-900">
                {weather.current.humidityPct}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <span className="text-xs text-slate-500">Wind Speed (10m)</span>
              <p className="mt-1 font-mono-num text-2xl font-bold text-slate-900">
                {weather.current.windKmh} km/h
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <span className="text-xs text-slate-500">Rain Probability</span>
              <p className="mt-1 font-mono-num text-2xl font-bold text-slate-900">
                {weather.current.rainProbPct}%
              </p>
            </div>
          </div>

          <TranslateAndSpeakBar
            sourceText={
              weather.current.windKmh <= 12.5 && weather.current.rainProbPct < 40
                ? "Morning 6:00 to 9:30 AM is the safest window for foliar spraying today."
                : "Avoid spraying when wind speed exceeds 12 km/h or rain is expected."
            }
            initialTranslatedText={weather.localizedSummary}
            activeLang={activeLang}
          />

          {/* Disease Risk Radar */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {[
              { title: ui.weather.fungalRisk, data: weather.radar.fungalRisk },
              { title: ui.weather.bacterialRisk, data: weather.radar.bacterialRisk },
              { title: ui.weather.pestRisk, data: weather.radar.pestRisk },
            ].map((item) => (
              <div key={item.title} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-slate-700" />
                    <h2 className="text-sm font-semibold text-slate-900">{item.title}</h2>
                  </div>
                  <span className={`font-mono-num text-xs font-bold ${riskBadgeText(item.data.level)}`}>
                    {item.data.level} ({item.data.score}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full transition-all ${riskBarColor(item.data.level)}`}
                    style={{ width: `${item.data.score}%` }}
                  />
                </div>
                <p className="text-xs leading-relaxed text-slate-600">{item.data.note}</p>
              </div>
            ))}
          </div>

          {/* Spray Windows */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2">
              <CloudSun className="h-4 w-4 text-emerald-700" />
              <h2 className="text-base font-semibold text-slate-900">{ui.weather.sprayWindows}</h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {weather.radar.sprayWindows.map((win) => (
                <div key={win.window} className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-xs font-semibold text-slate-900">{win.window}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        win.status === "Safe"
                          ? "text-emerald-700"
                          : win.status === "Caution"
                          ? "text-amber-700"
                          : "text-red-700"
                      }`}
                    >
                      {win.status === "Safe" ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : win.status === "Caution" ? (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                      <span>{win.status}</span>
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">{win.reason}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 5-Day Forecast Table */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 overflow-x-auto">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900">{ui.weather.forecastTitle}</h2>
              <span className="text-xs text-slate-500">
                {weather.source === "open_meteo_live" ? "Open-Meteo Forecast" : "Seasonal Regional Baseline"}
              </span>
            </div>

            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 px-3 text-right">Min / Max (°C)</th>
                  <th className="py-2.5 px-3 text-right">Humidity</th>
                  <th className="py-2.5 px-3 text-right">Rain Prob</th>
                  <th className="py-2.5 px-3 text-right">Max Wind</th>
                  <th className="py-2.5 pl-4 text-right">Spray Window</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {weather.forecast.map((day) => (
                  <tr key={day.date} className="h-10 hover:bg-slate-50">
                    <td className="py-2 pr-4 font-mono-num text-xs font-medium text-slate-900">{day.date}</td>
                    <td className="py-2 px-3 text-right font-mono-num text-xs text-slate-700">
                      {day.tempMin}° / {day.tempMax}°
                    </td>
                    <td className="py-2 px-3 text-right font-mono-num text-xs text-slate-700">
                      {day.humidityMean}%
                    </td>
                    <td className="py-2 px-3 text-right font-mono-num text-xs text-slate-700">
                      {day.rainProb}%
                    </td>
                    <td className="py-2 px-3 text-right font-mono-num text-xs text-slate-700">
                      {day.windMax} km/h
                    </td>
                    <td
                      className={`py-2 pl-4 text-right text-xs font-semibold ${
                        day.spraySafe ? "text-emerald-700" : "text-amber-700"
                      }`}
                    >
                      {day.spraySafe ? "Suitable" : "Caution"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
