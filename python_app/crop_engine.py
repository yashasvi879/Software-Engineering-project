"""Seasonal & Soil Health Card crop recommendation engine for Indian states."""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from python_app.translation_engine import translate_text

SOIL_TYPES = [
    "Alluvial",
    "Black Cotton (Regur)",
    "Red & Yellow",
    "Laterite",
    "Arid / Sandy",
    "Mountain / Forest",
]

INDIAN_STATES_DISTRICTS: Dict[str, List[str]] = {
    "Andhra Pradesh": ["Guntur", "Krishna", "Kurnool", "East Godavari", "Anantapur", "Chittoor"],
    "Telangana": ["Warangal", "Nizamabad", "Karimnagar", "Khammam", "Nalgonda", "Medak"],
    "Karnataka": ["Mandya", "Belagavi", "Raichur", "Mysuru", "Dharwad", "Shivamogga"],
    "Tamil Nadu": ["Thanjavur", "Coimbatore", "Madurai", "Salem", "Erode", "Tiruchirappalli"],
    "Kerala": ["Palakkad", "Thrissur", "Wayanad", "Idukki", "Kottayam", "Alappuzha"],
    "Maharashtra": ["Nashik", "Nagpur", "Pune", "Kolhapur", "Jalgaon", "Solapur"],
    "Punjab": ["Ludhiana", "Amritsar", "Patiala", "Bathinda", "Jalandhar"],
    "Uttar Pradesh": ["Meerut", "Varanasi", "Lucknow", "Agra", "Kanpur", "Gorakhpur"],
    "Madhya Pradesh": ["Indore", "Sehore", "Ujjain", "Jabalpur", "Sagar"],
    "Gujarat": ["Rajkot", "Anand", "Surat", "Junagadh", "Mehsana"],
    "Rajasthan": ["Jaipur", "Kota", "Jodhpur", "Bikaner", "Udaipur"],
    "West Bengal": ["Bardhaman", "Hooghly", "Nadia", "Murshidabad", "Bankura"],
    "Bihar": ["Patna", "Muzaffarpur", "Bhagalpur", "Gaya", "Purnia"],
    "Odisha": ["Cuttack", "Sambalpur", "Puri", "Bargarh", "Koraput"],
}

