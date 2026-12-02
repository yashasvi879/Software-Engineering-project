"""6-language agricultural translation engine (en, te, kn, hi, ml, ta).

Combines:
1. Exact 6-language agricultural phrase bank
2. Keyless public translation fallback (Google GTX endpoint with short timeout)
3. Bidirectional offline glossary engine (never returns error or [Offline] stubs)
"""

from __future__ import annotations

import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Dict, List, Tuple

def _get_gemini_api_key() -> str | None:
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if key and key != "MY_GEMINI_API_KEY":
        return key
    env_path = Path(__file__).resolve().parent.parent / ".env"
    if env_path.is_file():
        try:
            for line in env_path.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if line.startswith("GEMINI_API_KEY="):
                    val = line.split("=", 1)[1].strip().strip('"').strip("'")
                    if val and val != "MY_GEMINI_API_KEY":
                        return val
        except Exception:
            pass
    return None


def has_gemini_api_key() -> bool:
    return bool(_get_gemini_api_key())


def _gemini_post(model: str, body: Dict[str, object], timeout: float = 20.0) -> Dict[str, object]:
    api_key = _get_gemini_api_key()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY_NOT_SET")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
            "User-Agent": "aistudio-build",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


SUPPORTED_LANGUAGES: Dict[str, str] = {
    "en": "English",
    "te": "Telugu",
    "kn": "Kannada",
    "hi": "Hindi",
    "ml": "Malayalam",
    "ta": "Tamil",
}

