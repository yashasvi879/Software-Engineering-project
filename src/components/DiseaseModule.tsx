import { useEffect, useRef, useState } from "react";
import {
  Upload,
  Camera,
  X,
  Leaf,
  ShieldAlert,
  CheckCircle2,
  BookmarkPlus,
  FlaskConical,
  Sprout,
  ScanSearch,
  AlertTriangle,
} from "lucide-react";
import type { DiseaseResult, FarmRecord, LanguageCode } from "../types";
import { UI_TRANSLATIONS } from "../i18n/translations";
import { compressDataUrlForVision, extractLeafImageStats } from "../utils/imageStats";
import { TranslateAndSpeakBar } from "./TranslateAndSpeakBar";

interface DiseaseModuleProps {
  activeLang: LanguageCode;
  onSaveRecord: (record: Omit<FarmRecord, "id" | "createdAt">) => void;
}

const PLANTVILLAGE_SAMPLES = [
  {
    id: "tomato_early_blight",
    label: "Tomato Early Blight",
    crop: "Tomato",
    pathogen: "Alternaria solani",
    image: "/src/assets/images/leaf_tomato_early_blight_1796131212425.jpg",
  },
  {
    id: "rice_blast",
    label: "Rice Leaf Blast",
    crop: "Rice (Paddy)",
    pathogen: "Magnaporthe oryzae",
    image: "/src/assets/images/leaf_rice_blast_1796131213339.jpg",
  },
  {
    id: "potato_late_blight",
    label: "Potato Late Blight",
    crop: "Potato",
    pathogen: "Phytophthora infestans",
    image: "/src/assets/images/leaf_potato_late_blight_1796131213748.jpg",
  },
  {
    id: "healthy_crop",
    label: "Healthy Crop Leaf",
    crop: "General Crop",
    pathogen: "Nominal Chlorophyll",
    image: "/src/assets/images/leaf_healthy_crop_1796131213743.jpg",
  },
];