CROP_CATALOG: List[Dict[str, Any]] = [
    {
        "name": "Paddy (Rice)",
        "seasons": ["Kharif", "Rabi"],
        "soils": ["Alluvial", "Black Cotton (Regur)", "Red & Yellow", "Laterite"],
        "phMin": 5.2,
        "phMax": 7.8,
        "targetN": 120,
        "targetP": 60,
        "targetK": 60,
        "durationDays": "120-135 days",
        "waterNeed": "High (Irrigated / Assured Rain)",
        "yieldRange": "22-28 quintals/acre",
        "mspNote": "MSP ~ Rs 2,300/quintal (Grade-A)",
        "states": ["Andhra Pradesh", "Telangana", "Tamil Nadu", "Kerala", "Karnataka", "West Bengal", "Punjab", "Uttar Pradesh", "Odisha", "Bihar"],
    },
    {
        "name": "Maize (Kharif / Rabi Corn)",
        "seasons": ["Kharif", "Rabi", "Zaid"],
        "soils": ["Alluvial", "Red & Yellow", "Black Cotton (Regur)", "Mountain / Forest"],
        "phMin": 5.8,
        "phMax": 7.5,
        "targetN": 120,
        "targetP": 60,
        "targetK": 40,
        "durationDays": "95-110 days",
        "waterNeed": "Moderate (Critical at tasseling & silking)",
        "yieldRange": "20-26 quintals/acre",
        "mspNote": "Strong poultry/starch feed demand; MSP ~ Rs 2,225/quintal",
        "states": ["Karnataka", "Telangana", "Andhra Pradesh", "Maharashtra", "Madhya Pradesh", "Bihar", "Tamil Nadu", "Rajasthan"],
    },
    {
        "name": "Cotton (Bt / Desi)",
        "seasons": ["Kharif"],
        "soils": ["Black Cotton (Regur)", "Alluvial", "Red & Yellow"],
        "phMin": 6.0,
        "phMax": 8.2,
        "targetN": 100,
        "targetP": 50,
        "targetK": 50,
        "durationDays": "155-175 days",
        "waterNeed": "Moderate (Drip boosts yield 30%)",
        "yieldRange": "10-14 quintals/acre (kapas)",
        "mspNote": "CCI MSP ~ Rs 7,121-7,521/quintal",
        "states": ["Telangana", "Maharashtra", "Gujarat", "Andhra Pradesh", "Karnataka", "Madhya Pradesh", "Punjab", "Rajasthan"],
    },
    {
        "name": "Groundnut (Peanut)",
        "seasons": ["Kharif", "Rabi", "Zaid"],
        "soils": ["Red & Yellow", "Alluvial", "Arid / Sandy"],
        "phMin": 5.8,
        "phMax": 7.2,
        "targetN": 25,
        "targetP": 50,
        "targetK": 45,
        "durationDays": "105-120 days",
        "waterNeed": "Low to Moderate (Pegging stage critical)",
        "yieldRange": "9-12 quintals/acre (pods)",
        "mspNote": "Oilseed MSP ~ Rs 6,783/quintal; gypsum improves pod fill",
        "states": ["Gujarat", "Andhra Pradesh", "Tamil Nadu", "Karnataka", "Rajasthan", "Telangana", "Maharashtra"],
    },
    {
        "name": "Wheat",
        "seasons": ["Rabi"],
        "soils": ["Alluvial", "Black Cotton (Regur)"],
        "phMin": 6.0,
        "phMax": 8.0,
        "targetN": 120,
        "targetP": 60,
        "targetK": 40,
        "durationDays": "115-130 days",
        "waterNeed": "Moderate (4-5 irrigations from CRI stage)",
        "yieldRange": "18-24 quintals/acre",
        "mspNote": "Assured procurement MSP ~ Rs 2,275-2,425/quintal",
        "states": ["Punjab", "Uttar Pradesh", "Madhya Pradesh", "Bihar", "Rajasthan", "Maharashtra", "Gujarat"],
    },
    {
        "name": "Chickpea (Bengal Gram / Chana)",
        "seasons": ["Rabi"],
        "soils": ["Black Cotton (Regur)", "Alluvial", "Red & Yellow"],
        "phMin": 6.0,
        "phMax": 7.8,
        "targetN": 20,
        "targetP": 45,
        "targetK": 20,
        "durationDays": "95-110 days",
        "waterNeed": "Low (Ideal for residual soil moisture)",
        "yieldRange": "7-10 quintals/acre",
        "mspNote": "Pulse MSP ~ Rs 5,650/quintal; fixes atmospheric nitrogen",
        "states": ["Madhya Pradesh", "Maharashtra", "Karnataka", "Andhra Pradesh", "Telangana", "Rajasthan", "Uttar Pradesh"],
    },
    {
        "name": "Soybean",
        "seasons": ["Kharif"],
        "soils": ["Black Cotton (Regur)", "Red & Yellow"],
        "phMin": 6.0,
        "phMax": 7.5,
        "targetN": 25,
        "targetP": 60,
        "targetK": 40,
        "durationDays": "95-105 days",
        "waterNeed": "Low to Moderate (Rainfed suitable)",
        "yieldRange": "8-11 quintals/acre",
        "mspNote": "MSP ~ Rs 4,892/quintal; enriches soil for Rabi wheat/gram",
        "states": ["Madhya Pradesh", "Maharashtra", "Rajasthan", "Karnataka", "Telangana"],
    },
    {
        "name": "Green Gram (Moong) / Summer Pulse",
        "seasons": ["Zaid", "Kharif", "Rabi"],
        "soils": ["Alluvial", "Red & Yellow", "Black Cotton (Regur)", "Arid / Sandy"],
        "phMin": 6.2,
        "phMax": 7.8,
        "targetN": 20,
        "targetP": 40,
        "targetK": 20,
        "durationDays": "60-70 days",
        "waterNeed": "Low (2-3 light irrigations in summer)",
        "yieldRange": "4-6 quintals/acre",
        "mspNote": "High MSP ~ Rs 8,682/quintal; short duration Zaid income",
        "states": ["Rajasthan", "Maharashtra", "Andhra Pradesh", "Telangana", "Tamil Nadu", "Odisha", "Uttar Pradesh", "Punjab", "Bihar"],
    },
    {
        "name": "Tomato / Chilli (Horticulture)",
        "seasons": ["Kharif", "Rabi", "Zaid"],
        "soils": ["Red & Yellow", "Alluvial", "Black Cotton (Regur)", "Laterite"],
        "phMin": 5.8,
        "phMax": 7.2,
        "targetN": 110,
        "targetP": 65,
        "targetK": 80,
        "durationDays": "110-140 days",
        "waterNeed": "Moderate (Drip + mulching strongly recommended)",
        "yieldRange": "80-120 quintals/acre (fresh)",
        "mspNote": "High value cash crop; pair with PMKSY drip subsidy",
        "states": ["Andhra Pradesh", "Telangana", "Karnataka", "Maharashtra", "Tamil Nadu", "Madhya Pradesh", "West Bengal", "Kerala"],
    },
    {
        "name": "Pearl Millet (Bajra) / Sorghum",
        "seasons": ["Kharif", "Zaid"],
        "soils": ["Arid / Sandy", "Red & Yellow", "Black Cotton (Regur)"],
        "phMin": 5.5,
        "phMax": 8.4,
        "targetN": 60,
        "targetP": 35,
        "targetK": 30,
        "durationDays": "80-95 days",
        "waterNeed": "Very Low (Drought-resilient millet)",
        "yieldRange": "8-12 quintals/acre",
        "mspNote": "Shree Anna Millet MSP ~ Rs 2,625/quintal",
        "states": ["Rajasthan", "Gujarat", "Maharashtra", "Karnataka", "Telangana", "Andhra Pradesh", "Tamil Nadu", "Uttar Pradesh"],
    },
    {
        "name": "Black Pepper / Cardamom / Plantation Intercrop",
        "seasons": ["Kharif", "Rabi"],
        "soils": ["Laterite", "Mountain / Forest", "Red & Yellow"],
        "phMin": 5.0,
        "phMax": 6.5,
        "targetN": 70,
        "targetP": 45,
        "targetK": 90,
        "durationDays": "Perennial (Harvest Dec-Mar)",
        "waterNeed": "Moderate (Humid Western Ghats / Hill climate)",
        "yieldRange": "4-7 quintals/acre (dry spice)",
        "mspNote": "High export spice value; shade & organic mulch critical",
        "states": ["Kerala", "Karnataka", "Tamil Nadu"],
    },
    {
        "name": "Watermelon / Cucumber (Zaid)",
        "seasons": ["Zaid"],
        "soils": ["Alluvial", "Arid / Sandy", "Red & Yellow"],
        "phMin": 6.0,
        "phMax": 7.5,
        "targetN": 80,
        "targetP": 50,
        "targetK": 60,
        "durationDays": "70-85 days",
        "waterNeed": "Moderate (Drip + silver mulch ideal)",
        "yieldRange": "90-130 quintals/acre",
        "mspNote": "Peak summer market price window (Mar-May)",
        "states": ["Uttar Pradesh", "Andhra Pradesh", "Telangana", "Karnataka", "Tamil Nadu", "Maharashtra", "West Bengal", "Gujarat", "Rajasthan"],
    },
]