# Exact 6-language agricultural phrase bank
PHRASE_BANK: List[Dict[str, str]] = [
    {
        "en": "Spray neem oil 1500 ppm at 3 ml per liter of water in the evening.",
        "te": "సాయంత్రం లీటరు నీటికి 3 మి.లీ వేప నూనె 1500 ppm కలిపి పిచికారీ చేయండి.",
        "kn": "ಸಂಜೆ ಪ್ರತಿ ಲೀಟರ್ ನೀರಿಗೆ 3 ಮಿ.ಲೀ ಬೇವಿನ ಎಣ್ಣೆ 1500 ppm ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ.",
        "hi": "शाम को प्रति लीटर पानी में 3 मिली नीम का तेल 1500 ppm मिलाकर छिड़काव करें।",
        "ml": "വൈകുന്നേരം ഒരു ലിറ്റർ വെള്ളത്തിൽ 3 മില്ലി വേപ്പെണ്ണ 1500 ppm കലർത്തി തളിക്കുക.",
        "ta": "மாலையில் ஒரு லிட்டர் தண்ணீருக்கு 3 மி.லி வேப்பெண்ணெய் 1500 ppm கலந்து தெளிக்கவும்.",
    },
    {
        "en": "Avoid spraying when wind speed exceeds 12 km/h or rain is expected.",
        "te": "గాలి వేగం గంటకు 12 కి.మీ మించితే లేదా వర్షం వచ్చే అవకాశం ఉంటే పిచికారీ చేయవద్దు.",
        "kn": "ಗಾಳಿಯ ವೇಗ ಗಂಟೆಗೆ 12 ಕಿ.ಮೀ ಮೀರಿದಾಗ ಅಥವಾ ಮಳೆ ಬರುವ ಸಾಧ್ಯತೆ ಇದ್ದಾಗ ಸಿಂಪಡಣೆ ಮಾಡಬೇಡಿ.",
        "hi": "जब हवा की गति 12 किमी/घंटा से अधिक हो या बारिश की संभावना हो तो छिड़काव न करें।",
        "ml": "കാറ്റിന്റെ വേഗത മണിക്കൂറിൽ 12 കി.മീ കൂടുമ്പോഴോ മഴയ്ക്ക് സാധ്യതയുള്ളപ്പോഴോ തളിക്കരുത്.",
        "ta": "காற்றின் வேகம் மணிக்கு 12 கி.மீ தாண்டினாலோ மழை பெய்ய வாய்ப்பு இருந்தாலோ தெளிப்பதை தவிர்க்கவும்.",
    },
    {
        "en": "Remove and destroy heavily infected leaves away from the field.",
        "te": "తీవ్రంగా దెబ్బతిన్న ఆకులను తీసి పొలం నుండి దూరంగా నాశనం చేయండి.",
        "kn": "ತೀವ್ರವಾಗಿ ಸೋಂಕಿತ ಎಲೆಗಳನ್ನು ಕಿತ್ತು ಹೊಲದಿಂದ ದೂರ ನಾಶಪಡಿಸಿ.",
        "hi": "अधिक संक्रमित पत्तियों को तोड़कर खेत से दूर नष्ट कर दें।",
        "ml": "രോഗം ബാധിച്ച ഇലകൾ പറിച്ചെടുത്ത് കൃഷിയിടത്തിൽ നിന്ന് മാറ്റി നശിപ്പിക്കുക.",
        "ta": "தீவிரமாக பாதிக்கப்பட்ட இலைகளை அகற்றி வயலுக்கு வெளியே அழிக்கவும்.",
    },
    {
        "en": "Install pheromone traps at 5 traps per acre to monitor pest activity.",
        "te": "పురుగుల ఉధృతిని గమనించడానికి ఎకరానికి 5 ఫెరోమోన్ ట్రాప్‌లను అమర్చండి.",
        "kn": "ಕೀಟಗಳ ಚಲನವಲನ ಗಮನಿಸಲು ಎಕರೆಗೆ 5 ಫೆರೋಮೋನ್ ಬಲೆಗಳನ್ನು ಅಳವಡಿಸಿ.",
        "hi": "कीट गतिविधि की निगरानी के लिए प्रति एकड़ 5 फेरोमोन ट्रैप लगाएं।",
        "ml": "കീടങ്ങളുടെ സാന്നിധ്യം നിരീക്ഷിക്കാൻ ഏക്കറിന് 5 ഫിറമോൺ കെണികൾ സ്ഥാപിക്കുക.",
        "ta": "பூச்சி நடமாட்டத்தைக் கண்காணிக்க ஏக்கருக்கு 5 இனக்கவர்ச்சி பொறிகளை வைக்கவும்.",
    },
    {
        "en": "Ensure proper field drainage to prevent root rot and fungal spread.",
        "te": "వేరు కుళ్ళు మరియు శిలీంధ్ర వ్యాప్తిని అరికట్టడానికి పొలంలో నీరు నిల్వకుండా చూడండి.",
        "kn": "ಬೇರು ಕೊಳೆ ಮತ್ತು ಶಿಲೀಂಧ್ರ ಹರಡುವಿಕೆಯನ್ನು ತಡೆಯಲು ಹೊಲದಲ್ಲಿ ನೀರು ಬಸಿದು ಹೋಗುವ ವ್ಯವಸ್ಥೆ ಮಾಡಿ.",
        "hi": "जड़ सड़न और फफूंद के फैलाव को रोकने के लिए खेत में उचित जल निकासी रखें।",
        "ml": "വേരുചീയലും കുമിൾ വ്യാപനവും തടയാൻ കൃഷിയിടത്തിൽ നല്ല നീർവാർച്ച ഉറപ്പാക്കുക.",
        "ta": "வேர் அழுகல் மற்றும் பூஞ்சை பரவலைத் தடுக்க வயலில் சரியான வடிகால் வசதி செய்யவும்.",
    },
    {
        "en": "Your crop leaf appears healthy with no visible disease lesions.",
        "te": "మీ పంట ఆకు ఆరోగ్యంగా ఉంది, ఎటువంటి తెగులు మచ్చలు కనిపించడం లేదు.",
        "kn": "ನಿಮ್ಮ ಬೆಳೆಯ ಎಲೆ ಆರೋಗ್ಯಕರವಾಗಿದ್ದು ಯಾವುದೇ ರೋಗದ ಕಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
        "hi": "आपकी फसल की पत्ती स्वस्थ दिख रही है और कोई रोग के धब्बे नहीं हैं।",
        "ml": "നിങ്ങളുടെ വിളയുടെ ഇല ആരോഗ്യമുള്ളതാണ്, രോഗലക്ഷണങ്ങൾ ഒന്നും കാണുന്നില്ല.",
        "ta": "உங்கள் பயிர் இலை ஆரோக்கியமாக உள்ளது, நோய் புள்ளிகள் எதுவும் இல்லை.",
    },
    {
        "en": "Early Blight detected. Apply Mancozeb 75% WP at 2.5 grams per liter of water.",
        "te": "ఆకు మాడు తెగులు (ఎర్లీ బ్లైట్) గుర్తించబడింది. లీటరు నీటికి 2.5 గ్రాముల మాంకోజెబ్ 75% WP పిచికారీ చేయండి.",
        "kn": "ಆರಂಭಿಕ ಅಂಗಮಾರಿ ರೋಗ (ಅರ್ಲಿ ಬ್ಲೈಟ್) ಪತ್ತೆಯಾಗಿದೆ. ಪ್ರತಿ ಲೀಟರ್ ನೀರಿಗೆ 2.5 ಗ್ರಾಂ ಮ್ಯಾಂಕೋಜೆಬ್ 75% WP ಸಿಂಪಡಿಸಿ.",
        "hi": "अगेती झुलसा (अर्ली ब्लाइट) की पहचान हुई है। प्रति लीटर पानी में 2.5 ग्राम मैंकोज़ेब 75% WP का छिड़काव करें।",
        "ml": "ഏർലി ബ്ലൈറ്റ് രോഗം കണ്ടെത്തി. ഒരു ലിറ്റർ വെള്ളത്തിൽ 2.5 ഗ്രാം മാൻകോസെബ് 75% WP കലർത്തി തളിക്കുക.",
        "ta": "முன்கூட்டிய கருகல் நோய் கண்டறியப்பட்டது. லிட்டர் தண்ணீருக்கு 2.5 கிராம் மான்கோசெப் 75% WP தெளிக்கவும்.",
    },
    {
        "en": "Rice Blast detected. Spray Tricyclazole 75% WP at 0.6 grams per liter.",
        "te": "వరి అగ్గి తెగులు గుర్తించబడింది. లీటరు నీటికి 0.6 గ్రాముల ట్రైసైక్లాజోల్ 75% WP పిచికారీ చేయండి.",
        "kn": "ಭತ್ತದ ಬೆಂಕಿ ರೋಗ (ಬೆಂಕಿ ರೋಗ) ಪತ್ತೆಯಾಗಿದೆ. ಪ್ರತಿ ಲೀಟರ್‌ಗೆ 0.6 ಗ್ರಾಂ ಟ್ರೈಸೈಕ್ಲಾಜೋಲ್ 75% WP ಸಿಂಪಡಿಸಿ.",
        "hi": "धान का झोंका रोग (राइस ब्लास्ट) पाया गया है। प्रति लीटर पानी में 0.6 ग्राम ट्राइसाइक्लाज़ोल 75% WP का छिड़काव करें।",
        "ml": "നെല്ലിലെ കുലവാട്ടം (റൈസ് ബ്ലാസ്റ്റ്) കണ്ടെത്തി. ലിറ്ററിന് 0.6 ഗ്രാം ട്രൈസൈക്ലാസോൾ 75% WP തളിക്കുക.",
        "ta": "நெல் குலைநோய் கண்டறியப்பட்டது. லிட்டருக்கு 0.6 கிராம் டிரைசைக்ளாசோல் 75% WP தெளிக்கவும்.",
    },
    {
        "en": "Late Blight detected. Immediately drain excess moisture and spray Cymoxanil + Mancozeb.",
        "te": "లేట్ బ్లైట్ గుర్తించబడింది. వెంటనే అధిక తేమను తగ్గించి సైమోక్సానిల్ + మాంకోజెబ్ పిచికారీ చేయండి.",
        "kn": "ಲೇಟ್ ಬ್ಲೈಟ್ ಪತ್ತೆಯಾಗಿದೆ. ತಕ್ಷಣ ಹೆಚ್ಚುವರಿ ತೇವಾಂಶ ಬಸಿದು ಸೈಮೋಕ್ಸಾನಿಲ್ + ಮ್ಯಾಂಕೋಜೆಬ್ ಸಿಂಪಡಿಸಿ.",
        "hi": "पछेती झुलसा पाया गया है। तुरंत अतिरिक्त नमी निकालें और साइमोक्सैनिल + मैंकोज़ेब का छिड़काव करें।",
        "ml": "ലേറ്റ് ബ്ലൈറ്റ് കണ്ടെത്തി. അധിക ഈർപ്പം ഒഴിവാക്കി സൈമോക്സാനിൽ + മാൻകോസെബ് ഉടൻ തളിക്കുക.",
        "ta": "பின்பருவ கருகல் நோய் கண்டறியப்பட்டது. அதிக ஈரப்பதத்தை வடித்து சைமோக்சானில் + மான்கோசெப் தெளிக்கவும்.",
    },
    {
        "en": "Check soil pH and NPK levels using your Soil Health Card before basal fertilizer application.",
        "te": "ప్రాథమిక ఎరువులు వేసే ముందు మీ భూసార పరీక్ష కార్డు ద్వారా నేల pH మరియు NPK స్థాయిలను తనిఖీ చేయండి.",
        "kn": "ಮೂಲ ಗೊಬ್ಬರ ಹಾಕುವ ಮೊದಲು ನಿಮ್ಮ ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಮೂಲಕ ಮಣ್ಣಿನ pH ಮತ್ತು NPK ಮಟ್ಟವನ್ನು ಪರಿಶೀಲಿಸಿ.",
        "hi": "बुवाई के समय खाद डालने से पहले अपने मृदा स्वास्थ्य कार्ड से मिट्टी के pH और NPK स्तर की जांच करें।",
        "ml": "അടിവളം ഇടുന്നതിന് മുമ്പ് സോയിൽ ഹെൽത്ത് കാർഡ് ഉപയോഗിച്ച് മണ്ണിന്റെ pH ഉം NPK അളവും പരിശോധിക്കുക.",
        "ta": "அடி உரம் இடுவதற்கு முன் உங்கள் மண் வள அட்டை மூலம் மண்ணின் pH மற்றும் NPK அளவுகளை சரிபார்க்கவும்.",
    },
    {
        "en": "Wear gloves, mask, and protective eyewear while mixing and spraying crop protection chemicals.",
        "te": "పురుగుమందులు కలిపేటప్పుడు మరియు పిచికారీ చేసేటప్పుడు చేతి తొడుగులు, మాస్క్ మరియు కళ్ళద్దాలు ధరించండి.",
        "kn": "ಕೀಟನಾಶಕಗಳನ್ನು ಬೆರೆಸುವಾಗ ಮತ್ತು ಸಿಂಪಡಿಸುವಾಗ ಕೈಗವಸು, ಮಾಸ್ಕ್ ಮತ್ತು ರಕ್ಷಣಾತ್ಮಕ ಕನ್ನಡಕಗಳನ್ನು ಧರಿಸಿ.",
        "hi": "कृषि रसायनों को मिलाते और छिड़कते समय दस्ताने, मास्क और सुरक्षात्मक चश्मा जरूर पहनें।",
        "ml": "കീടനാശിനികൾ കലർത്തുമ്പോഴും തളിക്കുമ്പോഴും കയ്യുറകളും മാസ്കും സുരക്ഷാ കണ്ണടയും ധരിക്കുക.",
        "ta": "பயிர் பாதுகாப்பு மருந்துகளை கலக்கும்போதும் தெளிக்கும்போதும் கையுறை, முகக்கவசம் மற்றும் பாதுகாப்பு கண்ணாடி அணியவும்.",
    },
    {
        "en": "Apply fertilizer in split doses for better nutrient uptake and higher yield.",
        "te": "మెరుగైన పోషక శోషణ మరియు అధిక దిగుబడి కోసం ఎరువులను విడతల వారీగా వేయండి.",
        "kn": "ಉತ್ತಮ ಪೋಷಕಾಂಶ ಹೀರಿಕೊಳ್ಳುವಿಕೆ ಮತ್ತು ಹೆಚ್ಚಿನ ಇಳುವರಿಗಾಗಿ ಗೊಬ್ಬರವನ್ನು ಹಂತ ಹಂತವಾಗಿ ನೀಡಿ.",
        "hi": "बेहतर पोषक तत्व अवशोषण और अधिक उपज के लिए खाद को विभाजित खुराकों में डालें।",
        "ml": "മികച്ച പോഷക ആഗിരണത്തിനും ഉയർന്ന വിളവിനും വളങ്ങൾ തവണകളായി നൽകുക.",
        "ta": "சிறந்த ஊட்டச்சத்து ஏற்பு மற்றும் அதிக மகசூலுக்கு உரங்களை பிரித்து இடவும்.",
    },
    {
        "en": "Morning 6:00 to 9:30 AM is the safest window for foliar spraying today.",
        "te": "ఈరోజు ఆకులపై పిచికారీ చేయడానికి ఉదయం 6:00 నుండి 9:30 గంటల మధ్య సమయం అత్యంత సురక్షితం.",
        "kn": "ಇಂದು ಎಲೆಗಳ ಮೇಲೆ ಸಿಂಪಡಿಸಲು ಬೆಳಿಗ್ಗೆ 6:00 ರಿಂದ 9:30 ರವರೆಗೆ ಅತ್ಯಂತ ಸುರಕ್ಷಿತ ಸಮಯವಾಗಿದೆ.",
        "hi": "आज पत्तियों पर छिड़काव के लिए सुबह 6:00 से 9:30 बजे तक का समय सबसे सुरक्षित है।",
        "ml": "ഇന്ന് ഇലകളിൽ മരുന്ന് തളിക്കാൻ രാവിലെ 6:00 മുതൽ 9:30 വരെയാണ് ഏറ്റവും സുരക്ഷിതമായ സമയം.",
        "ta": "இன்று இலைவழித் தெளிப்புக்கு காலை 6:00 முதல் 9:30 மணி வரை மிகவும் பாதுகாப்பான நேரமாகும்.",
    },
    {
        "en": "Fall Armyworm detected in maize whorl. Apply neem-based spray or Emamectin Benzoate.",
        "te": "మొక్కజొన్న సుడిలో ఫాల్ ఆర్మీవార్మ్ గుర్తించబడింది. వేప మందు లేదా ఎమామెక్టిన్ బెంజోయేట్ పిచికారీ చేయండి.",
        "kn": "ಮೆಕ್ಕೆಜೋಳದ ಸುಳಿಯಲ್ಲಿ ಫಾಲ್ ಆರ್ಮಿವರ್ಮ್ ಕಂಡುಬಂದಿದೆ. ಬೇವಿನ ದ್ರಾವಣ ಅಥವಾ ಎಮಾಮೆಕ್ಟಿನ್ ಬೆಂಜೋಯೇಟ್ ಸಿಂಪಡಿಸಿ.",
        "hi": "मक्का के गोभ में फॉल आर्मीवर्म की पहचान हुई है। नीम आधारित स्प्रे या इमामेक्टिन बेंजोएट का प्रयोग करें।",
        "ml": "ചോളത്തിന്റെ കൂമ്പിൽ ഫാൾ ആർമി വേം കണ്ടെത്തി. വേപ്പെണ്ണ മിശ്രിതമോ ഇമാമെക്റ്റിൻ ബെൻസോയേറ്റോ തളിക്കുക.",
        "ta": "மக்காச்சோளக் குருத்தில் படைப்புழு கண்டறியப்பட்டது. வேம்பு கரைசல் அல்லது எமாமெக்டின் பென்சோயேட் தெளிக்கவும்.",
    },
    {
        "en": "Check eligibility for PM-KISAN and crop insurance under PMFBY before the season deadline.",
        "te": "సీజన్ గడువు ముగియకముందే పీఎం-కిసాన్ మరియు పీఎంఎఫ్‌బీవై పంట బీమా అర్హతను తనిఖీ చేయండి.",
        "kn": "ಋತುವಿನ ಕೊನೆಯ ದಿನಾಂಕದ ಮೊದಲು ಪಿಎಂ-ಕಿಸಾನ್ ಮತ್ತು ಪಿಎಂಎಫ್‌ಬಿವೈ ಬೆಳೆ ವಿಮೆಯ ಅರ್ಹತೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.",
        "hi": "सीजन की अंतिम तिथि से पहले पीएम-किसान और पीएमएफबीवाई फसल बीमा की पात्रता जांच लें।",
        "ml": "സീസൺ അവസാനിക്കുന്നതിന് മുമ്പ് പി.എം-കിസാൻ, പി.എം.എഫ്.ബി.വൈ വിള ഇൻഷുറൻസ് യോഗ്യത പരിശോധിക്കുക.",
        "ta": "பருவ காலக்கெடுவுக்கு முன் பி.எம்-கிசான் மற்றும் பி.எம்.எஃப்.பி.ஒய் பயிர் காப்பீட்டு தகுதியை சரிபார்க்கவும்.",
    },
    {
        "en": "Hold the crop leaf closer to the camera in clear daylight and analyze again.",
        "te": "పంట ఆకును స్పష్టమైన పగటి వెలుతురులో కెమెరాకు దగ్గరగా ఉంచి మళ్లీ పరీక్షించండి.",
        "kn": "ಬೆಳೆಯ ಎಲೆಯನ್ನು ಸ್ಪಷ್ಟ ಹಗಲು ಬೆಳಕಿನಲ್ಲಿ ಕ್ಯಾಮೆರಾಗೆ ಹತ್ತಿರ ಹಿಡಿದು ಮತ್ತೆ ಪರೀಕ್ಷಿಸಿ.",
        "hi": "फसल की पत्ती को साफ दिन की रोशनी में कैमरे के करीब रखकर फिर से जांच करें।",
        "ml": "വിളയുടെ ഇല തെളിഞ്ഞ പകൽ വെളിച്ചത്തിൽ ക്യാമറയ്ക്ക് അടുത്ത് പിടിച്ച് വീണ്ടും പരിശോധിക്കുക.",
        "ta": "பயிர் இலையை தெளிவான பகல் வெளிச்சத்தில் கேமராவுக்கு அருகில் பிடித்து மீண்டும் ஆய்வு செய்யவும்.",
    },
    {
        "en": "Incorrect image. Please upload or capture a clear photo of a plant or crop leaf.",
        "te": "తప్పు చిత్రం. దయచేసి మొక్క లేదా పంట ఆకు యొక్క స్పష్టమైన ఫోటోను అప్‌లోడ్ చేయండి లేదా తీయండి.",
        "kn": "ತಪ್ಪಾದ ಚಿತ್ರ. ದಯವಿಟ್ಟು ಸಸ್ಯ ಅಥವಾ ಬೆಳೆಯ ಎಲೆಯ ಸ್ಪಷ್ಟ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ತೆಗೆಯಿರಿ.",
        "hi": "गलत छवि। कृपया किसी पौधे या फसल की पत्ती की स्पष्ट फोटो अपलोड करें या खींचें।",
        "ml": "തെറ്റായ ചിത്രം. ദയവായി ഒരു ചെടിയുടെയോ വിളയുടെയോ ഇലയുടെ വ്യക്തമായ ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക.",
        "ta": "தவறான படம். தயவுசெய்து தாவரம் அல்லது பயிர் இலையின் தெளிவான படத்தை பதிவேற்றவும் அல்லது எடுக்கவும்.",
    },
]

