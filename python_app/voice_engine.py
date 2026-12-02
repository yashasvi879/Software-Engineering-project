"""Multilingual Voice Assistant intent router (en, te, kn, hi, ml, ta)."""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from python_app.translation_engine import transcribe_audio_with_gemini, translate_text

INTENT_RULES = [
    {
        "module": "disease",
        "keywords": [
            "disease", "blight", "spot", "leaf", "blast", "fungus", "rot", "yellow", "scan",
            "తెగులు", "ఆకు", "మాడు", "రೋಗ", "ಎಲೆ", "रोग", "पत्ती", "झुलसा", "രോഗം", "ഇല", "நோய்", "இலை",
        ],
        "replyEn": "Opening Crop Disease Detection. Upload a leaf photo or test a PlantVillage leaf sample.",
    },
    {
        "module": "pest",
        "keywords": [
            "pest", "insect", "worm", "armyworm", "bollworm", "whitefly", "hopper", "ipm", "trap",
            "పురుగు", "దోమ", "ಕೀಟ", "हुळु", "कीट", "सुंडी", "കീടം", "പൂച്ചി", "பூச்சி", "புழு",
        ],
        "replyEn": "Opening Pest Identification and 4-Tier IPM guidance for Indian crops.",
    },
    {
        "module": "crops",
        "keywords": [
            "crop", "soil", "fertilizer", "urea", "dap", "npk", "ph", "kharif", "rabi", "zaid", "recommend", "sow",
            "పంట", "నేల", "ఎరువు", "ಬೆಳೆ", "ಮಣ್ಣು", "ಗೊಬ್ಬರ", "फसल", "मिट्टी", "खाद", "വിള", "മണ്ണ്", "വളം", "பயிர்", "மண்", "உரம்",
        ],
        "replyEn": "Opening Seasonal and Soil Health Card Crop Advisor. Enter your pH and NPK levels.",
    },
    {
        "module": "schemes",
        "keywords": [
            "scheme", "subsidy", "kisan", "pmfby", "insurance", "kusum", "drip", "loan", "kcc", "rythu", "government",
            "పథకం", "సబ్సిడీ", "బీమా", "ಯೋಜನೆ", "ಸಬ್ಸಿಡಿ", "योजना", "सब्सिडी", "किसान", "പദ്ധതി", "സബ്സിഡി", "திட்டம்", "மானியம்",
        ],
        "replyEn": "Opening Government Schemes Eligibility Calculator for PM-KISAN, PMFBY, PMKSY, and state benefits.",
    },
    {
        "module": "weather",
        "keywords": [
            "weather", "rain", "spray", "wind", "humidity", "forecast", "temperature", "radar",
            "వాతావరణం", "వర్షం", "పిచికారీ", "ಹವಾಮಾನ", "ಮಳೆ", "मौसम", "बारिश", "छिड़काव", "കാലാവസ്ഥ", "മഴ", "வானிலை", "மழை",
        ],
        "replyEn": "Opening Weather and Disease Risk Radar to check fungal risk and safe spraying windows.",
    },
    {
        "module": "translator",
        "keywords": [
            "translate", "language", "telugu", "kannada", "hindi", "malayalam", "tamil", "english",
            "అనువాదం", "భాష", "ಅನುವಾದ", "ಭಾಷೆ", "अनुवाद", "भाषा", "വിവർത്തനം", "மொழிபெயர்",
        ],
        "replyEn": "Opening the 6-language Agricultural Voice and Text Translator.",
    },
    {
        "module": "records",
        "keywords": [
            "record", "history", "profile", "save", "export", "settings", "log",
            "రికార్డు", "చరిత్ర", "ದಾಖಲೆ", "इतिहास", "रिकॉर्ड", "രേഖ", "பதிவு",
        ],
        "replyEn": "Opening Farm Records and Farmer Profile settings.",
    },
]


def route_voice_command(payload: Dict[str, Any]) -> Dict[str, Any]:
    transcript = str(payload.get("transcript") or "").strip()
    audio_b64 = str(payload.get("audioBase64") or "").strip()
    mime_type = str(payload.get("mimeType") or "audio/webm").strip()
    lang = str(payload.get("lang") or "en").strip()

    if not transcript and audio_b64:
        transcript = transcribe_audio_with_gemini(audio_b64, mime_type=mime_type, source_lang=lang)

    lower = transcript.lower()

    matched_module = "dashboard"
    reply_en = "Welcome to Agrovision. You can ask about crop diseases, pests, soil crop advice, schemes, or spraying weather."

    for rule in INTENT_RULES:
        if any(kw in lower for kw in rule["keywords"]):
            matched_module = rule["module"]
            reply_en = rule["replyEn"]
            break

    translated_reply = translate_text(reply_en, target_lang=lang, source_lang="en")["translatedText"]

    return {
        "transcript": transcript,
        "targetModule": matched_module,
        "replyEn": reply_en,
        "spokenReply": translated_reply,
        "lang": lang,
    }