def _score_crop(crop: Dict[str, Any], season: str, state: str, soil: str, ph: float, n: float, p: float, k: float, irrigation: str) -> int:
    score = 40
    if season in crop["seasons"]:
        score += 25
    else:
        score -= 35
    if soil in crop["soils"]:
        score += 18
    if state in crop["states"]:
        score += 12
    if crop["phMin"] <= ph <= crop["phMax"]:
        score += 10
    else:
        dist = min(abs(ph - crop["phMin"]), abs(ph - crop["phMax"]))
        score -= int(min(20, dist * 12))

    if irrigation == "Rainfed" and "High" in crop["waterNeed"]:
        score -= 18
    elif irrigation == "Drip" and ("Horticulture" in crop["name"] or "Cotton" in crop["name"] or "Zaid" in crop["name"]):
        score += 8

    # Mild bonus for NPK alignment
    if n >= crop["targetN"] * 0.5:
        score += 3
    if p >= crop["targetP"] * 0.5:
        score += 2
    if k >= crop["targetK"] * 0.5:
        score += 2
    return max(15, min(98, score))


def _fertilizer_plan(target_n: float, target_p: float, target_k: float, soil_n: float, soil_p: float, soil_k: float) -> Dict[str, Any]:
    # Soil Health Card values are in kg/ha; convert ~40% available credit per acre scale
    # Target N/P/K in kg/ha -> compute deficit in kg/ha and convert to per-acre urea/DAP/MOP
    eff_n = soil_n * 0.28
    eff_p = soil_p * 0.45
    eff_k = soil_k * 0.25

    def_n = max(15.0, round(target_n - eff_n, 1))
    def_p = max(10.0, round(target_p - eff_p, 1))
    def_k = max(10.0, round(target_k - eff_k, 1))

    # Convert kg/ha deficit to kg/acre (divide by 2.471)
    acre_n = def_n / 2.471
    acre_p = def_p / 2.471
    acre_k = def_k / 2.471

    # DAP has 46% P2O5 and 18% N; MOP has 60% K2O; Urea has 46% N
    dap_kg = round(acre_p / 0.46, 1)
    n_from_dap = dap_kg * 0.18
    remaining_n = max(5.0, acre_n - n_from_dap)
    urea_kg = round(remaining_n / 0.46, 1)
    mop_kg = round(acre_k / 0.60, 1)

    return {
        "deficitKgPerHa": {"N": def_n, "P": def_p, "K": def_k},
        "perAcreBags": {
            "ureaKg": urea_kg,
            "dapKg": dap_kg,
            "mopKg": mop_kg,
        },
        "note": f"Basal: {dap_kg} kg DAP + {mop_kg} kg MOP + {round(urea_kg * 0.4, 1)} kg Urea/acre. Top-dress remaining {round(urea_kg * 0.6, 1)} kg Urea in 2 splits.",
    }