# Bidirectional agricultural vocabulary table (en -> te, kn, hi, ml, ta)
GLOSSARY: Dict[str, Dict[str, str]] = {
    "early blight": {"te": "ఆకు మాడు తెగులు", "kn": "ಆರಂಭಿಕ ಅಂಗಮಾರಿ ರೋಗ", "hi": "अगेती झुलसा", "ml": "ഏർലി ബ്ലൈറ്റ്", "ta": "முன்கூட்டிய கருகல்"},
    "late blight": {"te": "లేట్ బ్లైట్ తెగులు", "kn": "ಲೇಟ್ ಬ್ಲೈಟ್ ರೋಗ", "hi": "पछेती झुलसा", "ml": "ലേറ്റ് ബ്ലൈറ്റ്", "ta": "பின்பருவ கருகல்"},
    "rice blast": {"te": "వరి అగ్గి తెగులు", "kn": "ಭತ್ತದ ಬೆಂಕಿ ರೋಗ", "hi": "धान का झोंका रोग", "ml": "നെല്ലിലെ കുലവാട്ടം", "ta": "நெல் குலைநோய்"},
    "fall armyworm": {"te": "ఫాల్ ఆర్మీవార్మ్", "kn": "ಫಾಲ್ ಆರ್ಮಿವರ್ಮ್", "hi": "फॉल आर्मीवर्म", "ml": "ഫാൾ ആർമി വേം", "ta": "படைப்புழு"},
    "pink bollworm": {"te": "గులాబీ రంగు కాయతొలుచు పురుగు", "kn": "ಗುಲಾಬಿ ಕಾಯಿಕೊರಕ", "hi": "गुलाबी सुंडी", "ml": "പിങ്ക് ബോൾവേം", "ta": "இளஞ்சிவப்பு காய்ப்புழு"},
    "brown planthopper": {"te": "సుడిదోమ", "kn": "ಕಂದು ಜಿಗಿಹುಳು", "hi": "भूरा माहू", "ml": "തവിട്ട് ചാഴി", "ta": "பழுப்பு தத்துப்பூச்சி"},
    "whitefly": {"te": "తెల్లదోమ", "kn": "ಬಿಳಿ ನೊಣ", "hi": "सफेद मक्खी", "ml": "വെള്ളീച്ച", "ta": "வெள்ளை ஈ"},
    "soil health card": {"te": "భూసార పరీక్ష కార్డు", "kn": "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್", "hi": "मृदा स्वास्थ्य कार्ड", "ml": "സോയിൽ ഹെൽത്ത് കാർഡ്", "ta": "மண் வள அட்டை"},
    "drip irrigation": {"te": "బిందు సేద్యం", "kn": "ಹನಿ ನೀರಾವರಿ", "hi": "ड्रिप सिंचाई", "ml": "തുള്ളിനന", "ta": "சொட்டு நீர் பாசனம்"},
    "safe spraying window": {"te": "సురక్షిత పిచికారీ సమయం", "kn": "ಸುರಕ್ಷಿತ ಸಿಂಪಡಣೆ ಸಮಯ", "hi": "सुरक्षित छिड़काव समय", "ml": "സുരക്ഷಿತ തളിക്കൽ സമയം", "ta": "பாதுகாப்பான தெளிப்பு நேரம்"},
    "crop": {"te": "పంట", "kn": "ಬೆಳೆ", "hi": "फसल", "ml": "വിള", "ta": "பயிர்"},
    "crops": {"te": "పంటలు", "kn": "ಬೆಳೆಗಳು", "hi": "फसलें", "ml": "വിളകൾ", "ta": "பயிர்கள்"},
    "farmer": {"te": "రైతు", "kn": "ರೈತ", "hi": "किसान", "ml": "കർഷകൻ", "ta": "விவசாயி"},
    "farmers": {"te": "రైతులు", "kn": "ರೈತರು", "hi": "किसान", "ml": "കർഷകർ", "ta": "விவசாயிகள்"},
    "farm": {"te": "పొలం", "kn": "ಹೊಲ", "hi": "खेत", "ml": "കൃഷിയിടം", "ta": "வயல்"},
    "field": {"te": "పొలం", "kn": "ಕ್ಷೇತ್ರ", "hi": "खेत", "ml": "പാടം", "ta": "வயல்"},
    "leaf": {"te": "ఆకు", "kn": "ಎಲೆ", "hi": "पत्ती", "ml": "ഇല", "ta": "இலை"},
    "leaves": {"te": "ఆకులు", "kn": "ಎಲೆಗಳು", "hi": "पत्तियां", "ml": "ഇലകൾ", "ta": "இலைகள்"},
    "root": {"te": "వేరు", "kn": "ಬೇರು", "hi": "जड़", "ml": "വേര്", "ta": "வேர்"},
    "stem": {"te": "కాండం", "kn": "ಕಾಂಡ", "hi": "तना", "ml": "തണ്ട്", "ta": "தண்டு"},
    "soil": {"te": "నేల", "kn": "ಮಣ್ಣು", "hi": "मिट्टी", "ml": "മണ്ണ്", "ta": "மண்"},
    "water": {"te": "నీరు", "kn": "ನೀರು", "hi": "पानी", "ml": "വെള്ളം", "ta": "தண்ணீர்"},
    "rain": {"te": "వర్షం", "kn": "ಮಳೆ", "hi": "बारिश", "ml": "മഴ", "ta": "மழை"},
    "humidity": {"te": "తేమ", "kn": "ತೇವಾಂಶ", "hi": "नमी", "ml": "ഈർപ്പം", "ta": "ஈரப்பதம்"},
    "wind": {"te": "గాలి", "kn": "ಗಾಳಿ", "hi": "हवा", "ml": "കാറ്റ്", "ta": "காற்று"},
    "temperature": {"te": "ఉష్ణోగ్రత", "kn": "ತಾಪಮಾನ", "hi": "तापमान", "ml": "താപനില", "ta": "வெப்பநிலை"},
    "weather": {"te": "వాతావరణం", "kn": "ಹವಾಮಾನ", "hi": "मौसम", "ml": "കാലാവസ്ഥ", "ta": "வானிலை"},
    "rice": {"te": "వరి", "kn": "ಭತ್ತ", "hi": "धान", "ml": "നെല്ല്", "ta": "நெல்"},
    "paddy": {"te": "వరి", "kn": "ಭತ್ತ", "hi": "धान", "ml": "നെല്ല്", "ta": "நெல்"},
    "wheat": {"te": "గోధుమ", "kn": "ಗೋಧಿ", "hi": "गेहूं", "ml": "ഗോതമ്പ്", "ta": "கோதுமை"},
    "maize": {"te": "మొక్కజొన్న", "kn": "ಮೆಕ್ಕೆಜೋಳ", "hi": "मक्का", "ml": "ചോളം", "ta": "மக்காச்சோளம்"},
    "cotton": {"te": "పత్తి", "kn": "ಹತ್ತಿ", "hi": "कपास", "ml": "പരുത്തി", "ta": "பருத்தி"},
    "tomato": {"te": "టమాటా", "kn": "ಟೊಮೆಟೊ", "hi": "टमाटर", "ml": "തക്കാളി", "ta": "தக்காளி"},
    "potato": {"te": "బంగాళాదుంప", "kn": "ಆಲೂಗಡ್ಡೆ", "hi": "आलू", "ml": "ഉരുളക്കിഴങ്ങ്", "ta": "உருளைக்கிழங்கு"},
    "groundnut": {"te": "వేరుశనగ", "kn": "ಕಡಲೆಕಾಯಿ", "hi": "मूंगफली", "ml": "നിലക്കടല", "ta": "நிலக்கடலை"},
    "chilli": {"te": "మిరప", "kn": "ಮೆಣಸಿನಕಾಯಿ", "hi": "मिर्च", "ml": "മുളക്", "ta": "மிளகாய்"},
    "sugarcane": {"te": "చెరకు", "kn": "ಕಬ್ಬು", "hi": "गन्ना", "ml": "കരിമ്പ്", "ta": "கரும்பு"},
    "disease": {"te": "తెగులు", "kn": "ರೋಗ", "hi": "रोग", "ml": "രോഗം", "ta": "நோய்"},
    "pest": {"te": "పురుగు", "kn": "ಕೀಟ", "hi": "कीट", "ml": "കീടം", "ta": "பூச்சி"},
    "fungal": {"te": "శిలీంధ్ర", "kn": "ಶಿಲೀಂಧ್ರ", "hi": "फफूंद", "ml": "കുമിൾ", "ta": "பூஞ்சை"},
    "bacterial": {"te": "బాక్టీరియల్", "kn": "ಬ್ಯಾಕ್ಟೀರಿಯಾ", "hi": "जीवाणु", "ml": "ബാക്ടീരിയ", "ta": "பாக்டீரியா"},
    "organic": {"te": "సేంద్రీయ", "kn": "ಸಾವಯವ", "hi": "जैविक", "ml": "ജൈവ", "ta": "இயற்கை"},
    "neem": {"te": "వేప", "kn": "ಬೇವು", "hi": "नीम", "ml": "വേപ്പ്", "ta": "வேம்பு"},
    "fertilizer": {"te": "ఎరువు", "kn": "ಗೊಬ್ಬರ", "hi": "खाद", "ml": "വളം", "ta": "உரம்"},
    "nitrogen": {"te": "నత్రజని", "kn": "ಸಾರಜನಕ", "hi": "नाइट्रोजन", "ml": "നൈട്രജൻ", "ta": "தழைச்சத்து"},
    "phosphorus": {"te": "భాస్వరం", "kn": "ರಂಜಕ", "hi": "फॉस्फोरस", "ml": "ഫോസ്ഫറസ്", "ta": "மணிச்சத்து"},
    "potassium": {"te": "పొటాషియం", "kn": "ಪೊಟ್ಯಾಸಿಯಮ್", "hi": "पोटाश", "ml": "പൊട്ടാസ്യം", "ta": "சாம்பல்சத்து"},
    "urea": {"te": "యూరియా", "kn": "ಯೂರಿಯಾ", "hi": "यूरिया", "ml": "യൂറിയ", "ta": "யூரியா"},
    "spray": {"te": "పిచికారీ చేయండి", "kn": "ಸಿಂಪಡಿಸಿ", "hi": "छिड़काव करें", "ml": "തളിക്കുക", "ta": "தெளிக்கவும்"},
    "apply": {"te": "వేయండి", "kn": "ಹಾಕಿ", "hi": "डालें", "ml": "നൽകുക", "ta": "இடவும்"},
    "avoid": {"te": "నివారించండి", "kn": "ತಪ್ಪಿಸಿ", "hi": "बचें", "ml": "ഒഴിവാക്കുക", "ta": "தவிர்க்கவும்"},
    "check": {"te": "తనిఖీ చేయండి", "kn": "ಪರಿಶೀಲಿಸಿ", "hi": "जांचें", "ml": "പരിശോധിക്കുക", "ta": "சரிபார்க்கவும்"},
    "remove": {"te": "తొలగించండి", "kn": "ತೆಗೆದುಹಾಕಿ", "hi": "हटाएं", "ml": "നീക്കം ചെയ്യുക", "ta": "அகற்றவும்"},
    "monitor": {"te": "పర్యవేక్షించండి", "kn": "ಗಮನಿಸಿ", "hi": "निगरानी करें", "ml": "നിരീക്ഷിക്കുക", "ta": "கண்காணிக்கவும்"},
    "morning": {"te": "ఉదయం", "kn": "ಬೆಳಿಗ್ಗೆ", "hi": "सुबह", "ml": "രാവിലെ", "ta": "காலை"},
    "evening": {"te": "సాయంత్రం", "kn": "ಸಂಜೆ", "hi": "शाम", "ml": "വൈകുന്നേരം", "ta": "மாலை"},
    "today": {"te": "ఈరోజు", "kn": "ಇಂದು", "hi": "आज", "ml": "ഇന്ന്", "ta": "இன்று"},
    "healthy": {"te": "ఆరోగ్యకరమైన", "kn": "ಆರೋಗ್ಯಕರ", "hi": "स्वस्थ", "ml": "ആരോഗ്യമുള്ള", "ta": "ஆரோக்கியமான"},
    "risk": {"te": "ప్రమాదం", "kn": "ಅಪಾಯ", "hi": "जोखिम", "ml": "അപകടസാധ്യത", "ta": "அபாயம்"},
    "high": {"te": "అధిక", "kn": "ಹೆಚ್ಚು", "hi": "उच्च", "ml": "ഉയർന്ന", "ta": "அதிக"},
    "moderate": {"te": "మధ్యస్థ", "kn": "ಮಧ್ಯಮ", "hi": "मध्यम", "ml": "മിതമായ", "ta": "மிதமான"},
    "low": {"te": "తక్కువ", "kn": "ಕಡಿಮೆ", "hi": "कम", "ml": "കുറഞ്ഞ", "ta": "குறைந்த"},
    "safe": {"te": "సురక్షితమైన", "kn": "ಸುರಕ್ಷಿತ", "hi": "सुरक्षित", "ml": "സുരക്ഷിതമായ", "ta": "பாதுகாப்பான"},
    "yield": {"te": "దిగుబడి", "kn": "ಇಳುವರಿ", "hi": "उपज", "ml": "വിളവ്", "ta": "மகசூல்"},
    "seed": {"te": "విత్తనం", "kn": "ಬೀಜ", "hi": "बीज", "ml": "വിത്ത്", "ta": "விதை"},
    "seeds": {"te": "విత్తనాలు", "kn": "ಬೀಜಗಳು", "hi": "बीज", "ml": "വിത്തുകൾ", "ta": "விதைகள்"},
    "sowing": {"te": "విత్తడం", "kn": "ಬಿತ್ತನೆ", "hi": "बुवाई", "ml": "വിതയ്ക്കൽ", "ta": "விதைப்பு"},
    "harvest": {"te": "కోత", "kn": "ಕೊಯ್ಲು", "hi": "कटाई", "ml": "വിളവെടുപ്പ്", "ta": "அறுவடை"},
    "irrigation": {"te": "నీటిపారుదల", "kn": "ನೀರಾವರಿ", "hi": "सिंचाई", "ml": "ജലസേചനം", "ta": "நீர்ப்பாசனம்"},
    "drainage": {"te": "నీటి పారుదల", "kn": "ನೀರು ಬಸಿಯುವಿಕೆ", "hi": "जल निकासी", "ml": "നീർവാർച്ച", "ta": "வடிகால்"},
    "scheme": {"te": "పథకం", "kn": "ಯೋಜನೆ", "hi": "योजना", "ml": "പദ്ധതി", "ta": "திட்டம்"},
    "subsidy": {"te": "సబ్సిడీ", "kn": "ಸಬ್ಸಿಡಿ", "hi": "सब्सिडी", "ml": "സബ്സിഡി", "ta": "மானியம்"},
    "eligible": {"te": "అర్హత", "kn": "ಅರ್ಹ", "hi": "पात्र", "ml": "യോഗ്യൻ", "ta": "தகுதியுள்ள"},
    "acre": {"te": "ఎకరం", "kn": "ಎಕರೆ", "hi": "एकड़", "ml": "ഏക്കർ", "ta": "ஏக்கர்"},
    "liter": {"te": "లీటరు", "kn": "ಲೀಟರ್", "hi": "लीटर", "ml": "ലിറ്റർ", "ta": "லிட்டர்"},
    "grams": {"te": "గ్రాములు", "kn": "ಗ್ರಾಂ", "hi": "ग्राम", "ml": "ഗ്രാം", "ta": "கிராம்"},
    "days": {"te": "రోజులు", "kn": "ದಿನಗಳು", "hi": "दिन", "ml": "ദിവസം", "ta": "நாட்கள்"},
    "recommended": {"te": "సిఫార్సు చేయబడినది", "kn": "ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ", "hi": "अनुशंसित", "ml": "ശുപാർശ ചെയ്യുന്നത്", "ta": "பரிந்துரைக்கப்பட்டது"},
    "detected": {"te": "గుర్తించబడింది", "kn": "ಪತ್ತೆಯಾಗಿದೆ", "hi": "पहचान हुई", "ml": "കണ്ടെത്തി", "ta": "கண்டறியப்பட்டது"},
    "kharif": {"te": "ఖరీఫ్", "kn": "ಮುಂಗಾರು (ಖರೀಫ್)", "hi": "खरीफ", "ml": "ഖരീഫ്", "ta": "காரீப்"},
    "rabi": {"te": "రబీ", "kn": "ಹಿಂಗಾರು (ರಬಿ)", "hi": "रबी", "ml": "റബി", "ta": "ரபி"},
    "zaid": {"te": "జైద్ (వేసవి)", "kn": "ಜೈದ್ (ಬೇಸಿಗೆ)", "hi": "जायद", "ml": "സൈദ്", "ta": "கோடைப்பருவம்"},
    "and": {"te": "మరియు", "kn": "ಮತ್ತು", "hi": "और", "ml": "ഒപ്പം", "ta": "மற்றும்"},
    "or": {"te": "లేదా", "kn": "ಅಥವಾ", "hi": "या", "ml": "അല്ലെങ്കിൽ", "ta": "அல்லது"},
    "for": {"te": "కోసం", "kn": "ಗಾಗಿ", "hi": "के लिए", "ml": "വേണ്ടി", "ta": "க்காக"},
    "with": {"te": "తో", "kn": "ಜೊತೆ", "hi": "के साथ", "ml": "കൂടെ", "ta": "உடன்"},
    "in": {"te": "లో", "kn": "ನಲ್ಲಿ", "hi": "में", "ml": "ൽ", "ta": "இல்"},
    "per": {"te": "ప్రతి", "kn": "ಪ್ರತಿ", "hi": "प्रति", "ml": "ഓരോ", "ta": "ஒவ்வொரு"},
    "before": {"te": "ముందు", "kn": "ಮೊದಲು", "hi": "पहले", "ml": "മുമ്പ്", "ta": "முன்பு"},
    "after": {"te": "తర్వాత", "kn": "ನಂತರ", "hi": "बाद", "ml": "ശേഷം", "ta": "பிறகு"},
}


