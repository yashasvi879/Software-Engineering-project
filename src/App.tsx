import { useEffect, useState } from "react";
import {
  Bug,
  ClipboardList,
  CloudSun,
  Landmark,
  Languages,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  Mic,
  Sprout,
  X,
} from "lucide-react";
import type {
  FarmRecord,
  FarmerProfile,
  LanguageCode,
  MetaResponse,
  ModuleId,
  WeatherRadarResult,
} from "./types";
import { LANGUAGE_LABELS, UI_TRANSLATIONS } from "./i18n/translations";
import { DashboardModule } from "./components/DashboardModule";
import { DiseaseModule } from "./components/DiseaseModule";
import { PestModule } from "./components/PestModule";
import { CropAdvisorModule } from "./components/CropAdvisorModule";
import { SchemesModule } from "./components/SchemesModule";
import { WeatherModule } from "./components/WeatherModule";
import { TranslatorModule } from "./components/TranslatorModule";
import { RecordsModule } from "./components/RecordsModule";
import { VoiceAssistantModal } from "./components/VoiceAssistantModal";
import { LoginPage } from "./components/LoginPage";

const STORAGE_PROFILE_KEY = "agrovision_farmer_profile_v1";
const STORAGE_RECORDS_KEY = "agrovision_farm_records_v1";
const STORAGE_SESSION_KEY = "agrovision_auth_session_v1";

const DEFAULT_PROFILE: FarmerProfile = {
  name: "Ramesh Kumar",
  state: "Andhra Pradesh",
  district: "Guntur",
  landAcres: 3.5,
  primaryCrop: "Paddy & Chilli",
  soilType: "Black Cotton (Regur)",
  preferredLang: "en",
};

const DEFAULT_STATES_DISTRICTS: Record<string, string[]> = {
  "Andhra Pradesh": ["Guntur", "Krishna", "Kurnool", "East Godavari", "Anantapur", "Chittoor"],
  Telangana: ["Warangal", "Nizamabad", "Karimnagar", "Khammam", "Nalgonda", "Medak"],
  Karnataka: ["Mandya", "Belagavi", "Raichur", "Mysuru", "Dharwad", "Shivamogga"],
  "Tamil Nadu": ["Thanjavur", "Coimbatore", "Madurai", "Salem", "Erode", "Tiruchirappalli"],
  Kerala: ["Palakkad", "Thrissur", "Wayanad", "Idukki", "Kottayam", "Alappuzha"],
  Maharashtra: ["Nashik", "Nagpur", "Pune", "Kolhapur", "Jalgaon", "Solapur"],
};

const DEFAULT_SOIL_TYPES = [
  "Alluvial",
  "Black Cotton (Regur)",
  "Red & Yellow",
  "Laterite",
  "Arid / Sandy",
  "Mountain / Forest",
];