def recommend_crops(payload: Dict[str, Any]) -> Dict[str, Any]:
    season = str(payload.get("season") or "Kharif").strip()
    state = str(payload.get("state") or "Andhra Pradesh").strip()
    district = str(payload.get("district") or "Guntur").strip()
    soil = str(payload.get("soilType") or "Black Cotton (Regur)").strip()
    irrigation = str(payload.get("irrigation") or "Irrigated").strip()
    lang = str(payload.get("lang") or "en").strip()

    ph = float(payload.get("ph", 6.8))
    n_val = float(payload.get("nitrogen", 240))
    p_val = float(payload.get("phosphorus", 32))
    k_val = float(payload.get("potassium", 210))

    # Soil pH amendment guidance
    if ph < 5.5:
        ph_status = "Acidic Soil"
        ph_remedy = "Apply agricultural lime (Dolomite / CaCO3) @ 200-300 kg/acre 3 weeks before sowing."
    elif ph > 8.0:
        ph_status = "Alkaline / Sodic Soil"
        ph_remedy = "Apply agricultural Gypsum @ 400 kg/acre with green manuring (Dhaincha) and proper leaching."
    else:
        ph_status = "Optimal pH Range"
        ph_remedy = "Soil pH is ideal for nutrient availability. Maintain organic carbon with 4 tonnes FYM/acre."

    ranked = []
    for crop in CROP_CATALOG:
        score = _score_crop(crop, season, state, soil, ph, n_val, p_val, k_val, irrigation)
        if season not in crop["seasons"]:
            continue
        fert = _fertilizer_plan(crop["targetN"], crop["targetP"], crop["targetK"], n_val, p_val, k_val)
        ranked.append(
            {
                "name": crop["name"],
                "suitabilityScore": score,
                "durationDays": crop["durationDays"],
                "waterNeed": crop["waterNeed"],
                "yieldRange": crop["yieldRange"],
                "mspNote": crop["mspNote"],
                "fertilizerPlan": fert,
            }
        )

    ranked.sort(key=lambda x: x["suitabilityScore"], reverse=True)
    top_crops = ranked[:4]

    summary_en = (
        f"Check soil pH and NPK levels using your Soil Health Card before basal fertilizer application."
    )
    localized_summary = translate_text(summary_en, target_lang=lang, source_lang="en")["translatedText"]

    return {
        "season": season,
        "state": state,
        "district": district,
        "soilType": soil,
        "irrigation": irrigation,
        "soilProfile": {
            "ph": ph,
            "phStatus": ph_status,
            "phRemedy": ph_remedy,
            "nitrogenStatus": "Low" if n_val < 280 else ("Medium" if n_val <= 560 else "High"),
            "phosphorusStatus": "Low" if p_val < 11 else ("Medium" if p_val <= 25 else "High"),
            "potassiumStatus": "Low" if k_val < 120 else ("Medium" if k_val <= 280 else "High"),
        },
        "recommendations": top_crops,
        "localizedSummary": localized_summary,
        "lang": lang,
    }