def _build_reverse_index() -> Dict[str, Dict[str, str]]:
    """Map non-English terms back to English for bidirectional translation."""
    reverse: Dict[str, Dict[str, str]] = {lang: {} for lang in SUPPORTED_LANGUAGES if lang != "en"}
    for en_term, translations in GLOSSARY.items():
        for lang, native_term in translations.items():
            reverse[lang][native_term.strip().lower()] = en_term
    return reverse


REVERSE_GLOSSARY = _build_reverse_index()


def _normalize(text: str) -> str:
    return re.sub(r"\s+", " ", text.strip())


def _match_phrase_bank(text: str, source_lang: str, target_lang: str) -> str | None:
    cleaned = _normalize(text).rstrip(".।!?").lower()
    for entry in PHRASE_BANK:
        langs_to_check = list(SUPPORTED_LANGUAGES.keys()) if source_lang == "auto" else [source_lang]
        for lang in langs_to_check:
            candidate = _normalize(entry.get(lang, "")).rstrip(".।!?").lower()
            if candidate and candidate == cleaned:
                return entry.get(target_lang, entry["en"])
    return None


def _public_translate(text: str, source_lang: str, target_lang: str) -> str | None:
    """Keyless Google GTX translation attempt with fast timeout."""
    try:
        sl = "auto" if source_lang == "auto" else source_lang
        query = urllib.parse.urlencode(
            {
                "client": "gtx",
                "sl": sl,
                "tl": target_lang,
                "dt": "t",
                "q": text[:1800],
            }
        )
        url = f"https://translate.googleapis.com/translate_a/single?{query}"
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": "Mozilla/5.0 (compatible; Agrovision/1.0)",
                "Accept": "application/json",
            },
        )
        with urllib.request.urlopen(req, timeout=2.2) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        if isinstance(payload, list) and payload and isinstance(payload[0], list):
            parts = [seg[0] for seg in payload[0] if isinstance(seg, list) and seg and seg[0]]
            result = "".join(parts).strip()
            if result:
                return result
    except Exception:
        return None
    return None