function loadSavedProfile(): FarmerProfile {
  try {
    const raw = localStorage.getItem(STORAGE_PROFILE_KEY);
    if (raw) {
      return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_PROFILE;
}

function loadSavedRecords(): FarmRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_RECORDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

function loadSavedSession(): string | null {
  try {
    return localStorage.getItem(STORAGE_SESSION_KEY);
  } catch {
    return null;
  }
}

export default function App() {
  const [sessionId, setSessionId] = useState<string | null>(loadSavedSession);
  const [, setAuthToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<FarmerProfile>(loadSavedProfile);
  const [activeLang, setActiveLang] = useState<LanguageCode>(() => loadSavedProfile().preferredLang || "en");
  const [activeModule, setActiveModule] = useState<ModuleId>("dashboard");
  const [records, setRecords] = useState<FarmRecord[]>(loadSavedRecords);
  const [meta, setMeta] = useState<MetaResponse | null>(null);
  const [weather, setWeather] = useState<WeatherRadarResult | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);

  const ui = UI_TRANSLATIONS[activeLang];

  useEffect(() => {
    fetch("/api/meta")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: MetaResponse | null) => {
        if (data) setMeta(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch("/api/weather", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        state: profile.state,
        district: profile.district,
        lang: activeLang,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: WeatherRadarResult | null) => {
        if (data) setWeather(data);
      })
      .catch(() => {});
  }, [profile.state, profile.district, activeLang]);

  function handleLanguageChange(nextLang: LanguageCode) {
    setActiveLang(nextLang);
    const updated = { ...profile, preferredLang: nextLang };
    setProfile(updated);
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage write errors
    }
  }

  function handleSaveProfile(nextProfile: FarmerProfile) {
    setProfile(nextProfile);
    setActiveLang(nextProfile.preferredLang);
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(nextProfile));
    } catch {
      // Ignore storage write errors
    }
  }

  function handleAddRecord(entry: Omit<FarmRecord, "id" | "createdAt">) {
    const newItem: FarmRecord = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    const next = [newItem, ...records];
    setRecords(next);
    try {
      localStorage.setItem(STORAGE_RECORDS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write errors
    }
  }

  function handleDeleteRecord(id: string) {
    const next = records.filter((r) => r.id !== id);
    setRecords(next);
    try {
      localStorage.setItem(STORAGE_RECORDS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write errors
    }
  }

  function handleClearRecords() {
    setRecords([]);
    try {
      localStorage.removeItem(STORAGE_RECORDS_KEY);
    } catch {
      // Ignore storage write errors
    }
  }

  const navItems: Array<{ id: ModuleId; label: string; icon: typeof LayoutDashboard }> = [
    { id: "dashboard", label: ui.nav.dashboard, icon: LayoutDashboard },
    { id: "disease", label: ui.nav.disease, icon: Leaf },
    { id: "pest", label: ui.nav.pest, icon: Bug },
    { id: "crops", label: ui.nav.crops, icon: Sprout },
    { id: "schemes", label: ui.nav.schemes, icon: Landmark },
    { id: "weather", label: ui.nav.weather, icon: CloudSun },
    { id: "translator", label: ui.nav.translator, icon: Languages },
    { id: "records", label: ui.nav.records, icon: ClipboardList },
  ];

  const statesDistricts = meta?.statesDistricts || DEFAULT_STATES_DISTRICTS;
  const soilTypes = meta?.soilTypes || DEFAULT_SOIL_TYPES;
  const phraseSamples = meta?.phraseSamples || [];

  function handleLoginSuccess(nextProfile: FarmerProfile, identifier: string, authToken?: string) {
    setProfile(nextProfile);
    setActiveLang(nextProfile.preferredLang);
    setSessionId(identifier);
    setAuthToken(authToken || null);
    setActiveModule("dashboard");
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(nextProfile));
      localStorage.setItem(STORAGE_SESSION_KEY, identifier);
    } catch {
      // Ignore storage write errors
    }
  }

  function handleSignOut() {
    setSessionId(null);
    setAuthToken(null);
    setMobileMenuOpen(false);
    try {
      localStorage.removeItem(STORAGE_SESSION_KEY);
    } catch {
      // Ignore storage remove errors
    }
  }

  function navigateTo(mod: ModuleId) {
    setActiveModule(mod);
    setMobileMenuOpen(false);
  }

  if (!sessionId) {
    return (
      <LoginPage
        activeLang={activeLang}
        onChangeLang={handleLanguageChange}
        defaultProfile={profile}
        statesDistricts={statesDistricts}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[260px] lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200 bg-white">
        <div className="flex h-16 items-center px-6 border-b border-slate-200">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            {ui.brandName}
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-emerald-700 text-white"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 text-xs text-slate-500 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="font-medium text-slate-800 truncate">{profile.name}</p>
            <p className="mt-0.5 truncate">
              {profile.district}, {profile.state}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            title={ui.auth.signOut}
            aria-label={ui.auth.signOut}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 flex w-72 flex-col bg-white border-r border-slate-200">
            <div className="flex h-14 items-center justify-between px-5 border-b border-slate-200">
              <span className="font-display text-lg font-bold text-slate-900">
                {ui.brandName}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? "bg-emerald-700 text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-slate-200 p-4 flex items-center justify-between gap-2 text-xs text-slate-500">
              <span className="font-medium text-slate-800 truncate">{profile.name}</span>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{ui.auth.signOut}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-[260px] min-w-0">
        {/* Top Bar Contract: Breadcrumb on left, compact language selector + Voice CTA on right */}
        <header className="sticky top-0 z-30 flex h-14 sm:h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden shrink-0"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-display font-bold text-slate-900 lg:hidden whitespace-nowrap">
                {ui.brandName}
              </span>
              <span className="hidden lg:inline text-slate-500 whitespace-nowrap">{ui.brandName}</span>
              <span className="text-slate-300" aria-hidden="true">/</span>
              <span className="font-medium text-slate-800 truncate">{ui.nav[activeModule]}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <select
              aria-label="Select UI language"
              value={activeLang}
              onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
              className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none whitespace-nowrap"
            >
              {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_LABELS[code].short} · {LANGUAGE_LABELS[code].native}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setVoiceOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0"
            >
              <Mic className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{ui.voiceAssistant}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1160px]">
            {activeModule === "dashboard" && (
              <DashboardModule
                activeLang={activeLang}
                profile={profile}
                weather={weather}
                records={records}
                onNavigate={navigateTo}
              />
            )}

            {activeModule === "disease" && (
              <DiseaseModule activeLang={activeLang} onSaveRecord={handleAddRecord} />
            )}

            {activeModule === "pest" && (
              <PestModule activeLang={activeLang} onSaveRecord={handleAddRecord} />
            )}

            {activeModule === "crops" && (
              <CropAdvisorModule
                activeLang={activeLang}
                profile={profile}
                statesDistricts={statesDistricts}
                soilTypes={soilTypes}
                onSaveRecord={handleAddRecord}
              />
            )}

            {activeModule === "schemes" && (
              <SchemesModule
                activeLang={activeLang}
                profile={profile}
                statesDistricts={statesDistricts}
                onSaveRecord={handleAddRecord}
              />
            )}

            {activeModule === "weather" && (
              <WeatherModule
                activeLang={activeLang}
                profile={profile}
                statesDistricts={statesDistricts}
                onWeatherUpdated={setWeather}
              />
            )}

            {activeModule === "translator" && (
              <TranslatorModule
                activeLang={activeLang}
                phraseSamples={phraseSamples}
                voiceCapabilities={meta?.voiceCapabilities}
              />
            )}

            {activeModule === "records" && (
              <RecordsModule
                activeLang={activeLang}
                profile={profile}
                statesDistricts={statesDistricts}
                soilTypes={soilTypes}
                records={records}
                onSaveProfile={handleSaveProfile}
                onDeleteRecord={handleDeleteRecord}
                onClearRecords={handleClearRecords}
              />
            )}
          </div>
        </main>
      </div>

      <VoiceAssistantModal
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        activeLang={activeLang}
        onNavigate={navigateTo}
        voiceCapabilities={meta?.voiceCapabilities}
      />
    </div>
  );
}
