"""Indian agricultural pest identification and 4-Tier IPM advisory engine."""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from python_app.translation_engine import translate_text

PEST_LIBRARY: Dict[str, Dict[str, Any]] = {
    "fall_armyworm": {
        "id": "fall_armyworm",
        "pestName": "Fall Armyworm",
        "scientificName": "Spodoptera frugiperda",
        "primaryCrops": ["Maize", "Sorghum", "Sugarcane"],
        "etl": "5% plants with fresh whorl feeding damage in early vegetative stage or 10% in mid-whorl stage",
        "identificationCue": "Inverted 'Y' mark on head capsule, 4 black spots in square on 8th abdominal segment, ragged whorl windows with moist sawdust-like frass.",
        "tiers": {
            "cultural": [
                "Deep summer ploughing to expose pupae to predatory birds",
                "Intercrop maize with pulses (pigeonpea/blackgram) and plant Napier grass border traps",
                "Apply sand + lime (9:1 ratio) or dry wood ash into leaf whorls during early instar attack",
            ],
            "biological": [
                "Install pheromone traps @ 5 traps/acre for monitoring and 15 traps/acre for mass trapping",
                "Release egg parasitoid Trichogramma pretiosum @ 50,000/acre twice at weekly intervals",
                "Spray Azadirachtin 1500 ppm @ 5 ml/L or Metarhizium rileyi @ 5 g/L directed into the whorl",
            ],
            "chemicalCibrc": [
                "Emamectin Benzoate 5% SG @ 0.4 g/L directed into maize whorl (80 g/acre)",
                "Spinetoram 11.7% SC @ 0.5 ml/L for severe third-instar infestation",
                "Chlorantraniliprole 18.5% SC @ 0.4 ml/L as rotation chemistry",
            ],
            "ppeAndSafety": [
                "Use high-volume knapsack sprayer with flat-fan nozzle aimed into whorl; avoid spraying in midday heat",
                "Wear impervious gloves, N95/cloth mask, goggles, and full boots",
                "Do not feed treated green maize fodder to dairy cattle for 14 days post-spray",
            ],
        },
        "summaryEn": "Fall Armyworm detected in maize whorl. Apply neem-based spray or Emamectin Benzoate.",
    },
    "pink_bollworm": {
        "id": "pink_bollworm",
        "pestName": "Pink Bollworm",
        "scientificName": "Pectinophora gossypiella",
        "primaryCrops": ["Cotton (Bt & Non-Bt)", "Okra"],
        "etl": "8 male moths caught per pheromone trap for 3 consecutive nights or >10% rosetted flowers / damaged green bolls",
        "identificationCue": "Rosette-shaped closed cotton flowers; pink-banded larva boring inside green bolls causing stained lint and premature boll opening.",
        "tiers": {
            "cultural": [
                "Terminate cotton crop on schedule (avoid extending ratoon crop beyond 180 days)",
                "Install pheromone traps @ 5/acre from 45 days after sowing (DAS)",
                "Collect and destroy fallen squares and rosette flowers; graze sheep/goats only after final picking",
            ],
            "biological": [
                "Release Trichogramma bactrae @ 60,000 eggs/acre at flower initiation",
                "Spray Neem oil 1500 ppm @ 5 ml/L or Bacillus thuringiensis (Bt) @ 2 g/L at squaring",
                "Install bird perches @ 10/acre to encourage insectivorous birds",
            ],
            "chemicalCibrc": [
                "Profenofos 50% EC @ 2 ml/L or Thiodicarb 75% WP @ 1.5 g/L at early boll damage",
                "Fenpropathrin 10% EC @ 1 ml/L or Cypermethrin 10% EC only in late reproductive stage if ETL crossed",
                "Avoid synthetic pyrethroids early in season to prevent whitefly resurgence",
            ],
            "ppeAndSafety": [
                "Wear elbow-length chemical gloves, apron, mask, and eye shield during mixing",
                "Maintain 15-day interval before cotton picking after Profenofos spray",
                "Store unused pesticide containers locked away from food and livestock feed",
            ],
        },
        "summaryEn": "Install pheromone traps at 5 traps per acre to monitor pest activity.",
    },
    "brown_planthopper": {
        "id": "brown_planthopper",
        "pestName": "Brown Planthopper (BPH)",
        "scientificName": "Nilaparvata lugens",
        "primaryCrops": ["Rice (Paddy)"],
        "etl": "10 hoppers per hill at vegetative stage or 15-20 hoppers per hill at booting/heading stage",
        "identificationCue": "Circular patches of yellowing and drying paddy plants ('Hopperburn'); brown nymphs clustered near stem base just above water level.",
        "tiers": {
            "cultural": [
                "Leave 30 cm alleyways every 2 meters of paddy transplanting for sunlight and airflow",
                "Drain standing water from paddy field for 3-4 days upon early hopper sighting",
                "Avoid excess nitrogenous urea; apply potash to strengthen paddy culms",
            ],
            "biological": [
                "Conserve natural mirid bugs (Cyrtorhinus lividipennis) and wolf spiders",
                "Spray Neem oil 1500 ppm @ 3 ml/L directed at the base of rice tillers",
                "Avoid broad-spectrum organophosphates that wipe out spider predators",
            ],
            "chemicalCibrc": [
                "Pymetrozine 50% WG @ 0.6 g/L directed strictly toward stem base (120 g/acre)",
                "Dinotefuran 20% SG @ 0.4 g/L or Triflumezopyrim 10% SC @ 0.48 ml/L",
                "Buprofezin 25% SC @ 1.6 ml/L for nymphal stage suppression",
            ],
            "ppeAndSafety": [
                "Walk backward while spraying paddy alleyways to avoid brushing wet foliage",
                "Wear waterproof boots, mask, and full-sleeve protective wear",
                "Follow 21-day Pre-Harvest Interval before draining for harvest",
            ],
        },
        "summaryEn": "Ensure proper field drainage to prevent root rot and fungal spread.",
    },
    "whitefly": {
        "id": "whitefly",
        "pestName": "Silverleaf / Cotton Whitefly",
        "scientificName": "Bemisia tabaci",
        "primaryCrops": ["Cotton", "Tomato", "Chilli", "Okra", "Blackgram"],
        "etl": "6-8 adults per leaf on middle canopy leaves or initial appearance of leaf curl virus symptoms",
        "identificationCue": "Tiny chalk-white winged adults fluttering when leaves are shaken; sticky honeydew, black sooty mold, and upward leaf curling.",
        "tiers": {
            "cultural": [
                "Install yellow sticky traps @ 20-25 traps/acre at crop canopy height",
                "Raise 2 rows of tall barrier crop (maize/sorghum) around chilli or tomato plots",
                "Rogue out viral leaf-curl plants early and weed out alternate hosts like Parthenium",
            ],
            "biological": [
                "Spray Neem oil 1500 ppm @ 3 ml/L + soapnut/wetting agent on leaf undersides",
                "Apply Verticillium lecanii (Lecanicillium) @ 5 g/L during humid evening hours",
                "Conserve Chrysoperla (green lacewing) predators",
            ],
            "chemicalCibrc": [
                "Pyriproxyfen 10% EC @ 2 ml/L (Insect Growth Regulator targeting nymphs and eggs)",
                "Diafenthiuron 50% WP @ 1.2 g/L or Flonicamid 50% WG @ 0.4 g/L",
                "Spiromesifen 22.9% SC @ 1 ml/L for nymphal stages",
            ],
            "ppeAndSafety": [
                "Coat leaf undersides carefully without exceeding recommended dosage",
                "Avoid spraying during bee foraging hours (09:00-15:00)",
                "Wash hands and face thoroughly with soap and water immediately after spraying",
            ],
        },
        "summaryEn": "Spray neem oil 1500 ppm at 3 ml per liter of water in the evening.",
    },
}