def _to_english_pivot(text: str, source_lang: str) -> str:
    if source_lang == "en":
        return text
    langs = [source_lang] if source_lang in REVERSE_GLOSSARY else list(REVERSE_GLOSSARY.keys())
    working = text
    for lang in langs:
        # Sort longest native terms first
        for native_term, en_term in sorted(
            REVERSE_GLOSSARY[lang].items(), key=lambda kv: len(kv[0]), reverse=True
        ):
            if native_term in working.lower():
                pattern = re.compile(re.escape(native_term), re.IGNORECASE)
                working = pattern.sub(en_term, working)
    return working


def _offline_glossary_translate(text: str, source_lang: str, target_lang: str) -> str:
    """Bidirectional agricultural glossary translator that always produces clean output."""
    pivot = text if source_lang == "en" else _to_english_pivot(text, source_lang)
    if target_lang == "en":
        return _normalize(pivot)

    # Multi-word phrases first, then individual words
    sorted_terms = sorted(GLOSSARY.keys(), key=len, reverse=True)
    result = pivot
    # Use placeholders so replaced native tokens aren't matched again
    placeholders: Dict[str, str] = {}
    idx = 0
    for term in sorted_terms:
        native = GLOSSARY[term].get(target_lang)
        if not native:
            continue
        pattern = re.compile(r"\b" + re.escape(term) + r"\b", re.IGNORECASE)
        if pattern.search(result):
            token = f"__AGRO_{idx}__"
            idx += 1
            placeholders[token] = native
            result = pattern.sub(token, result)

    for token, native in placeholders.items():
        result = result.replace(token, native)

    return _normalize(result)


