export type LanguageCode = "en" | "te" | "kn" | "hi" | "ml" | "ta";

export type ModuleId =
  | "dashboard"
  | "disease"
  | "pest"
  | "crops"
  | "schemes"
  | "weather"
  | "translator"
  | "records";

export interface FarmerProfile {
  name: string;
  state: string;
  district: string;
  landAcres: number;
  primaryCrop: string;
  soilType: string;
  preferredLang: LanguageCode;
}

export interface FarmRecord {
  id: string;
  createdAt: string;
  category: "Disease" | "Pest" | "Crop Plan" | "Scheme";
  title: string;
  cropOrContext: string;
  summary: string;
}

export interface DiseaseResult {
  id: string;
  isValidPlant?: boolean;
  diseaseName: string;
  scientificName: string;
  crop: string;
  severity: string;
  confidence: number;
  symptoms: string[];
  causes: string[];
  organicManagement: string[];
  chemicalCibrc: string[];
  safetyPrecautions: string[];
  preventionChecklist: string[];
  summaryEn: string;
  localizedSummary: string;
  lang: string;
  analysisSource?: string;
  scanMetrics?: {
    plantCoveragePct: number;
    greenFramePct?: number;
    healthyGreenPct: number;
    chlorosisYellowPct: number;
    necrosisPct: number;
    whitePatchPct: number;
    rationale: string;
  };
}

export interface PestResult {
  id: string;
  pestName: string;
  scientificName: string;
  primaryCrops: string[];
  etl: string;
  identificationCue: string;
  tiers: {
    cultural: string[];
    biological: string[];
    chemicalCibrc: string[];
    ppeAndSafety: string[];
  };
  summaryEn: string;
  localizedSummary: string;
  lang: string;
}

export interface CropRecommendationItem {
  name: string;
  suitabilityScore: number;
  durationDays: string;
  waterNeed: string;
  yieldRange: string;
  mspNote: string;
  fertilizerPlan: {
    deficitKgPerHa: { N: number; P: number; K: number };
    perAcreBags: { ureaKg: number; dapKg: number; mopKg: number };
    note: string;
  };
}

export interface CropRecommendationResult {
  season: string;
  state: string;
  district: string;
  soilType: string;
  irrigation: string;
  soilProfile: {
    ph: number;
    phStatus: string;
    phRemedy: string;
    nitrogenStatus: string;
    phosphorusStatus: string;
    potassiumStatus: string;
  };
  recommendations: CropRecommendationItem[];
  localizedSummary: string;
  lang: string;
}

export interface SchemeItem {
  id: string;
  name: string;
  level: string;
  eligibility: string;
  estimatedBenefit: string;
  documents: string[];
  portal: string;
  actionTip: string;
}

export interface SchemeAdvisoryResult {
  state: string;
  landAcres: number;
  farmerCategory: string;
  cropCategory: string;
  eligibleCount: number;
  schemes: SchemeItem[];
  localizedSummary: string;
  lang: string;
}

export interface WeatherRadarResult {
  state: string;
  district: string;
  coordinates: { lat: number; lon: number };
  source: string;
  current: {
    temperatureC: number;
    humidityPct: number;
    windKmh: number;
    precipitationMm: number;
    rainProbPct: number;
  };
  radar: {
    fungalRisk: { level: string; score: number; note: string };
    bacterialRisk: { level: string; score: number; note: string };
    pestRisk: { level: string; score: number; note: string };
    sprayWindows: Array<{ window: string; status: string; reason: string }>;
  };
  forecast: Array<{
    date: string;
    tempMax: number;
    tempMin: number;
    rainProb: number;
    windMax: number;
    humidityMean: number;
    spraySafe: boolean;
  }>;
  localizedSummary: string;
  lang: string;
}

export interface MetaResponse {
  languages: Record<LanguageCode, string>;
  soilTypes: string[];
  statesDistricts: Record<string, string[]>;
  pests: Array<{
    id: string;
    pestName: string;
    scientificName: string;
    primaryCrops: string;
  }>;
  phraseSamples: Array<Record<LanguageCode, string>>;
  voiceCapabilities?: {
    serverTranscribe: boolean;
    serverTts: boolean;
  };
}