def detect_pest(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Identify Indian crop pest and return 4-Tier IPM advisory."""
    pest_id = str(payload.get("pestId") or "").strip().lower()
    crop = str(payload.get("crop") or "").strip().lower()
    symptom_text = str(payload.get("symptomText") or "").strip().lower()
    lang = str(payload.get("lang") or "en").strip()

    chosen_id = "fall_armyworm"
    if pest_id in PEST_LIBRARY:
        chosen_id = pest_id
    else:
        combined = f"{crop} {symptom_text}"
        if any(k in combined for k in ["bollworm", "pink", "rosette", "cotton", "boll"]):
            chosen_id = "pink_bollworm"
        elif any(k in combined for k in ["hopper", "bph", "hopperburn", "paddy", "rice", "base"]):
            chosen_id = "brown_planthopper"
        elif any(k in combined for k in ["whitefly", "sticky", "sooty", "curl", "chilli", "tomato", "yellow"]):
            chosen_id = "whitefly"
        elif any(k in combined for k in ["armyworm", "whorl", "maize", "corn", "frass", "rag"]):
            chosen_id = "fall_armyworm"

    record = dict(PEST_LIBRARY[chosen_id])
    translated = translate_text(record["summaryEn"], target_lang=lang, source_lang="en")
    record["localizedSummary"] = translated["translatedText"]
    record["lang"] = lang
    return record


def list_pests() -> List[Dict[str, str]]:
    return [
        {
            "id": p["id"],
            "pestName": p["pestName"],
            "scientificName": p["scientificName"],
            "primaryCrops": ", ".join(p["primaryCrops"]),
        }
        for p in PEST_LIBRARY.values()
    ]