def _gemini_translate(text: str, source_lang: str, target_lang: str) -> str | None:
    if not _get_gemini_api_key():
        return None
    try:
        target_name = SUPPORTED_LANGUAGES.get(target_lang, "English")
        source_hint = (
            f"from {SUPPORTED_LANGUAGES[source_lang]} "
            if source_lang != "auto" and source_lang in SUPPORTED_LANGUAGES
            else ""
        )
        payload = {
            "systemInstruction": {
                "parts": [
                    {
                        "text": (
                            f"You are an expert Indian agricultural translator. Translate the user's farming text "
                            f"{source_hint}into natural, everyday {target_name} that Indian farmers easily understand. "
                            f"Preserve exact numbers, pesticide dosages (ml/L, g/L, ppm, kg/acre), and Indian scheme names "
                            f"(PM-KISAN, PMFBY, PMKSY, KCC, NPK). Return ONLY the translated text with no quotes or extra explanation."
                        )
                    }
                ]
            },
            "contents": [{"role": "user", "parts": [{"text": text[:2000]}]}],
            "generationConfig": {"thinkingConfig": {"thinkingLevel": "LOW"}},
        }
        data = _gemini_post("gemini-4-hydrogen", payload, timeout=12.0)
        cands = data.get("candidates") or []
        if cands and isinstance(cands, list):
            parts = (cands[0].get("content") or {}).get("parts") or []
            out = "".join(p.get("text", "") for p in parts if isinstance(p, dict)).strip()
            if out:
                return _normalize(out)
    except Exception:
        return None
    return None