export function DiseaseModule({ activeLang, onSaveRecord }: DiseaseModuleProps) {
  const ui = UI_TRANSLATIONS[activeLang];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraFallbackInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string>(PLANTVILLAGE_SAMPLES[0].image);
  const [selectedSampleId, setSelectedSampleId] = useState<string>(PLANTVILLAGE_SAMPLES[0].id);
  const [customFileName, setCustomFileName] = useState<string>("leaf_specimen.jpg");
  const [cropHint, setCropHint] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState<DiseaseResult | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");

  function stopCameraStream() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      void videoRef.current.play().catch(() => {});
    }
  }, [cameraActive]);

  async function runSampleDetection(sampleId: string, imageUrl: string) {
    setSelectedSampleId(sampleId);
    setPreviewUrl(imageUrl);
    setSavedNotice(false);
    setErrorMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/disease-detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sampleId,
          cropHint,
          lang: activeLang,
        }),
      });
      if (!res.ok) {
        const errPayload = await res.json().catch(() => ({}));
        setErrorMsg(
          errPayload.error ||
            `Diagnosis request failed (HTTP ${res.status}). Verify the backend server is running on port 3000 (npm run dev or python server.py).`
        );
        return;
      }
      const data: DiseaseResult = await res.json();
      setResult(data);
    } catch {
      setErrorMsg(
        "Unable to reach /api/disease-detect. Ensure the Agrovision server is running on port 3000 via 'npm run dev' or 'python server.py'."
      );
    } finally {
      setLoading(false);
    }
  }

  async function detectFromDataUrl(dataUrl: string, fileName: string) {
    setPreviewUrl(dataUrl);
    setSelectedSampleId("");
    setCustomFileName(fileName);
    setSavedNotice(false);
    setErrorMsg("");
    setLoading(true);
    try {
      const [imageStats, compressed] = await Promise.all([
        extractLeafImageStats(dataUrl),
        compressDataUrlForVision(dataUrl),
      ]);
      const res = await fetch("/api/disease-detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName,
          cropHint,
          imageStats,
          imageBase64: compressed?.base64 || "",
          imageMimeType: compressed?.mimeType || "image/jpeg",
          lang: activeLang,
        }),
      });
      if (!res.ok) {
        const errPayload = await res.json().catch(() => ({}));
        setErrorMsg(
          errPayload.error ||
            `Diagnosis request failed (HTTP ${res.status}). Verify the backend server is running on port 3000 (npm run dev or python server.py).`
        );
        return;
      }
      const data: DiseaseResult = await res.json();
      setResult(data);
    } catch {
      setErrorMsg(
        "Unable to reach /api/disease-detect. Ensure the Agrovision server is running on port 3000 via 'npm run dev' or 'python server.py'."
      );
    } finally {
      setLoading(false);
    }
  }

  async function runCurrentAnalysis() {
    if (selectedSampleId) {
      await runSampleDetection(selectedSampleId, previewUrl);
      return;
    }
    if (previewUrl) {
      await detectFromDataUrl(previewUrl, customFileName);
    }
  }

  async function handleFileUpload(file: File) {
    stopCameraStream();
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || "");
      await detectFromDataUrl(dataUrl, file.name);
    };
    reader.readAsDataURL(file);
  }

  async function handleOpenCamera() {
    setCameraError("");
    if (cameraActive) {
      stopCameraStream();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      cameraFallbackInputRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
    } catch {
      setCameraError("Camera permission blocked or unavailable in browser. Opening device photo capture.");
      cameraFallbackInputRef.current?.click();
    }
  }

  async function handleCapturePhoto() {
    const video = videoRef.current;
    if (!video) return;
    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    stopCameraStream();
    await detectFromDataUrl(dataUrl, "camera_plant_leaf.jpg");
  }

  function handleSave() {
    if (!result || result.isValidPlant === false || result.id === "incorrect_image") return;
    onSaveRecord({
      category: "Disease",
      title: result.diseaseName,
      cropOrContext: `${result.crop} · ${result.severity}`,
      summary: result.chemicalCibrc[0] || result.organicManagement[0],
    });
    setSavedNotice(true);
  }

  const activeSample = PLANTVILLAGE_SAMPLES.find((s) => s.id === selectedSampleId);
  const isInvalidImage = Boolean(result && (result.isValidPlant === false || result.id === "incorrect_image"));

  const analysisSourceLabel =
    result?.analysisSource === "gemini_vision"
      ? "Gemini Vision Pathology"
      : result?.analysisSource === "plantvillage_preset"
      ? "PlantVillage Reference"
      : "Botanical HSV Tissue Scan";

  const severityColor =
    result?.severity === "Nominal"
      ? "text-emerald-700"
      : result?.severity === "Critical" || result?.severity === "High" || isInvalidImage
      ? "text-red-700"
      : "text-amber-700";

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{ui.disease.heading}</h1>
        <p className="mt-1 text-sm text-slate-600">{ui.disease.subheading}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Upload, Live Camera & Analyze Controls */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">{ui.disease.uploadTitle}</h2>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                {ui.disease.cropHintLabel}
              </label>
              <input
                type="text"
                value={cropHint}
                onChange={(e) => setCropHint(e.target.value)}
                placeholder="e.g., Rice, Tomato, Potato, Chilli"
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => void handleOpenCamera()}
                className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors whitespace-nowrap ${
                  cameraActive
                    ? "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                    : "bg-emerald-700 text-white hover:bg-emerald-800"
                }`}
              >
                {cameraActive ? <X className="h-4 w-4 shrink-0" /> : <Camera className="h-4 w-4 shrink-0" />}
                <span>{cameraActive ? ui.disease.cancelCamera : ui.disease.openCamera}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
              >
                <Upload className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>{ui.disease.uploadTitle}</span>
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFileUpload(f);
                e.currentTarget.value = "";
              }}
            />
            <input
              ref={cameraFallbackInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFileUpload(f);
                e.currentTarget.value = "";
              }}
            />

            {cameraError && (
              <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                {cameraError}
              </p>
            )}

            {/* Active Camera Viewfinder or Specimen Preview */}
            <div
              className={`overflow-hidden rounded-lg border bg-slate-100 ${
                isInvalidImage ? "border-red-400" : "border-slate-200"
              }`}
            >
              {cameraActive ? (
                <div className="space-y-3 bg-slate-900 p-3">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="aspect-[4/3] w-full rounded object-cover bg-black"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCapturePhoto()}
                      className="flex-1 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
                    >
                      <Camera className="h-4 w-4 shrink-0" />
                      <span>{ui.disease.capturePhoto}</span>
                    </button>
                    <button
                      type="button"
                      onClick={stopCameraStream}
                      className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-600 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                    >
                      {ui.disease.cancelCamera}
                    </button>
                  </div>
                </div>
              ) : previewUrl && !failedImages[previewUrl] ? (
                <img
                  src={previewUrl}
                  alt="Selected leaf specimen"
                  referrerPolicy="no-referrer"
                  onError={() => setFailedImages((prev) => ({ ...prev, [previewUrl]: true }))}
                  className="aspect-[4/3] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-gradient-to-br from-emerald-50 to-slate-100 p-4 text-center">
                  <Leaf className="h-8 w-8 text-emerald-700" />
                  <span className="mt-2 text-xs font-medium text-slate-600">Leaf Specimen Ready</span>
                </div>
              )}
            </div>

            {!cameraActive && (
              <p className="text-xs text-slate-500">
                Loaded specimen:{" "}
                <span className="font-medium text-slate-800">
                  {activeSample ? `${activeSample.label} (${activeSample.crop})` : customFileName}
                </span>
              </p>
            )}

            {isInvalidImage && !cameraActive && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-red-900"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 text-red-600 shrink-0" />
                <div className="text-xs">
                  <p className="font-bold">{ui.disease.incorrectImageTitle}</p>
                  <p className="mt-0.5 text-red-800">{ui.disease.incorrectImageHint}</p>
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-red-900"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 text-red-600 shrink-0" />
                <p className="text-xs font-medium text-red-900">{errorMsg}</p>
              </div>
            )}

            {/* Always-available Analyze / Re-scan button */}
            {!cameraActive && (
              <button
                type="button"
                disabled={loading || !previewUrl}
                onClick={() => void runCurrentAnalysis()}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
              >
                <ScanSearch className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>{loading ? ui.common.loading : ui.common.analyze}</span>
              </button>
            )}
          </div>

          {/* 1-Click PlantVillage Specimens */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">{ui.disease.samplesTitle}</h2>
            <div className="grid grid-cols-2 gap-3">
              {PLANTVILLAGE_SAMPLES.map((sample) => {
                const active = selectedSampleId === sample.id;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => void runSampleDetection(sample.id, sample.image)}
                    className={`overflow-hidden rounded-lg border text-left transition-colors ${
                      active
                        ? "border-emerald-700 bg-emerald-50/50"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    {!failedImages[sample.image] ? (
                      <img
                        src={sample.image}
                        alt={sample.label}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, [sample.image]: true }))}
                        className="aspect-[4/3] w-full object-cover"
                      />
                    ) : (
                      <div className="flex aspect-[4/3] w-full items-center justify-center bg-emerald-50">
                        <Leaf className="h-6 w-6 text-emerald-700" />
                      </div>
                    )}
                    <div className="p-2.5">
                      <p className="truncate text-xs font-semibold text-slate-900">{sample.label}</p>
                      <p className="truncate text-[11px] text-slate-500">{sample.crop}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Diagnosis Output */}
        <div className="lg:col-span-7">
          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 space-y-4">
              <div className="h-6 w-1/2 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-1/3 animate-pulse rounded bg-slate-100" />
              <div className="h-28 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-28 w-full animate-pulse rounded bg-slate-100" />
            </div>
          ) : !result ? (
            <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-center">
              <Leaf className="h-10 w-10 text-emerald-700" />
              <h3 className="mt-3 text-base font-semibold text-slate-900">
                Select a PlantVillage Leaf Specimen, Take a Photo, or Upload
              </h3>
              <p className="mt-1 max-w-md text-sm text-slate-500">
                Capture a close-up plant leaf photo or choose a calibrated specimen on the left, then click {ui.common.analyze} for visual tissue metrics, organic control, and CIBRC treatments.
              </p>
              <button
                type="button"
                onClick={() => void runCurrentAnalysis()}
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
              >
                <ScanSearch className="h-4 w-4 shrink-0" />
                <span>{ui.common.analyze}</span>
              </button>
            </div>
          ) : isInvalidImage ? (
            <div className="rounded-xl border border-red-200 bg-white p-6 space-y-5">
              <div className="flex items-start gap-3 border-b border-red-100 pb-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-red-700">
                    {ui.disease.incorrectImageTitle}
                  </p>
                  <h2 className="mt-0.5 text-xl font-bold text-slate-900">{result.diseaseName}</h2>
                  <p className="mt-1 text-sm text-slate-600">{ui.disease.incorrectImageHint}</p>
                </div>
              </div>

              <TranslateAndSpeakBar
                sourceText={result.summaryEn}
                initialTranslatedText={result.localizedSummary}
                activeLang={activeLang}
              />

              {result.scanMetrics && (
                <div className="border-t border-b border-slate-100 py-4 space-y-2">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Plant Green in Frame
                      </p>
                      <p className="mt-0.5 text-base font-bold text-red-700 font-mono-num">
                        {result.scanMetrics.greenFramePct ?? 0}%
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Leaf Coverage
                      </p>
                      <p className="mt-0.5 text-base font-bold text-slate-900 font-mono-num">
                        {result.scanMetrics.plantCoveragePct}%
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Scan Status
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-red-700">{ui.disease.incorrectImageTitle}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600">{result.scanMetrics.rationale}</p>
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">How to capture a valid plant scan</h3>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                  {result.organicManagement.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                  {result.preventionChecklist.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => void handleOpenCamera()}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
                >
                  <Camera className="h-4 w-4 shrink-0" />
                  <span>{ui.disease.openCamera}</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                >
                  <Upload className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>{ui.disease.uploadTitle}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{result.crop}</span>
                    <span aria-hidden="true">·</span>
                    <span className="italic">{result.scientificName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{result.confidence}% match</span>
                    <span aria-hidden="true">·</span>
                    <span>{analysisSourceLabel}</span>
                  </div>
                  <h2 className="mt-1 text-xl font-bold text-slate-900">{result.diseaseName}</h2>
                  <p className={`mt-1 text-xs font-semibold ${severityColor}`}>
                    Severity: {result.severity}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  {savedNotice ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                  ) : (
                    <BookmarkPlus className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                  )}
                  <span>{savedNotice ? ui.common.savedToast : ui.common.saveRecord}</span>
                </button>
              </div>

              <TranslateAndSpeakBar
                sourceText={result.summaryEn}
                initialTranslatedText={result.localizedSummary}
                activeLang={activeLang}
              />

              {result.scanMetrics && (
                <div className="border-t border-b border-slate-100 py-4 space-y-3">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Leaf Coverage
                      </p>
                      <p className="mt-0.5 text-base font-bold text-slate-900 font-mono-num">
                        {result.scanMetrics.plantCoveragePct}%
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Healthy Green
                      </p>
                      <p className="mt-0.5 text-base font-bold text-emerald-700 font-mono-num">
                        {result.scanMetrics.healthyGreenPct}%
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Chlorosis (Yellow)
                      </p>
                      <p className="mt-0.5 text-base font-bold text-amber-700 font-mono-num">
                        {result.scanMetrics.chlorosisYellowPct}%
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        {result.scanMetrics.whitePatchPct >= 5
                          ? "Lesions / White"
                          : "Lesions / Necrosis"}
                      </p>
                      <p className="mt-0.5 text-base font-bold text-red-700 font-mono-num">
                        {result.scanMetrics.necrosisPct}%
                        {result.scanMetrics.whitePatchPct >= 3
                          ? ` / ${result.scanMetrics.whitePatchPct}%`
                          : ""}
                      </p>
                    </div>
                  </div>
                  {(() => {
                    const g = Math.max(0, result.scanMetrics.healthyGreenPct);
                    const y = Math.max(0, result.scanMetrics.chlorosisYellowPct);
                    const n = Math.max(0, result.scanMetrics.necrosisPct);
                    const w = Math.max(0, result.scanMetrics.whitePatchPct);
                    const total = Math.max(1, g + y + n + w);
                    const gw = (g / total) * 100;
                    const yw = (y / total) * 100;
                    const nw = (n / total) * 100;
                    const ww = (w / total) * 100;
                    return (
                      <div className="space-y-1">
                        <svg
                          viewBox="0 0 100 4"
                          preserveAspectRatio="none"
                          className="h-2 w-full rounded bg-slate-100"
                          aria-label="Leaf tissue breakdown"
                        >
                          <rect x={0} y={0} width={gw} height={4} fill="#059669" />
                          <rect x={gw} y={0} width={yw} height={4} fill="#f59e0b" />
                          <rect x={gw + yw} y={0} width={nw} height={4} fill="#dc2626" />
                          <rect x={gw + yw + nw} y={0} width={ww} height={4} fill="#94a3b8" />
                        </svg>
                        <p className="text-xs text-slate-600">{result.scanMetrics.rationale}</p>
                      </div>
                    );
                  })()}
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-slate-900">{ui.disease.symptoms}</h3>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                    {result.symptoms.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-slate-900">{ui.disease.causes}</h3>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                    {result.causes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-emerald-800">
                    <Sprout className="h-4 w-4 shrink-0" />
                    <h3>{ui.disease.organic}</h3>
                  </div>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                    {result.organicManagement.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <FlaskConical className="h-4 w-4 text-emerald-700 shrink-0" />
                    <h3>{ui.disease.chemical}</h3>
                  </div>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                    {result.chemicalCibrc.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-amber-800">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    <h3>{ui.disease.safety}</h3>
                  </div>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                    {result.safetyPrecautions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-slate-900">{ui.disease.prevention}</h3>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                    {result.preventionChecklist.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
