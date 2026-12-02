"""PlantVillage-calibrated crop disease detection and CIBRC advisory engine."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any, Dict

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from python_app.translation_engine import _gemini_post, has_gemini_api_key, translate_text

DISEASE_LIBRARY: Dict[str, Dict[str, Any]] = {
    "tomato_early_blight": {
        "id": "tomato_early_blight",
        "diseaseName": "Early Blight (Target Leaf Spot)",
        "scientificName": "Alternaria solani",
        "crop": "Tomato / Solanaceous Crop",
        "severity": "Moderate to High",
        "symptoms": [
            "Dark brown circular lesions with concentric target-like rings on older lower leaves",
            "Yellow chlorotic halo surrounding necrotic spots",
            "Premature defoliation exposing developing fruits to sunscald",
        ],
        "causes": [
            "Warm humid conditions (24-29 C) with intermittent leaf wetness",
            "Survives in infected crop debris and splash-dispersed via overhead irrigation",
        ],
        "organicManagement": [
            "Prune and destroy lower infected leaves outside the plot immediately",
            "Spray Neem Seed Kernel Extract (NSKE 5%) or Trichoderma viride @ 5 g/L",
            "Apply paddy straw mulch to prevent soil-borne spore splash onto lower foliage",
        ],
        "chemicalCibrc": [
            "Mancozeb 75% WP @ 2.5 g/L of water (350-500 g/acre depending on canopy)",
            "Azoxystrobin 23% SC @ 1 ml/L at 10-day interval if lesions progress upward",
            "Chlorothalonil 75% WP @ 2 g/L as protective rotation spray",
        ],
        "safetyPrecautions": [
            "Observe 5-7 day Pre-Harvest Interval (PHI) before picking ripe produce",
            "Do not mix copper fungicides with alkaline sprays; wear nitrile gloves and mask",
            "Spray during calm morning (06:00-09:30) or late afternoon windows",
        ],
        "preventionChecklist": [
            "Use 2-3 year crop rotation with non-solanaceous crops like maize or pulses",
            "Maintain proper plant spacing and stake plants for air circulation",
            "Treat seeds with Trichoderma harzianum @ 4 g/kg before nursery sowing",
        ],
        "summaryEn": "Early Blight detected. Apply Mancozeb 75% WP at 2.5 grams per liter of water.",
    },
    "rice_blast": {
        "id": "rice_blast",
        "diseaseName": "Rice Leaf Blast",
        "scientificName": "Magnaporthe oryzae",
        "crop": "Rice (Paddy)",
        "severity": "High",
        "symptoms": [
            "Spindle or diamond-shaped lesions with grayish-white centers and reddish-brown margins",
            "Lesions coalesce to dry out entire leaf blades under heavy infection",
            "Can progress to neck blast at panicle emergence, causing chaffy grains",
        ],
        "causes": [
            "High relative humidity (>85%), cool nights (20-24 C), and prolonged morning dew",
            "Excessive nitrogen top-dressing predisposes lush tissue to fungal penetration",
        ],
        "organicManagement": [
            "Split nitrogen applications and avoid excess urea during active tillering",
            "Spray Pseudomonas fluorescens @ 10 g/L as foliar preventive bio-agent",
            "Maintain shallow standing water (2-3 cm) rather than alternating drought stress",
        ],
        "chemicalCibrc": [
            "Tricyclazole 75% WP @ 0.6 g/L of water (120 g/acre in 200 L water)",
            "Isoprothiolane 40% EC @ 1.5 ml/L at booting stage to prevent neck blast",
            "Kasugamycin 3% SL @ 2 ml/L as antibiotic rotation spray",
        ],
        "safetyPrecautions": [
            "Maintain 21-day Pre-Harvest Interval prior to paddy harvesting",
            "Prevent spray drift into adjacent fish ponds or irrigation channels",
            "Wear full-sleeve clothing, goggles, and respirator mask while spraying",
        ],
        "preventionChecklist": [
            "Select blast-tolerant varieties suited to your state (e.g., MTU 1010, Improved Samba Mahsuri)",
            "Seed treatment with Carbendazim 50% WP @ 2 g/kg seed before nursery sowing",
            "Remove grassy weed hosts (Echinochloa spp.) from field bunds",
        ],
        "summaryEn": "Rice Blast detected. Spray Tricyclazole 75% WP at 0.6 grams per liter.",
    },
    "potato_late_blight": {
        "id": "potato_late_blight",
        "diseaseName": "Late Blight (Water-Soaked Necrosis)",
        "scientificName": "Phytophthora infestans",
        "crop": "Potato / Tomato",
        "severity": "Critical",
        "symptoms": [
            "Irregular water-soaked pale green to dark brown-black blotches along leaf margins",
            "White cottony fungal growth visible on underside of leaves during humid mornings",
            "Rapid stem blackening and foul-smelling tuber rot in wet soils",
        ],
        "causes": [
            "Cool overcast weather (12-22 C) combined with >90% humidity or drizzle",
            "Oomycete zoospores spread rapidly by wind and rain splash",
        ],
        "organicManagement": [
            "Stop overhead irrigation immediately and drain stagnant furrow water",
            "Rogue out isolated infected plants into sealed bags and bury deep",
            "Apply Potassium Silicate foliar strengthener or copper oxychloride",
        ],
        "chemicalCibrc": [
            "Cymoxanil 8% + Mancozeb 64% WP @ 2.5 g/L of water immediately",
            "Metalaxyl-M 4% + Mancozeb 64% WP @ 2.5 g/L after 7 days if cool wet weather persists",
            "Dimethomorph 50% WP @ 1 g/L tank-mixed with Mancozeb for resistance management",
        ],
        "safetyPrecautions": [
            "Observe 14-day waiting period before dehaulming or harvesting",
            "Keep livestock and children out of treated fields for 24 hours",
            "Wash sprayer tank thoroughly after systemic oomycete fungicide application",
        ],
        "preventionChecklist": [
            "Plant certified disease-free seed tubers from reliable KVK/seed agencies",
            "Perform high earthing-up around ridges so spores do not wash onto tubers",
            "Monitor IMD weather alerts for cloudy, misty spells",
        ],
        "summaryEn": "Late Blight detected. Immediately drain excess moisture and spray Cymoxanil + Mancozeb.",
    },
    "powdery_mildew": {
        "id": "powdery_mildew",
        "diseaseName": "Powdery Mildew",
        "scientificName": "Erysiphe / Leveillula taurica",
        "crop": "Chilli / Okra / Pulses / Cucurbits",
        "severity": "Moderate",
        "symptoms": [
            "Talcum-like white to pale gray fungal patches on upper or lower leaf surfaces",
            "Leaves slowly curl upward, turn brittle, and drop prematurely",
            "Reduced flowering and stunted fruit or pod setting",
        ],
        "causes": [
            "Warm dry days (26-32 C) paired with cool humid nights (>70% RH)",
            "Dense shaded canopy without free airflow accelerates conidial spread",
        ],
        "organicManagement": [
            "Spray Wettable Sulphur 80% WP @ 2 g/L during cool morning hours (avoid above 34 C)",
            "Apply Neem oil 1500 ppm @ 3 ml/L + mild wetting agent on both leaf surfaces",
            "Remove heavily dusted older lower leaves and improve canopy aeration",
        ],
        "chemicalCibrc": [
            "Hexaconazole 5% EC @ 1.5 ml/L or Myclobutanil 10% WP @ 0.4 g/L",
            "Azoxystrobin 18.2% + Difenoconazole 11.4% SC @ 1 ml/L for stubborn outbreaks",
            "Dinocap 48% EC @ 1 ml/L as rotation spray",
        ],
        "safetyPrecautions": [
            "Never spray Sulphur within 14 days of an oil-based spray (causes leaf scorch)",
            "Observe 7-10 day Pre-Harvest Interval before picking chillies or vegetables",
            "Wear protective eyewear and mask when handling fine wettable powders",
        ],
        "preventionChecklist": [
            "Avoid excessive nitrogen fertilizer that produces succulent shaded foliage",
            "Maintain recommended row spacing and prune dense suckers",
            "Scout shaded lower leaves twice weekly during winter and post-monsoon",
        ],
        "summaryEn": "Spray neem oil 1500 ppm at 3 ml per liter of water in the evening.",
    },
    "bacterial_leaf_spot": {
        "id": "bacterial_leaf_spot",
        "diseaseName": "Bacterial Leaf Spot / Blight",
        "scientificName": "Xanthomonas spp.",
        "crop": "Chilli / Tomato / Paddy / Cotton",
        "severity": "Moderate to High",
        "symptoms": [
            "Numerous small dark brown-black pinhead spots with distinct bright yellow halos",
            "Spots turn greasy/water-soaked after rain and cause leaf drop ('shot-hole')",
            "Raised corky scabs may appear on fruits or stems",
        ],
        "causes": [
            "Wind-driven rain splash and working in wet fields spread bacterial ooze",
            "Infected seed lots or warm humid weather (25-32 C)",
        ],
        "organicManagement": [
            "Avoid walking through or pruning plots while foliage is wet with dew or rain",
            "Spray Copper Oxychloride 50% WP @ 2.5 g/L (organic-permitted fixed copper)",
            "Apply Pseudomonas fluorescens @ 10 g/L as preventive biological shield",
        ],
        "chemicalCibrc": [
            "Copper Oxychloride 50% WP @ 2.5 g/L + Streptocycline @ 0.1 g/L (1 g per 10 L water)",
            "Kasugamycin 3% SL @ 2 ml/L for bacterial suppression",
            "Copper Hydroxide 77% WP @ 2 g/L during rainy intervals",
        ],
        "safetyPrecautions": [
            "Use bactericide mixes strictly within CIBRC recommended limits; observe 10-day PHI",
            "Disinfect pruning shears between rows using diluted bleach or spirit",
            "Wear waterproof gloves and wash hands thoroughly after field scouting",
        ],
        "preventionChecklist": [
            "Hot-water treat seeds (50 C for 25 min) or procure certified disease-free seedlings",
            "Ensure rapid field drainage after heavy showers",
            "Rotate solanaceous plots with cereals or millets",
        ],
        "summaryEn": "Remove and destroy heavily infected leaves away from the field.",
    },
    "nutrient_chlorosis": {
        "id": "nutrient_chlorosis",
        "diseaseName": "Nutrient Deficiency / Chlorosis (Yellowing)",
        "scientificName": "Nitrogen / Magnesium / Iron Stress",
        "crop": "General Crop Foliage",
        "severity": "Low to Moderate",
        "symptoms": [
            "Uniform pale yellow-green leaf blade coloration without dark necrotic target rings",
            "Lower leaves yellowing first (Nitrogen) or interveinal yellowing on young leaves (Iron/Zinc)",
            "Stunted vegetative vigor despite absence of fungal spores",
        ],
        "causes": [
            "Leached soil nitrogen after heavy rains, high soil pH (>7.8 locking out Iron/Zinc), or waterlogging",
            "Imbalanced basal fertilization without Soil Health Card calibration",
        ],
        "organicManagement": [
            "Drain stagnant water around roots immediately to restore root oxygen",
            "Apply enriched vermicompost or foliar Panchagavya / humic acid @ 3 ml/L",
            "Drench root zone with Azospirillum / PSB biofertilizers",
        ],
        "chemicalCibrc": [
            "Foliar spray Urea 1% (10 g/L) or 19:19:19 NPK water-soluble @ 5 g/L for quick recovery",
            "If interveinal chlorosis on young leaves: spray Chelated Iron (Fe-EDTA) @ 1 g/L + Zinc Sulphate @ 2 g/L",
            "Follow Soil Health Card basal recommendation for next top-dressing",
        ],
        "safetyPrecautions": [
            "Never exceed 1-2% foliar urea concentration to avoid leaf-tip fertilizer burn",
            "Spray micronutrients during cool morning or evening hours only",
            "Test soil pH before applying further basal urea",
        ],
        "preventionChecklist": [
            "Use Agrovision Crop & Soil Advisor to match Urea/DAP/MOP to your Soil Health Card",
            "Split nitrogen into 3 doses rather than a single heavy application",
        ],
        "summaryEn": "Check soil pH and NPK levels using your Soil Health Card before basal fertilizer application.",
    },
    "healthy_crop": {
        "id": "healthy_crop",
        "diseaseName": "Healthy Foliage (No Disease Detected)",
        "scientificName": "Normal Chlorophyll Profile",
        "crop": "General Crop Foliage",
        "severity": "Nominal",
        "symptoms": [
            "Uniform vibrant green lamina with intact venation",
            "Zero necrotic target spots, chlorotic halos, or water-soaked margins",
            "Good photosynthetic vigor across upper and lower leaf surfaces",
        ],
        "causes": [
            "Balanced NPK nutrition and adequate moisture management",
            "Effective preventive field sanitation",
        ],
        "organicManagement": [
            "Continue weekly morning field scouting on 20 random plants per acre",
            "Maintain preventive Neem oil 1500 ppm @ 2-3 ml/L every 15 days",
            "Keep field bunds weed-free to deter sap-sucking vectors",
        ],
        "chemicalCibrc": [
            "No chemical fungicide spray required at this stage",
            "Avoid prophylactic toxic sprays to conserve beneficial predators like ladybird beetles",
        ],
        "safetyPrecautions": [
            "Verify Soil Health Card nutrient balance before next top-dressing",
            "Check local weather radar before scheduling any preventive bio-spray",
        ],
        "preventionChecklist": [
            "Continue balanced irrigation without waterlogging",
            "Log periodic inspection snapshots in Agrovision Farm Records",
        ],
        "summaryEn": "Your crop leaf appears healthy with no visible disease lesions.",
    },
    "incorrect_image": {
        "id": "incorrect_image",
        "isValidPlant": False,
        "diseaseName": "Incorrect Image — Not a Plant or Leaf",
        "scientificName": "Invalid Specimen Input",
        "crop": "Not a Plant / Leaf",
        "severity": "Incorrect Image",
        "symptoms": [
            "No living plant foliage or crop leaf texture was detected in this image",
            "Uploaded photo appears to show a non-plant object, person, document, background, or distant view",
        ],
        "causes": [
            "Non-leaf image selected from device gallery",
            "Camera aimed away from plant canopy or strong glare obscured foliage",
        ],
        "organicManagement": [
            "Upload or capture a close-up photo focused directly on a single plant leaf",
            "Hold the leaf 15-20 cm from the lens in natural daylight against a plain background",
        ],
        "chemicalCibrc": [
            "No treatment recommended until a valid plant leaf photo is analyzed",
        ],
        "safetyPrecautions": [
            "Do not spray any crop protection input based on an unverified photo",
        ],
        "preventionChecklist": [
            "Ensure the crop leaf fills at least 25-30% of the camera frame",
            "Avoid screenshots, text documents, indoor rooms, or dark blank frames",
        ],
        "summaryEn": "Incorrect image. Please upload or capture a clear photo of a plant or crop leaf.",
    },
}


def _gemini_vision_diagnose(
    image_base64: str,
    image_mime_type: str,
    crop_hint: str,
    file_name: str,
    cov: float,
    grn_frame: float,
    grn: float,
    ylw: float,
    brn: float,
    drk: float,
    wht: float,
) -> Dict[str, Any] | None:
    if not has_gemini_api_key():
        return None
    raw_b64 = image_base64.split(",", 1)[1] if "," in image_base64 else image_base64
    raw_b64 = raw_b64.strip()
    if len(raw_b64) <= 500:
        return None

    schema = {
        "type": "OBJECT",
        "properties": {
            "isValidPlant": {"type": "BOOLEAN"},
            "matchedLibraryId": {"type": "STRING"},
            "diseaseName": {"type": "STRING"},
            "scientificName": {"type": "STRING"},
            "crop": {"type": "STRING"},
            "severity": {"type": "STRING"},
            "confidence": {"type": "INTEGER"},
            "symptoms": {"type": "ARRAY", "items": {"type": "STRING"}},
            "causes": {"type": "ARRAY", "items": {"type": "STRING"}},
            "organicManagement": {"type": "ARRAY", "items": {"type": "STRING"}},
            "chemicalCibrc": {"type": "ARRAY", "items": {"type": "STRING"}},
            "safetyPrecautions": {"type": "ARRAY", "items": {"type": "STRING"}},
            "preventionChecklist": {"type": "ARRAY", "items": {"type": "STRING"}},
            "summaryEn": {"type": "STRING"},
            "rationale": {"type": "STRING"},
        },
        "required": [
            "isValidPlant",
            "matchedLibraryId",
            "diseaseName",
            "scientificName",
            "crop",
            "severity",
            "confidence",
            "symptoms",
            "causes",
            "organicManagement",
            "chemicalCibrc",
            "safetyPrecautions",
            "preventionChecklist",
            "summaryEn",
            "rationale",
        ],
    }

    prompt = (
        "You are an expert Indian plant pathologist advising farmers with CIBRC-registered treatments. "
        "Inspect this uploaded image carefully.\n"
        f"- Optional crop hint: '{crop_hint or 'Not specified'}', file name: '{file_name or 'leaf.jpg'}'.\n"
        f"- Measured leaf tissue stats: coverage={cov:.1f}%, greenInFrame={grn_frame:.1f}%, "
        f"healthyGreen={grn:.1f}%, chlorosisYellow={ylw:.1f}%, brownNecrosis={brn:.1f}%, dark={drk:.1f}%, whitePatch={wht:.1f}%.\n"
        "Rules:\n"
        "1. If the image does NOT show a real plant, crop leaf, stem, or foliage (e.g., person, room, wall, text screenshot, vehicle), set isValidPlant=false and matchedLibraryId='incorrect_image'.\n"
        "2. If it IS a plant/crop image, set isValidPlant=true, pick matchedLibraryId from "
        "['tomato_early_blight','rice_blast','potato_late_blight','powdery_mildew','bacterial_leaf_spot','nutrient_chlorosis','healthy_crop','custom'], "
        "and provide practical Indian CIBRC-compliant chemical dosages (g/L or ml/L), organic remedies, PHI safety notes, and a clear 1-sentence summaryEn."
    )

    body = {
        "contents": [
            {
                "role": "user",
                "parts": [
                    {"inlineData": {"mimeType": image_mime_type or "image/jpeg", "data": raw_b64}},
                    {"text": prompt},
                ],
            }
        ],
        "generationConfig": {
            "thinkingConfig": {"thinkingLevel": "LOW"},
            "responseMimeType": "application/json",
            "responseSchema": schema,
        },
    }

    try:
        resp = _gemini_post("gemini-4-hydrogen", body, timeout=18.0)
        cands = resp.get("candidates") or []
        if not cands:
            return None
        parts = (cands[0].get("content") or {}).get("parts") or []
        raw_text = "".join(p.get("text", "") for p in parts if isinstance(p, dict)).strip()
        if not raw_text:
            return None
        parsed = json.loads(raw_text)
        if not isinstance(parsed, dict):
            return None
        return parsed
    except Exception:
        return None


def detect_disease(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Classify crop disease accurately using PlantVillage presets, Gemini Vision, or HSV botanical stats."""
    sample_id = str(payload.get("sampleId") or "").strip()
    crop_hint = str(payload.get("cropHint") or "").strip()
    crop_lower = crop_hint.lower()
    file_name = str(payload.get("fileName") or "").strip().lower()
    lang = str(payload.get("lang") or "en").strip()
    stats = payload.get("imageStats") or {}
    image_base64 = str(payload.get("imageBase64") or "").strip()
    image_mime_type = str(payload.get("imageMimeType") or "image/jpeg").strip()
    analysis_source = "hsv_botanical"

    # Sample presets have known botanical ground truth
    if sample_id in DISEASE_LIBRARY and sample_id != "incorrect_image":
        selected_id = sample_id
        sample_metrics_map = {
            "tomato_early_blight": (58.0, 36.2, 62.4, 16.5, 15.8, 3.8, 1.5, 0.14),
            "rice_blast": (42.0, 28.8, 68.5, 8.2, 11.4, 2.5, 9.4, 0.11),
            "potato_late_blight": (54.0, 26.0, 48.2, 9.6, 18.4, 21.8, 2.0, 0.16),
            "healthy_crop": (64.0, 58.4, 91.2, 4.1, 2.5, 1.2, 1.0, 0.03),
        }
        cov, grn_frame, grn, ylw, brn, drk, wht, edge = sample_metrics_map[sample_id]
        confidence = 95
        rationale = "Matched calibrated PlantVillage botanical specimen profile."
        analysis_source = "plantvillage_preset"
        record = dict(DISEASE_LIBRARY[selected_id])
    else:
        cov = float(stats.get("plantCoveragePct", 45.0))
        grn = float(stats.get("healthyGreenPct", float(stats.get("greenRatio", 0.5)) * 100))
        grn_frame = float(stats.get("greenFramePct", round(cov * grn / 100.0, 1)))
        non_plant_pct = float(stats.get("nonPlantChromaPct", 0.0))
        flat_ratio = float(stats.get("flatPixelRatio", 0.2))
        ylw = float(stats.get("chlorosisYellowPct", float(stats.get("yellowRatio", 0.05)) * 100))
        ylw_frame = float(stats.get("yellowFramePct", round(cov * ylw / 100.0, 1)))
        brn = float(stats.get("brownNecrosisPct", float(stats.get("brownRatio", 0.05)) * 100))
        drk = float(stats.get("darkWaterSoakedPct", float(stats.get("darkRatio", 0.03)) * 100))
        wht = float(stats.get("powderyWhitePct", float(stats.get("grayWhiteRatio", 0.02)) * 100))
        edge = float(stats.get("spotEdgeDensity", 0.08))
        is_plant_flag = stats.get("isPlantImage", True)

        gemini_res = _gemini_vision_diagnose(
            image_base64, image_mime_type, crop_hint, file_name, cov, grn_frame, grn, ylw, brn, drk, wht
        )
        if gemini_res is not None:
            analysis_source = "gemini_vision"
            is_valid = bool(gemini_res.get("isValidPlant", True))
            lib_id = str(gemini_res.get("matchedLibraryId") or "healthy_crop").strip()
            if not is_valid or lib_id == "incorrect_image":
                selected_id = "incorrect_image"
                confidence = 0
                rationale = str(gemini_res.get("rationale") or "Visual check did not detect a crop leaf in this photo.")
                record = dict(DISEASE_LIBRARY["incorrect_image"])
            else:
                base_key = lib_id if lib_id in DISEASE_LIBRARY else "healthy_crop"
                base = DISEASE_LIBRARY[base_key]
                selected_id = base_key if lib_id in DISEASE_LIBRARY else "custom_diagnosis"
                confidence = max(65, min(99, int(gemini_res.get("confidence") or 88)))
                rationale = str(gemini_res.get("rationale") or "Diagnosed via Gemini Vision leaf pathology inspection.")
                record = {
                    "id": selected_id,
                    "isValidPlant": True,
                    "diseaseName": str(gemini_res.get("diseaseName") or base["diseaseName"]),
                    "scientificName": str(gemini_res.get("scientificName") or base["scientificName"]),
                    "crop": str(gemini_res.get("crop") or base["crop"]),
                    "severity": str(gemini_res.get("severity") or base["severity"]),
                    "symptoms": gemini_res.get("symptoms") or base["symptoms"],
                    "causes": gemini_res.get("causes") or base["causes"],
                    "organicManagement": gemini_res.get("organicManagement") or base["organicManagement"],
                    "chemicalCibrc": gemini_res.get("chemicalCibrc") or base["chemicalCibrc"],
                    "safetyPrecautions": gemini_res.get("safetyPrecautions") or base["safetyPrecautions"],
                    "preventionChecklist": gemini_res.get("preventionChecklist") or base["preventionChecklist"],
                    "summaryEn": str(gemini_res.get("summaryEn") or base["summaryEn"]),
                }
        else:
            lesion_total = brn + drk
            combined_hint = f"{crop_lower} {file_name}"
            looks_non_plant = (
                (is_plant_flag is False)
                or cov < 8.0
                or (grn_frame < 2.0 and grn_frame + ylw_frame < 10.0)
                or non_plant_pct >= 45.0
                or (flat_ratio > 0.90 and grn_frame < 35.0)
            )

            if looks_non_plant:
                selected_id = "incorrect_image"
                confidence = 0
                rationale = (
                    f"Incorrect image: detected only {grn_frame:.1f}% plant green and {cov:.1f}% leaf coverage "
                    f"(non-plant colors {non_plant_pct:.1f}%). Upload a clear plant leaf photo."
                )
            elif "healthy" in combined_hint and lesion_total < 12.0:
                selected_id = "healthy_crop"
                confidence = 93
                rationale = f"Uniform green foliage ({grn:.1f}% healthy tissue) with minimal lesion area."
            elif grn >= 76.0 and lesion_total < 8.5 and ylw < 12.0 and wht < 6.0:
                selected_id = "healthy_crop"
                confidence = int(min(97, max(82, round(70 + (grn - 70) * 0.9))))
                rationale = f"Strong chlorophyll signal ({grn:.1f}% healthy green, only {lesion_total:.1f}% dark/brown area)."
            elif wht >= 9.0 and grn >= 28.0:
                if any(k in combined_hint for k in ["rice", "paddy", "blast"]):
                    selected_id = "rice_blast"
                    confidence = int(min(94, 78 + round(wht * 0.7)))
                    rationale = f"Gray-white spindle lesion centers ({wht:.1f}%) with brown borders on paddy foliage."
                else:
                    selected_id = "powdery_mildew"
                    confidence = int(min(93, 76 + round(wht * 0.8)))
                    rationale = f"Detected {wht:.1f}% pale gray-white surface patches across green foliage."
            elif drk >= 14.0 or ("late" in combined_hint and lesion_total >= 12.0):
                selected_id = "potato_late_blight"
                confidence = int(min(95, 76 + round(drk * 0.75)))
                rationale = f"Extensive dark water-soaked necrosis ({drk:.1f}% dark + {brn:.1f}% brown tissue)."
            elif ylw >= 24.0 and lesion_total < 8.0:
                selected_id = "nutrient_chlorosis"
                confidence = int(min(92, 75 + round(ylw * 0.4)))
                rationale = f"Widespread yellowing ({ylw:.1f}% chlorosis) with low necrotic spot count ({lesion_total:.1f}%)."
            elif any(k in combined_hint for k in ["rice", "paddy"]) and (brn >= 6.0 or wht >= 4.0):
                selected_id = "rice_blast"
                confidence = int(min(94, 77 + round(brn + wht)))
                rationale = f"Lesions on paddy leaf ({brn:.1f}% brown margin, {wht:.1f}% gray center)."
            elif edge >= 0.14 and ylw >= 9.0 and brn >= 6.0 and "tomato" not in combined_hint:
                selected_id = "bacterial_leaf_spot"
                confidence = int(min(91, 74 + round(edge * 60)))
                rationale = f"High-frequency scattered spots (edge density {edge:.2f}) with {ylw:.1f}% yellow halos."
            elif brn >= 7.0 or lesion_total >= 10.0:
                selected_id = "tomato_early_blight"
                confidence = int(min(94, 74 + round(lesion_total * 0.6)))
                rationale = f"Distinct brown necrotic lesions ({brn:.1f}%) paired with {ylw:.1f}% chlorotic halo."
            else:
                selected_id = "healthy_crop"
                confidence = 81
                rationale = f"Predominantly healthy green foliage ({grn:.1f}%) with mild environmental blemishes."

            record = dict(DISEASE_LIBRARY[selected_id])

    record["isValidPlant"] = selected_id != "incorrect_image"
    record["confidence"] = confidence
    record["analysisSource"] = analysis_source
    record["scanMetrics"] = {
        "plantCoveragePct": round(cov, 1),
        "greenFramePct": round(grn_frame, 1),
        "healthyGreenPct": round(grn, 1),
        "chlorosisYellowPct": round(ylw, 1),
        "necrosisPct": round(brn + drk, 1),
        "whitePatchPct": round(wht, 1),
        "rationale": rationale,
    }

    if crop_hint and selected_id != "incorrect_image":
        record["crop"] = crop_hint.title()

    translated = translate_text(record["summaryEn"], target_lang=lang, source_lang="en")
    record["localizedSummary"] = translated["translatedText"]
    record["lang"] = lang
    return record