def transcribe_audio_with_gemini(audio_base64: str, mime_type: str = "audio/webm", source_lang: str = "auto") -> str:
    if not _get_gemini_api_key():
        raise PermissionError("GEMINI_API_KEY is not configured for server audio transcription.")
    lang_hint = (
        f" The speaker is likely speaking {SUPPORTED_LANGUAGES[source_lang]}."
        if source_lang != "auto" and source_lang in SUPPORTED_LANGUAGES
        else " Detect the spoken language automatically (English, Telugu, Kannada, Hindi, Malayalam, or Tamil)."
    )
    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [
                    {"inlineData": {"mimeType": mime_type or "audio/webm", "data": audio_base64}},
                    {
                        "text": (
                            f"Transcribe the spoken agricultural or farmer voice message accurately in its original spoken language.{lang_hint} "
                            "Return ONLY the exact spoken transcript text with no commentary or labels."
                        )
                    },
                ],
            }
        ]
    }
    data = _gemini_post("gemini-3.5-transcribe", payload, timeout=25.0)
    cands = data.get("candidates") or []
    if cands and isinstance(cands, list):
        parts = (cands[0].get("content") or {}).get("parts") or []
        return _normalize("".join(p.get("text", "") for p in parts if isinstance(p, dict)))
    return ""


def synthesize_speech_with_gemini(text: str, lang: str = "en", speed: str = "normal") -> str:
    if not _get_gemini_api_key():
        raise PermissionError("GEMINI_API_KEY is not configured for server TTS.")
    lang_name = SUPPORTED_LANGUAGES.get(lang, "English")
    style = (
        f"Speak slowly, warmly, and clearly in {lang_name} as an Indian agricultural advisor, enunciating numbers and dosages."
        if speed == "slow"
        else f"Speak clearly and warmly in {lang_name} as a helpful Indian agricultural advisor."
    )
    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [
                    {
                        "text": _normalize(text)[:1500],
                        "speechMetadata": {"style": style},
                    }
                ],
            }
        ],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {"voiceName": "Kore"}
                }
            },
        },
    }
    data = _gemini_post("gemini-3.8-flash-lite-tts", payload, timeout=25.0)
    cands = data.get("candidates") or []
    if cands and isinstance(cands, list):
        parts = (cands[0].get("content") or {}).get("parts") or []
        for p in parts:
            if isinstance(p, dict) and isinstance(p.get("inlineData"), dict):
                b64 = p["inlineData"].get("data")
                if b64:
                    return str(b64)
    raise RuntimeError("No audio generated by TTS model.")


def translate_text(
    text: str,
    target_lang: str = "en",
    source_lang: str = "auto",
) -> Dict[str, str]:
    """Translate agricultural text across en, te, kn, hi, ml, ta."""
    cleaned = _normalize(text)
    if target_lang not in SUPPORTED_LANGUAGES:
        target_lang = "en"
    if source_lang != "auto" and source_lang not in SUPPORTED_LANGUAGES:
        source_lang = "auto"

    if not cleaned:
        return {
            "translatedText": "",
            "sourceLang": source_lang,
            "targetLang": target_lang,
            "engine": "empty",
        }

    if source_lang != "auto" and source_lang == target_lang:
        return {
            "translatedText": cleaned,
            "sourceLang": source_lang,
            "targetLang": target_lang,
            "engine": "identity",
        }

    exact = _match_phrase_bank(cleaned, source_lang, target_lang)
    if exact:
        return {
            "translatedText": exact,
            "sourceLang": source_lang,
            "targetLang": target_lang,
            "engine": "phrase_bank",
        }

    gemini_out = _gemini_translate(cleaned, source_lang, target_lang)
    if gemini_out:
        return {
            "translatedText": gemini_out,
            "sourceLang": source_lang,
            "targetLang": target_lang,
            "engine": "gemini_translate",
        }

    online = _public_translate(cleaned, source_lang, target_lang)
    if online:
        return {
            "translatedText": online,
            "sourceLang": source_lang,
            "targetLang": target_lang,
            "engine": "public_translate",
        }

    glossary_out = _offline_glossary_translate(cleaned, source_lang, target_lang)
    return {
        "translatedText": glossary_out,
        "sourceLang": source_lang,
        "targetLang": target_lang,
        "engine": "offline_glossary",
    }


def get_phrase_bank_samples() -> List[Dict[str, str]]:
    return PHRASE_BANK[:8]
