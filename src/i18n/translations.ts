import type { LanguageCode } from "../types";

export const LANGUAGE_LABELS: Record<LanguageCode, { native: string; short: string; english: string }> = {
  en: { native: "English", short: "EN", english: "English" },
  te: { native: "తెలుగు", short: "TE", english: "Telugu" },
  kn: { native: "ಕನ್ನಡ", short: "KN", english: "Kannada" },
  hi: { native: "हिन्दी", short: "HI", english: "Hindi" },
  ml: { native: "മലയാളം", short: "ML", english: "Malayalam" },
  ta: { native: "தமிழ்", short: "TA", english: "Tamil" },
};

export interface UiStrings {
  brandName: string;
  brandSubtitle: string;
  voiceAssistant: string;
  nav: {
    dashboard: string;
    disease: string;
    pest: string;
    crops: string;
    schemes: string;
    weather: string;
    translator: string;
    records: string;
  };
  common: {
    analyze: string;
    loading: string;
    saveRecord: string;
    savedToast: string;
    translate: string;
    translating: string;
    listen: string;
    stopAudio: string;
    state: string;
    district: string;
    crop: string;
    season: string;
    soilType: string;
    refresh: string;
    exportCsv: string;
    clearAll: string;
    openPortal: string;
    close: string;
  };
  dashboard: {
    heading: string;
    subheading: string;
    quickTools: string;
    fieldWeather: string;
    recentLogs: string;
    noLogs: string;
    voiceHint: string;
  };
  disease: {
    heading: string;
    subheading: string;
    uploadTitle: string;
    uploadHint: string;
    cropHintLabel: string;
    samplesTitle: string;
    symptoms: string;
    causes: string;
    organic: string;
    chemical: string;
    safety: string;
    prevention: string;
    openCamera: string;
    capturePhoto: string;
    cancelCamera: string;
    incorrectImageTitle: string;
    incorrectImageHint: string;
  };
  pest: {
    heading: string;
    subheading: string;
    selectPest: string;
    symptomInput: string;
    etlLabel: string;
    tierCultural: string;
    tierBiological: string;
    tierChemical: string;
    tierPpe: string;
  };
  crops: {
    heading: string;
    subheading: string;
    irrigation: string;
    phLabel: string;
    nLabel: string;
    pLabel: string;
    kLabel: string;
    getRecommendations: string;
    soilSummary: string;
    fertilizerPlan: string;
  };
  schemes: {
    heading: string;
    subheading: string;
    landAcres: string;
    farmerCategory: string;
    cropCategory: string;
    hasKcc: string;
    hasSoilCard: string;
    dripInterest: string;
    checkEligibility: string;
    documentsRequired: string;
  };
  weather: {
    heading: string;
    subheading: string;
    fungalRisk: string;
    bacterialRisk: string;
    pestRisk: string;
    sprayWindows: string;
    forecastTitle: string;
  };
  translator: {
    heading: string;
    subheading: string;
    sourceLang: string;
    targetLang: string;
    inputPlaceholder: string;
    translateAction: string;
    swapAction: string;
    quickPhrases: string;
    resultLabel: string;
    speakAction: string;
    stopMicAction: string;
    listeningStatus: string;
    processingVoice: string;
    autoListen: string;
    listenOriginal: string;
    listenTranslation: string;
    speedSlow: string;
    speedNormal: string;
    recentHistory: string;
    voicePromptHint: string;
  };
  records: {
    heading: string;
    subheading: string;
    profileTitle: string;
    farmerName: string;
    primaryCrop: string;
    saveProfile: string;
    historyTitle: string;
    emptyHistory: string;
  };
  auth: {
    signInTitle: string;
    signInSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    signInTab: string;
    registerTab: string;
    phoneOrId: string;
    pinLabel: string;
    fullName: string;
    signInButton: string;
    createAccountButton: string;
    demoButton: string;
    signOut: string;
    invalidError: string;
    localNotice: string;
    forgotPassword: string;
    forgotTitle: string;
    forgotSubtitle: string;
    sendOtpButton: string;
    resendOtpButton: string;
    otpLabel: string;
    newPinLabel: string;
    confirmPinLabel: string;
    resetPasswordButton: string;
    backToSignIn: string;
    resetSuccess: string;
    passwordMismatch: string;
    verifyOtpButton: string;
    signInWithOtp: string;
    signInWithPin: string;
    verifyAndSignIn: string;
    numberVerified: string;
    mobileNumberOnly: string;
  };
}

export const UI_TRANSLATIONS: Record<LanguageCode, UiStrings> = {
  en: {
    brandName: "Agrovision",
    brandSubtitle: "Smart Farming Workbench",
    voiceAssistant: "Voice Assistant",
    nav: {
      dashboard: "Field Overview",
      disease: "Crop Disease Scan",
      pest: "Pest & 4-Tier IPM",
      crops: "Crop & Soil Advisor",
      schemes: "Govt Schemes",
      weather: "Weather & Risk Radar",
      translator: "6-Language Translator",
      records: "Farm Records",
    },
    common: {
      analyze: "Run Diagnosis",
      loading: "Analyzing...",
      saveRecord: "Save to Farm Records",
      savedToast: "Saved to Farm Records",
      translate: "Translate",
      translating: "Translating...",
      listen: "Listen",
      stopAudio: "Stop",
      state: "State",
      district: "District",
      crop: "Crop",
      season: "Season",
      soilType: "Soil Type",
      refresh: "Refresh",
      exportCsv: "Export CSV",
      clearAll: "Clear All",
      openPortal: "Official Portal",
      close: "Close",
    },
    dashboard: {
      heading: "Indian Smart Farming Field Workbench",
      subheading: "Unified crop pathology, 4-tier IPM, Soil Health Card dosing, scheme eligibility, and live spray weather without external API keys.",
      quickTools: "Core Advisory Modules",
      fieldWeather: "Local Spraying & Disease Radar",
      recentLogs: "Recent Farm Inspection Records",
      noLogs: "No inspections logged yet. Run a Disease Scan, Pest IPM check, or Crop Plan and click Save.",
      voiceHint: "Try Voice Commands: 'Check rice blast disease', 'Show Kharif crop advice', or 'Open PM-KISAN schemes'.",
    },
    disease: {
      heading: "Crop Disease Detection & CIBRC Advisory",
      subheading: "Upload a leaf photo or test a calibrated PlantVillage specimen for symptoms, organic control, and CIBRC chemical dosages.",
      uploadTitle: "Upload Leaf Photo",
      uploadHint: "Supports JPG, PNG, or WebP from mobile camera or field gallery",
      cropHintLabel: "Crop Name (Optional)",
      samplesTitle: "PlantVillage Reference Leaf Specimens",
      symptoms: "Diagnostic Symptoms",
      causes: "Pathogen & Favorable Weather",
      organic: "Organic & Cultural Management",
      chemical: "CIBRC Chemical Treatments",
      safety: "Safety & Pre-Harvest Precautions",
      prevention: "Preventive Field Checklist",
      openCamera: "Take Plant Photo",
      capturePhoto: "Capture & Diagnose",
      cancelCamera: "Close Camera",
      incorrectImageTitle: "Incorrect Image",
      incorrectImageHint: "No plant or crop leaf detected. Please upload or capture a clear photo of a plant leaf.",
    },
    pest: {
      heading: "Pest Identification & 4-Tier IPM",
      subheading: "Diagnose major Indian crop pests with Economic Threshold Levels (ETL) and structured 4-tier Integrated Pest Management.",
      selectPest: "Major Indian Crop Pests",
      symptomInput: "Describe Crop or Field Damage",
      etlLabel: "Economic Threshold Level (ETL)",
      tierCultural: "Tier 1 · Cultural Control",
      tierBiological: "Tier 2 · Biological Control",
      tierChemical: "Tier 3 · Chemical (CIBRC)",
      tierPpe: "Tier 4 · PPE & Safety",
    },
    crops: {
      heading: "Seasonal & Soil Health Card Crop Advisor",
      subheading: "Match Kharif, Rabi, and Zaid seasons across 6 Indian soil types using Soil Health Card pH and N-P-K inputs.",
      irrigation: "Irrigation Source",
      phLabel: "Soil pH (4.5 - 9.0)",
      nLabel: "Nitrogen N (kg/ha)",
      pLabel: "Phosphorus P (kg/ha)",
      kLabel: "Potassium K (kg/ha)",
      getRecommendations: "Calculate Crop & Fertilizer Plan",
      soilSummary: "Soil Health Card Assessment",
      fertilizerPlan: "Per-Acre Fertilizer Schedule",
    },
    schemes: {
      heading: "Government Schemes Eligibility Calculator",
      subheading: "Match your landholding, state, and crop category against Central and State farmer welfare schemes.",
      landAcres: "Cultivated Land (Acres)",
      farmerCategory: "Farmer Category",
      cropCategory: "Crop Category",
      hasKcc: "Already hold active Kisan Credit Card (KCC)",
      hasSoilCard: "Have Soil Health Card",
      dripInterest: "Interested in Drip / Sprinkler subsidy",
      checkEligibility: "Evaluate Eligible Schemes",
      documentsRequired: "Required Documents",
    },
    weather: {
      heading: "Live Weather & Disease Risk Radar",
      subheading: "Open-Meteo agricultural forecast with Fungal, Bacterial, and Pest risk scoring plus safe spraying windows.",
      fungalRisk: "Fungal Disease Risk",
      bacterialRisk: "Bacterial Spread Risk",
      pestRisk: "Sucking & Larval Pest Risk",
      sprayWindows: "Today's Spraying Windows",
      forecastTitle: "5-Day Agricultural Forecast",
    },
    translator: {
      heading: "Voice-to-Translate & Listen (6 Languages)",
      subheading: "Speak in your native language or type farming advisories, translate instantly, and listen aloud across English, Telugu, Kannada, Hindi, Malayalam, and Tamil.",
      sourceLang: "Farmer Speaks / Input",
      targetLang: "Translate & Listen In",
      inputPlaceholder: "Tap 'Speak to Translate' above or type an agricultural advisory...",
      translateAction: "Translate Text",
      swapAction: "Swap",
      quickPhrases: "Common Farm Advisory Phrases",
      resultLabel: "Localized Translation",
      speakAction: "Speak to Translate",
      stopMicAction: "Stop & Translate",
      listeningStatus: "Listening now — speak your farming question or instruction...",
      processingVoice: "Transcribing speech & translating...",
      autoListen: "Auto-listen after speaking",
      listenOriginal: "Listen Input",
      listenTranslation: "Listen Translation",
      speedSlow: "Slow",
      speedNormal: "Normal",
      recentHistory: "Recent Translations",
      voicePromptHint: "Tap the microphone, speak naturally in your language, and hear the translated advisory read aloud.",
    },
    records: {
      heading: "Farm Records & Farmer Profile",
      subheading: "Local browser storage for your farm profile and saved disease, pest, crop, and scheme advisories.",
      profileTitle: "Farmer Profile Settings",
      farmerName: "Farmer / Student Name",
      primaryCrop: "Primary Crop",
      saveProfile: "Save Profile",
      historyTitle: "Saved Inspection & Advisory Log",
      emptyHistory: "No saved records yet. Save results from any module to build your farm logbook.",
    },
    auth: {
      signInTitle: "Sign in to Agrovision",
      signInSubtitle: "Access your localized crop diagnostics, Soil Health Card dosing, schemes, and farm logbook.",
      registerTitle: "Create Farmer Profile",
      registerSubtitle: "Set up your state, district, and primary crop for tailored agronomic advisories.",
      signInTab: "Sign In",
      registerTab: "New Farmer",
      phoneOrId: "Mobile Number or Email",
      pinLabel: "Password / Access PIN",
      fullName: "Full Name",
      signInButton: "Sign In",
      createAccountButton: "Create Profile & Enter",
      demoButton: "Continue as Demo Farmer",
      signOut: "Sign Out",
      invalidError: "Enter a valid email address or 10-digit mobile number and a password/PIN (4+ characters).",
      localNotice: "Runs locally in your browser and Python/Node server — supports Email/SMS OTP reset when configured.",
      forgotPassword: "Forgot Password?",
      forgotTitle: "Reset Password via OTP",
      forgotSubtitle: "Enter your email address or 10-digit mobile number to receive a 6-digit verification OTP.",
      sendOtpButton: "Send OTP",
      resendOtpButton: "Resend OTP",
      otpLabel: "6-Digit Verification OTP",
      newPinLabel: "New Password / PIN",
      confirmPinLabel: "Confirm New Password / PIN",
      resetPasswordButton: "Verify OTP & Reset Password",
      backToSignIn: "Back to Sign In",
      resetSuccess: "Password updated successfully. Sign in with your new password or PIN.",
      passwordMismatch: "New password and confirmation do not match.",
      verifyOtpButton: "Verify OTP",
      signInWithOtp: "Sign in with Mobile OTP",
      signInWithPin: "Use Password / PIN",
      verifyAndSignIn: "Verify Number & Sign In",
      numberVerified: "Verified",
      mobileNumberOnly: "10-digit Mobile Number",
    },
  },
  te: {
    brandName: "ఆగ్రోవిజన్",
    brandSubtitle: "స్మార్ట్ వ్యవసాయ వేదిక",
    voiceAssistant: "వాయిస్ అసిస్టెంట్",
    nav: {
      dashboard: "పొలం అవలోకనం",
      disease: "పంట తెగులు పరీక్ష",
      pest: "పురుగులు & 4-స్థాయి IPM",
      crops: "పంట & నేల సలహా",
      schemes: "ప్రభుత్వ పథకాలు",
      weather: "వాతావరణ & తెగులు రాడార్",
      translator: "6-భాషల అనువాదకుడు",
      records: "పొలం రికార్డులు",
    },
    common: {
      analyze: "పరీక్షించండి",
      loading: "విశ్లేషిస్తోంది...",
      saveRecord: "రికార్డులో సేవ్ చేయండి",
      savedToast: "పొలం రికార్డులో సేవ్ చేయబడింది",
      translate: "అనువదించు",
      translating: "అనువదిస్తోంది...",
      listen: "వినండి",
      stopAudio: "ఆపండి",
      state: "రాష్ట్రం",
      district: "జిల్లా",
      crop: "పంట",
      season: "సీజన్",
      soilType: "నేల రకం",
      refresh: "తాజాకరించండి",
      exportCsv: "CSV డౌన్‌లోడ్",
      clearAll: "అన్నీ తొలగించు",
      openPortal: "అధికారిక పోర్టల్",
      close: "మూసివేయండి",
    },
    dashboard: {
      heading: "భారతీయ రైతుల స్మార్ట్ వ్యవసాయ వేదిక",
      subheading: "పంట తెగుళ్ల గుర్తింపు, 4-స్థాయి పురుగుల నివారణ, భూసార కార్డు ఎరువుల లెక్కలు, ప్రభుత్వ పథకాలు మరియు వాతావరణ సలహాలు.",
      quickTools: "ప్రధాన వ్యవసాయ సేవలు",
      fieldWeather: "స్థానిక పిచికారీ & తెగులు రాడార్",
      recentLogs: "ఇటీవలి పొలం తనిఖీ రికార్డులు",
      noLogs: "ఇంకా రికార్డులు సేవ్ చేయబడలేదు. ఏదైనా పరీక్ష నిర్వహించి సేవ్ చేయండి.",
      voiceHint: "వాయిస్ ఆదేశాలు: 'వరి అగ్గి తెగులు చూపించు', 'ఖరీఫ్ పంట సలహా', 'పీఎం-కిసాన్ పథకాలు'.",
    },
    disease: {
      heading: "పంట తెగులు గుర్తింపు & CIBRC సలహా",
      subheading: "ఆకు ఫోటో అప్‌లోడ్ చేయండి లేదా PlantVillage నమూనాను ఎంచుకుని లక్షణాలు మరియు మందుల మోతాదు తెలుసుకోండి.",
      uploadTitle: "ఆకు ఫోటో అప్‌లోడ్ చేయండి",
      uploadHint: "మొబైల్ కెమెరా లేదా గ్యాలరీ నుండి JPG, PNG ఫోటోలు",
      cropHintLabel: "పంట పేరు (ఐచ్ఛికం)",
      samplesTitle: "PlantVillage నమూనా ఆకులు",
      symptoms: "తెగులు లక్షణాలు",
      causes: "కారణాలు & వాతావరణం",
      organic: "సేంద్రీయ నివారణ",
      chemical: "CIBRC రసాయన మందులు",
      safety: "భద్రతా జాగ్రత్తలు",
      prevention: "ముందస్తు నివారణ సూచనలు",
      openCamera: "కెమెరాతో ఫోటో తీయండి",
      capturePhoto: "ఫోటో తీసి పరీక్షించండి",
      cancelCamera: "కెమెరా ఆపండి",
      incorrectImageTitle: "తప్పు చిత్రం (Incorrect Image)",
      incorrectImageHint: "మొక్క లేదా పంట ఆకు కనిపించడం లేదు. దయచేసి పంట ఆకు ఫోటోను అప్‌లోడ్ చేయండి లేదా కెమెరాతో తీయండి.",
    },
    pest: {
      heading: "పురుగుల గుర్తింపు & 4-స్థాయి IPM",
      subheading: "ప్రధాన భారతీయ పంట పురుగులకు ఆర్థిక నష్ట స్థాయి (ETL) మరియు సమగ్ర పురుగుల యాజమాన్య పద్ధతులు.",
      selectPest: "ప్రధాన పంట పురుగులు",
      symptomInput: "పంట లేదా నష్టం వివరాలను నమోదు చేయండి",
      etlLabel: "ఆర్థిక నష్ట స్థాయి (ETL)",
      tierCultural: "స్థాయి 1 · సాగు పద్ధతులు",
      tierBiological: "స్థాయి 2 · జీవ నియంత్రణ",
      tierChemical: "స్థాయి 3 · రసాయన మందులు (CIBRC)",
      tierPpe: "స్థాయి 4 · రక్షణ దుస్తులు & భద్రత",
    },
    crops: {
      heading: "సీజన్ & భూసార కార్డు పంట సలహాదారు",
      subheading: "ఖరీఫ్, రబీ, జైద్ సీజన్లు మరియు 6 భారతీయ నేల రకాల ఆధారంగా pH, NPK ఎరువుల ప్రణాళిక.",
      irrigation: "నీటిపారుదల వనరు",
      phLabel: "నేల pH (4.5 - 9.0)",
      nLabel: "నత్రజని N (కిలో/హెక్టారు)",
      pLabel: "భాస్వరం P (కిలో/హెక్టారు)",
      kLabel: "పొటాషియం K (కిలో/హెక్టారు)",
      getRecommendations: "పంట & ఎరువుల ప్రణాళిక పొందండి",
      soilSummary: "భూసార కార్డు విశ్లేషణ",
      fertilizerPlan: "ఎకరాకు ఎరువుల మోతాదు",
    },
    schemes: {
      heading: "ప్రభుత్వ పథకాల అర్హత కాలిక్యులేటర్",
      subheading: "మీ భూమి విస్తీర్ణం, రాష్ట్రం మరియు పంట ఆధారంగా కేంద్ర & రాష్ట్ర రైతు పథకాలను తనిఖీ చేయండి.",
      landAcres: "సాగు భూమి (ఎకరాలు)",
      farmerCategory: "రైతు వర్గం",
      cropCategory: "పంట వర్గం",
      hasKcc: "కిసాన్ క్రెడిట్ కార్డ్ (KCC) ఉంది",
      hasSoilCard: "భూసార పరీక్ష కార్డు ఉంది",
      dripInterest: "బిందు/తుంపర సేద్యం సబ్సిడీ అవసరం",
      checkEligibility: "అర్హత గల పథకాలు చూడండి",
      documentsRequired: "అవసరమైన పత్రాలు",
    },
    weather: {
      heading: "లైవ్ వాతావరణం & తెగులు ప్రమాద రాడార్",
      subheading: "శిలీంధ్ర, బాక్టీరియా మరియు పురుగుల ప్రమాద స్థాయిలతో పాటు సురక్షిత పిచికారీ సమయాలు.",
      fungalRisk: "శిలీంధ్ర తెగులు ప్రమాదం",
      bacterialRisk: "బాక్టీరియా వ్యాప్తి ప్రమాదం",
      pestRisk: "పురుగుల ఉధృతి ప్రమాదం",
      sprayWindows: "నేటి సురక్షిత పిచికారీ సమయాలు",
      forecastTitle: "5-రోజుల వ్యవసాయ వాతావరణ సూచన",
    },
    translator: {
      heading: "మాట్లాడి అనువదించండి & వినండి (6 భాషలు)",
      subheading: "మీ స్వంత భాషలో మాట్లాడండి లేదా టైప్ చేయండి — ఇంగ్లీష్, తెలుగు, కన్నడ, హిందీ, మలయాళం, తమిళ భాషల్లో అనువదించి వినండి.",
      sourceLang: "మాట్లాడే / మూల భాష",
      targetLang: "అనువదించి వినే భాష",
      inputPlaceholder: "పైన 'మాట్లాడి అనువదించండి' నొక్కండి లేదా ఇక్కడ టైప్ చేయండి...",
      translateAction: "అనువదించండి",
      swapAction: "మార్చండి",
      quickPhrases: "సాధారణ వ్యవసాయ వాక్యాలు",
      resultLabel: "అనువాద ఫలితం",
      speakAction: "మాట్లాడి అనువదించండి",
      stopMicAction: "ఆపి అనువదించండి",
      listeningStatus: "వింటోంది — మీ వ్యవసాయ సందేశాన్ని స్పష్టంగా మాట్లాడండి...",
      processingVoice: "మాటలను గుర్తించి అనువదిస్తోంది...",
      autoListen: "అనువాదం తర్వాత స్వయంచాలకంగా వినిపించు",
      listenOriginal: "మూలం వినండి",
      listenTranslation: "అనువాదం వినండి",
      speedSlow: "నెమ్మదిగా",
      speedNormal: "సాధారణం",
      recentHistory: "ఇటీవలి అనువాదాలు",
      voicePromptHint: "మైక్ బటన్ నొక్కి మీ భాషలో మాట్లాడండి — అనువదించిన సలహాను వెంటనే వినండి.",
    },
    records: {
      heading: "పొలం రికార్డులు & రైతు ప్రొఫైల్",
      subheading: "మీ పొలం వివరాలు మరియు సేవ్ చేసిన తెగులు, పంట, పథకాల నివేదికలు.",
      profileTitle: "రైతు ప్రొఫైల్ సెట్టింగ్‌లు",
      farmerName: "రైతు / విద్యార్థి పేరు",
      primaryCrop: "ప్రధాన పంట",
      saveProfile: "ప్రొఫైల్ సేవ్ చేయండి",
      historyTitle: "సేవ్ చేసిన తనిఖీ రికార్డులు",
      emptyHistory: "ఇంకా రికార్డులు లేవు. ఏదైనా మాడ్యూల్ నుండి ఫలితాలను సేవ్ చేయండి.",
    },
    auth: {
      signInTitle: "ఆగ్రోవిజన్‌లోకి సైన్ ఇన్ చేయండి",
      signInSubtitle: "మీ పంట తెగులు పరీక్షలు, భూసార కార్డు సలహాలు, ప్రభుత్వ పథకాలు మరియు రికార్డులను చూడండి.",
      registerTitle: "కొత్త రైతు ప్రొఫైల్",
      registerSubtitle: "మీ రాష్ట్రం, జిల్లా మరియు ప్రధాన పంట వివరాలతో ప్రొఫైల్‌ను రూపొందించండి.",
      signInTab: "సైన్ ఇన్",
      registerTab: "కొత్త రైతు",
      phoneOrId: "మొబైల్ నంబర్ లేదా ఇమెయిల్",
      pinLabel: "పాస్‌వర్డ్ / పిన్",
      fullName: "పూర్తి పేరు",
      signInButton: "సైన్ ఇన్",
      createAccountButton: "ప్రొఫైల్ సేవ్ చేసి ప్రవేశించండి",
      demoButton: "డెమో రైతుగా కొనసాగండి",
      signOut: "సైన్ అవుట్",
      invalidError: "దయచేసి సరైన ఇమెయిల్ లేదా 10-అంకెల మొబైల్ నంబర్ మరియు 4+ అక్షరాల పాస్‌వర్డ్/పిన్ నమోదు చేయండి.",
      localNotice: "స్థానికంగా పనిచేస్తుంది — ఇమెయిల్ లేదా మొబైల్ OTP ద్వారా పాస్‌వర్డ్ రీసెట్ సదుపాయం ఉంది.",
      forgotPassword: "పాస్‌వర్డ్ మర్చిపోయారా?",
      forgotTitle: "OTP ద్వారా పాస్‌వర్డ్ రీసెట్",
      forgotSubtitle: "6-అంకెల OTP పొందడానికి మీ ఇమెయిల్ లేదా 10-అంకెల మొబైల్ నంబర్ నమోదు చేయండి.",
      sendOtpButton: "OTP పంపండి",
      resendOtpButton: "మళ్లీ OTP పంపండి",
      otpLabel: "6-అంకెల OTP కోడ్",
      newPinLabel: "కొత్త పాస్‌వర్డ్ / పిన్",
      confirmPinLabel: "కొత్త పాస్‌వర్డ్‌ను నిర్ధారించండి",
      resetPasswordButton: "OTP ధృవీకరించి పాస్‌వర్డ్ మార్చండి",
      backToSignIn: "సైన్ ఇన్‌కు తిరిగి వెళ్ళండి",
      resetSuccess: "పాస్‌వర్డ్ విజయవంతంగా మార్చబడింది. కొత్త పాస్‌వర్డ్‌తో సైన్ ఇన్ చేయండి.",
      passwordMismatch: "కొత్త పాస్‌వర్డ్ మరియు నిర్ధారణ పాస్‌వర్డ్ సరిపోలడం లేదు.",
      verifyOtpButton: "OTP ధృవీకరించండి",
      signInWithOtp: "మొబైల్ OTP తో సైన్ ఇన్",
      signInWithPin: "పాస్‌వర్డ్ / పిన్ ఉపయోగించండి",
      verifyAndSignIn: "నంబర్ ధృవీకరించి సైన్ ఇన్ చేయండి",
      numberVerified: "ధృవీకరించబడింది",
      mobileNumberOnly: "10-అంకెల మొబైల్ నంబర్",
    },
  },
  kn: {
    brandName: "ಆಗ್ರೋವಿಷನ್",
    brandSubtitle: "ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ವೇದಿಕೆ",
    voiceAssistant: "ಧ್ವನಿ ಸಹಾಯಕ",
    nav: {
      dashboard: "ಹೊಲದ ಅವಲೋಕನ",
      disease: "ಬೆಳೆ ರೋಗ ತಪಾಸಣೆ",
      pest: "ಕೀಟ & 4-ಹಂತದ IPM",
      crops: "ಬೆಳೆ & ಮಣ್ಣಿನ ಸಲಹೆ",
      schemes: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು",
      weather: "ಹವಾಮಾನ & ರೋಗ ರೇಡಾರ್",
      translator: "6-ಭಾಷಾ ಅನುವಾದಕ",
      records: "ಕೃಷಿ ದಾಖಲೆಗಳು",
    },
    common: {
      analyze: "ಪರೀಕ್ಷಿಸಿ",
      loading: "ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...",
      saveRecord: "ದಾಖಲೆಯಲ್ಲಿ ಉಳಿಸಿ",
      savedToast: "ಕೃಷಿ ದಾಖಲೆಯಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ",
      translate: "ಅನುವಾದಿಸಿ",
      translating: "ಅನುವಾದಿಸಲಾಗುತ್ತಿದೆ...",
      listen: "ಕೇಳಿ",
      stopAudio: "ನಿಲ್ಲಿಸಿ",
      state: "ರಾಜ್ಯ",
      district: "ಜಿಲ್ಲೆ",
      crop: "ಬೆಳೆ",
      season: "ಋತು",
      soilType: "ಮಣ್ಣಿನ ವಿಧ",
      refresh: "ನವೀಕರಿಸಿ",
      exportCsv: "CSV ಡೌನ್‌ಲೋಡ್",
      clearAll: "ಎಲ್ಲಾ ತೆರವುಗೊಳಿಸಿ",
      openPortal: "ಅಧಿಕೃತ ಪೋರ್ಟಲ್",
      close: "ಮುಚ್ಚಿ",
    },
    dashboard: {
      heading: "ಭಾರತೀಯ ರೈತರ ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ವೇದಿಕೆ",
      subheading: "ಬೆಳೆ ರೋಗ ಪತ್ತೆ, 4-ಹಂತದ ಕೀಟ ನಿರ್ವಹಣೆ, ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಗೊಬ್ಬರ ಯೋಜನೆ, ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು ಮತ್ತು ಹವಾಮಾನ ಸಲಹೆ.",
      quickTools: "ಪ್ರಮುಖ ಕೃಷಿ ಸೇವೆಗಳು",
      fieldWeather: "ಸ್ಥಳೀಯ ಸಿಂಪಡಣೆ & ರೋಗ ರೇಡಾರ್",
      recentLogs: "ಇತ್ತೀಚಿನ ಹೊಲದ ತಪಾಸಣೆ ದಾಖಲೆಗಳು",
      noLogs: "ಇನ್ನೂ ಯಾವುದೇ ದಾಖಲೆಗಳನ್ನು ಉಳಿಸಲಾಗಿಲ್ಲ. ಪರೀಕ್ಷೆ ನಡೆಸಿ ಉಳಿಸಿ.",
      voiceHint: "ಧ್ವನಿ ಆಜ್ಞೆಗಳು: 'ಭತ್ತದ ಬೆಂಕಿ ರೋಗ ತೋರಿಸು', 'ಮುಂಗಾರು ಬೆಳೆ ಸಲಹೆ', 'ಪಿಎಂ-ಕಿಸಾನ್ ಯೋಜನೆ'.",
    },
    disease: {
      heading: "ಬೆಳೆ ರೋಗ ಪತ್ತೆ & CIBRC ಸಲಹೆ",
      subheading: "ಎಲೆಯ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ PlantVillage ಮಾದರಿಯನ್ನು ಆರಿಸಿ ಲಕ್ಷಣಗಳು ಮತ್ತು ಔಷಧಿ ಪ್ರಮಾಣ ಪಡೆಯಿರಿ.",
      uploadTitle: "ಎಲೆಯ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
      uploadHint: "ಮೊಬೈಲ್ ಕ್ಯಾಮೆರಾ ಅಥವಾ ಗ್ಯಾಲರಿಯಿಂದ JPG, PNG ಚಿತ್ರಗಳು",
      cropHintLabel: "ಬೆಳೆಯ ಹೆಸರು (ಐಚ್ಛಿಕ)",
      samplesTitle: "PlantVillage ಮಾದರಿ ಎಲೆಗಳು",
      symptoms: "ರೋಗದ ಲಕ್ಷಣಗಳು",
      causes: "ಕಾರಣಗಳು & ಹವಾಮಾನ",
      organic: "ಸಾವಯವ ನಿರ್ವಹಣೆ",
      chemical: "CIBRC ರಾಸಾಯನಿಕ ಚಿಕಿತ್ಸೆ",
      safety: "ಸುರಕ್ಷತಾ ಕ್ರಮಗಳು",
      prevention: "ಮುನ್ನೆಚ್ಚರಿಕೆ ಪಟ್ಟಿ",
      openCamera: "ಕ್ಯಾಮೆರಾ ತೆರೆಯಿರಿ",
      capturePhoto: "ಫೋಟೋ ತೆಗೆದು ಪರೀಕ್ಷಿಸಿ",
      cancelCamera: "ಕ್ಯಾಮೆರಾ ಮುಚ್ಚಿ",
      incorrectImageTitle: "ತಪ್ಪಾದ ಚಿತ್ರ (Incorrect Image)",
      incorrectImageHint: "ಸಸ್ಯ ಅಥವಾ ಬೆಳೆಯ ಎಲೆ ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಬೆಳೆಯ ಎಲೆಯ ಸ್ಪಷ್ಟ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
    },
    pest: {
      heading: "ಕೀಟ ಗುರುತಿಸುವಿಕೆ & 4-ಹಂತದ IPM",
      subheading: "ಪ್ರಮುಖ ಭಾರತೀಯ ಬೆಳೆ ಕೀಟಗಳಿಗೆ ಆರ್ಥಿಕ ಹಾನಿ ಮಿತಿ (ETL) ಮತ್ತು ಸಮಗ್ರ ಕೀಟ ನಿರ್ವಹಣೆ.",
      selectPest: "ಪ್ರಮುಖ ಬೆಳೆ ಕೀಟಗಳು",
      symptomInput: "ಬೆಳೆ ಅಥವಾ ಹಾನಿಯ ವಿವರ ಬರೆಯಿರಿ",
      etlLabel: "ಆರ್ಥಿಕ ಹಾನಿ ಮಿತಿ (ETL)",
      tierCultural: "ಹಂತ 1 · ಬೇಸಾಯ ಕ್ರಮಗಳು",
      tierBiological: "ಹಂತ 2 · ಜೈವಿಕ ನಿಯಂತ್ರಣ",
      tierChemical: "ಹಂತ 3 · ರಾಸಾಯನಿಕ (CIBRC)",
      tierPpe: "ಹಂತ 4 · ರಕ್ಷಣಾ ಸಾಧನ & ಸುರಕ್ಷತೆ",
    },
    crops: {
      heading: "ಋತು & ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಬೆಳೆ ಸಲಹೆಗಾರ",
      subheading: "ಮುಂಗಾರು, ಹಿಂಗಾರು, ಬೇಸಿಗೆ ಋತುಗಳು ಮತ್ತು 6 ಭಾರತೀಯ ಮಣ್ಣಿನ ವಿಧಗಳಿಗೆ pH ಹಾಗೂ NPK ಗೊಬ್ಬರ ಲೆಕ್ಕಾಚಾರ.",
      irrigation: "ನೀರಾವರಿ ಮೂಲ",
      phLabel: "ಮಣ್ಣಿನ pH (4.5 - 9.0)",
      nLabel: "ಸಾರಜನಕ N (ಕೆಜಿ/ಹೆಕ್ಟೇರ್)",
      pLabel: "ರಂಜಕ P (ಕೆಜಿ/ಹೆಕ್ಟೇರ್)",
      kLabel: "ಪೊಟ್ಯಾಸಿಯಮ್ K (ಕೆಜಿ/ಹೆಕ್ಟೇರ್)",
      getRecommendations: "ಬೆಳೆ & ಗೊಬ್ಬರ ಯೋಜನೆ ಪಡೆಯಿರಿ",
      soilSummary: "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಮೌಲ್ಯಮಾಪನ",
      fertilizerPlan: "ಪ್ರತಿ ಎಕರೆಗೆ ಗೊಬ್ಬರ ವೇಳಾಪಟ್ಟಿ",
    },
    schemes: {
      heading: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳ ಅರ್ಹತಾ ಕ್ಯಾಲ್ಕುಲೇಟರ್",
      subheading: "ನಿಮ್ಮ ಜಮೀನು, ರಾಜ್ಯ ಮತ್ತು ಬೆಳೆ ಆಧಾರದ ಮೇಲೆ ಕೇಂದ್ರ ಹಾಗೂ ರಾಜ್ಯ ರೈತ ಯೋಜನೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
      landAcres: "ಸಾಗುವಳಿ ಭೂಮಿ (ಎಕರೆ)",
      farmerCategory: "ರೈತ ವರ್ಗ",
      cropCategory: "ಬೆಳೆ ವರ್ಗ",
      hasKcc: "ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ (KCC) ಹೊಂದಿದ್ದೇನೆ",
      hasSoilCard: "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಇದೆ",
      dripInterest: "ಹನಿ ನೀರಾವರಿ ಸಬ್ಸಿಡಿಯಲ್ಲಿ ಆಸಕ್ತಿ ಇದೆ",
      checkEligibility: "ಅರ್ಹ ಯೋಜನೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ",
      documentsRequired: "ಅಗತ್ಯ ದಾಖಲೆಗಳು",
    },
    weather: {
      heading: "ನೇರ ಹವಾಮಾನ & ರೋಗ ಅಪಾಯ ರೇಡಾರ್",
      subheading: "ಶಿಲೀಂಧ್ರ, ಬ್ಯಾಕ್ಟೀರಿಯಾ ಮತ್ತು ಕೀಟ ಅಪಾಯ ಮಟ್ಟಗಳೊಂದಿಗೆ ಸುರಕ್ಷಿತ ಸಿಂಪಡಣೆ ಸಮಯ.",
      fungalRisk: "ಶಿಲೀಂಧ್ರ ರೋಗದ ಅಪಾಯ",
      bacterialRisk: "ಬ್ಯಾಕ್ಟೀರಿಯಾ ಹರಡುವ ಅಪಾಯ",
      pestRisk: "ಕೀಟ ಬಾಧೆ ಅಪಾಯ",
      sprayWindows: "ಇಂದಿನ ಸುರಕ್ಷಿತ ಸಿಂಪಡಣೆ ಸಮಯ",
      forecastTitle: "5-ದಿನಗಳ ಕೃಷಿ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ",
    },
    translator: {
      heading: "ಮಾತನಾಡಿ ಅನುವಾದಿಸಿ & ಕೇಳಿ (6 ಭಾಷೆಗಳು)",
      subheading: "ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ — ಇಂಗ್ಲಿಷ್, ತೆಲುಗು, ಕನ್ನಡ, ಹಿಂದಿ, ಮಲಯಾಳಂ ಮತ್ತು ತಮಿಳಿನಲ್ಲಿ ಅನುವಾದಿಸಿ ಕೇಳಿ.",
      sourceLang: "ಮಾತನಾಡುವ / ಮೂಲ ಭಾಷೆ",
      targetLang: "ಅನುವಾದ & ಕೇಳುವ ಭಾಷೆ",
      inputPlaceholder: "ಮೇಲಿನ 'ಮಾತನಾಡಿ ಅನುವಾದಿಸಿ' ಒತ್ತಿ ಅಥವಾ ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ...",
      translateAction: "ಅನುವಾದಿಸಿ",
      swapAction: "ಬದಲಿಸಿ",
      quickPhrases: "ಸಾಮಾನ್ಯ ಕೃಷಿ ವಾಕ್ಯಗಳು",
      resultLabel: "ಅನುವಾದಿತ ಪಠ್ಯ",
      speakAction: "ಮಾತನಾಡಿ ಅನುವಾದಿಸಿ",
      stopMicAction: "ನಿಲ್ಲಿಸಿ & ಅನುವಾದಿಸಿ",
      listeningStatus: "ಆಲಿಸುತ್ತಿದೆ — ನಿಮ್ಮ ಕೃಷಿ ಮಾಹಿತಿಯನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ...",
      processingVoice: "ಧ್ವನಿಯನ್ನು ಗುರುತಿಸಿ ಅನುವಾದಿಸಲಾಗುತ್ತಿದೆ...",
      autoListen: "ಮಾತನಾಡಿದ ನಂತರ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಕೇಳಿ",
      listenOriginal: "ಮೂಲ ಕೇಳಿ",
      listenTranslation: "ಅನುವಾದ ಕೇಳಿ",
      speedSlow: "ನಿಧಾನ",
      speedNormal: "ಸಾಮಾನ್ಯ",
      recentHistory: "ಇತ್ತೀಚಿನ ಅನುವಾದಗಳು",
      voicePromptHint: "ಮೈಕ್ ಬಟನ್ ಒತ್ತಿ ಮಾತನಾಡಿ, ಅನುವಾದಿತ ಸಲಹೆಯನ್ನು ತಕ್ಷಣ ಕೇಳಿ.",
    },
    records: {
      heading: "ಕೃಷಿ ದಾಖಲೆಗಳು & ರೈತ ಪ್ರೊಫೈಲ್",
      subheading: "ನಿಮ್ಮ ಜಮೀನು ವಿವರ ಮತ್ತು ಉಳಿಸಿದ ರೋಗ, ಕೀಟ, ಬೆಳೆ ಹಾಗೂ ಯೋಜನೆ ವರದಿಗಳು.",
      profileTitle: "ರೈತ ಪ್ರೊಫೈಲ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
      farmerName: "ರೈತ / ವಿದ್ಯಾರ್ಥಿ ಹೆಸರು",
      primaryCrop: "ಪ್ರಮುಖ ಬೆಳೆ",
      saveProfile: "ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ",
      historyTitle: "ಉಳಿಸಿದ ತಪಾಸಣೆ ದಾಖಲೆಗಳು",
      emptyHistory: "ಇನ್ನೂ ಯಾವುದೇ ದಾಖಲೆಗಳಿಲ್ಲ. ಯಾವುದೇ ವಿಭಾಗದಿಂದ ಫಲಿತಾಂಶಗಳನ್ನು ಉಳಿಸಿ.",
    },
    auth: {
      signInTitle: "ಆಗ್ರೋವಿಷನ್‌ಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ",
      signInSubtitle: "ಬೆಳೆ ರೋಗ ತಪಾಸಣೆ, ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಸಲಹೆ ಮತ್ತು ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಪ್ರವೇಶಿಸಿ.",
      registerTitle: "ಹೊಸ ರೈತ ಪ್ರೊಫೈಲ್ ರಚಿಸಿ",
      registerSubtitle: "ನಿಮ್ಮ ರಾಜ್ಯ, ಜಿಲ್ಲೆ ಮತ್ತು ಪ್ರಮುಖ ಬೆಳೆ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.",
      signInTab: "ಸೈನ್ ಇನ್",
      registerTab: "ಹೊಸ ರೈತ",
      phoneOrId: "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಅಥವಾ ಇಮೇಲ್",
      pinLabel: "ಪಾಸ್‌ವರ್ಡ್ / ಪಿನ್",
      fullName: "ಪೂರ್ಣ ಹೆಸರು",
      signInButton: "ಸೈನ್ ಇನ್",
      createAccountButton: "ಪ್ರೊಫೈಲ್ ರಚಿಸಿ",
      demoButton: "ಡೆಮೊ ರೈತರಾಗಿ ಮುಂದುವರಿಯಿರಿ",
      signOut: "ಸೈನ್ ಔಟ್",
      invalidError: "ದಯವಿಟ್ಟು ಮಾನ್ಯ ಇಮೇಲ್ ಅಥವಾ 10-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು 4+ ಅಕ್ಷರಗಳ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ.",
      localNotice: "ಸ್ಥಳೀಯವಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ — ಇಮೇಲ್ ಅಥವಾ ಮೊಬೈಲ್ OTP ಮೂಲಕ ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಬಹುದು.",
      forgotPassword: "ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರುವಿರಾ?",
      forgotTitle: "OTP ಮೂಲಕ ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಿ",
      forgotSubtitle: "6-ಅಂಕಿಯ OTP ಪಡೆಯಲು ನಿಮ್ಮ ಇಮೇಲ್ ಅಥವಾ 10-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.",
      sendOtpButton: "OTP ಕಳುಹಿಸಿ",
      resendOtpButton: "ಮತ್ತೆ OTP ಕಳುಹಿಸಿ",
      otpLabel: "6-ಅಂಕಿಯ OTP ಕೋಡ್",
      newPinLabel: "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ / ಪಿನ್",
      confirmPinLabel: "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ",
      resetPasswordButton: "OTP ಪರಿಶೀಲಿಸಿ ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸಿ",
      backToSignIn: "ಸೈನ್ ಇನ್‌ಗೆ ಹಿಂತಿರುಗಿ",
      resetSuccess: "ಪಾಸ್‌ವರ್ಡ್ ಯಶಸ್ವಿಯಾಗಿ ಬದಲಾಗಿದೆ. ಹೊಸ ಪಾಸ್‌ವರ್ಡ್‌ನೊಂದಿಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.",
      passwordMismatch: "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು ದೃಢೀಕರಣ ಹೊಂದಾಣಿಕೆಯಾಗುತ್ತಿಲ್ಲ.",
      verifyOtpButton: "OTP ಪರಿಶೀಲಿಸಿ",
      signInWithOtp: "ಮೊಬೈಲ್ OTP ಮೂಲಕ ಸೈನ್ ಇನ್",
      signInWithPin: "ಪಾಸ್‌ವರ್ಡ್ / ಪಿನ್ ಬಳಸಿ",
      verifyAndSignIn: "ಸಂಖ್ಯೆ ಪರಿಶೀಲಿಸಿ ಸೈನ್ ಇನ್ ಮಾಡಿ",
      numberVerified: "ಪರಿಶೀಲಿಸಲಾಗಿದೆ",
      mobileNumberOnly: "10-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
    },
  },
  hi: {
    brandName: "एग्रोविज़न",
    brandSubtitle: "स्मार्ट कृषि कार्यशाला",
    voiceAssistant: "वॉइस सहायक",
    nav: {
      dashboard: "खेत अवलोकन",
      disease: "फसल रोग जांच",
      pest: "कीट एवं 4-स्तरीय IPM",
      crops: "फसल एवं मिट्टी सलाह",
      schemes: "सरकारी योजनाएं",
      weather: "मौसम एवं रोग रडार",
      translator: "6-भाषा अनुवादक",
      records: "खेत रिकॉर्ड",
    },
    common: {
      analyze: "जांच करें",
      loading: "विश्लेषण हो रहा है...",
      saveRecord: "रिकॉर्ड में सहेजें",
      savedToast: "खेत रिकॉर्ड में सहेजा गया",
      translate: "अनुवाद करें",
      translating: "अनुवाद हो रहा है...",
      listen: "सुनें",
      stopAudio: "रोकें",
      state: "राज्य",
      district: "जिला",
      crop: "फसल",
      season: "मौसम (सीजन)",
      soilType: "मिट्टी का प्रकार",
      refresh: "ताज़ा करें",
      exportCsv: "CSV डाउनलोड",
      clearAll: "सभी हटाएं",
      openPortal: "आधिकारिक पोर्टल",
      close: "बंद करें",
    },
    dashboard: {
      heading: "भारतीय किसानों के लिए स्मार्ट कृषि कार्यशाला",
      subheading: "फसल रोग पहचान, 4-स्तरीय कीट प्रबंधन, मृदा स्वास्थ्य कार्ड उर्वरक योजना, सरकारी योजनाएं और लाइव छिड़काव मौसम।",
      quickTools: "प्रमुख कृषि मॉड्यूल",
      fieldWeather: "स्थानीय छिड़काव एवं रोग रडार",
      recentLogs: "हाल के खेत निरीक्षण रिकॉर्ड",
      noLogs: "अभी तक कोई निरीक्षण सहेजा नहीं गया है। कोई जांच चलाएं और सहेजें।",
      voiceHint: "बोलकर देखें: 'धान का झोंका रोग दिखाएं', 'खरीफ फसल सलाह', 'पीएम-किसान योजना खोलें'।",
    },
    disease: {
      heading: "फसल रोग पहचान एवं CIBRC सलाह",
      subheading: "पत्ती की फोटो अपलोड करें या PlantVillage नमूना चुनें और लक्षण, जैविक उपाय तथा CIBRC दवा की मात्रा जानें।",
      uploadTitle: "पत्ती की फोटो अपलोड करें",
      uploadHint: "मोबाइल कैमरा या गैलरी से JPG, PNG फोटो चुनें",
      cropHintLabel: "फसल का नाम (वैकल्पिक)",
      samplesTitle: "PlantVillage संदर्भ पत्तियां",
      symptoms: "रोग के लक्षण",
      causes: "रोगजनक एवं अनुकूल मौसम",
      organic: "जैविक एवं कृषि प्रबंधन",
      chemical: "CIBRC रासायनिक उपचार",
      safety: "सुरक्षा एवं कटाई पूर्व सावधानियां",
      prevention: "बचाव जांच सूची",
      openCamera: "कैमरा से फोटो लें",
      capturePhoto: "फोटो खींचें और जांचें",
      cancelCamera: "कैमरा बंद करें",
      incorrectImageTitle: "गलत छवि (Incorrect Image)",
      incorrectImageHint: "फोटो में कोई पौधा या फसल की पत्ती नहीं मिली। कृपया फसल की पत्ती की स्पष्ट फोटो अपलोड करें।",
    },
    pest: {
      heading: "कीट पहचान एवं 4-स्तरीय IPM",
      subheading: "प्रमुख भारतीय फसल कीटों के लिए आर्थिक क्षति स्तर (ETL) और 4-स्तरीय समेकित कीट प्रबंधन।",
      selectPest: "प्रमुख भारतीय फसल कीट",
      symptomInput: "फसल या नुकसान का विवरण लिखें",
      etlLabel: "आर्थिक क्षति स्तर (ETL)",
      tierCultural: "स्तर 1 · कृषि क्रियाएं",
      tierBiological: "स्तर 2 · जैविक नियंत्रण",
      tierChemical: "स्तर 3 · रासायनिक (CIBRC)",
      tierPpe: "स्तर 4 · सुरक्षा उपकरण एवं सावधानी",
    },
    crops: {
      heading: "मौसम एवं मृदा स्वास्थ्य कार्ड फसल सलाहकार",
      subheading: "खरीफ, रबी और जायद मौसम तथा 6 भारतीय मिट्टी प्रकारों के लिए pH और NPK आधारित उर्वरक योजना।",
      irrigation: "सिंचाई का साधन",
      phLabel: "मिट्टी का pH (4.5 - 9.0)",
      nLabel: "नाइट्रोजन N (किग्रा/हेक्टेयर)",
      pLabel: "फॉस्फोरस P (किग्रा/हेक्टेयर)",
      kLabel: "पोटाश K (किग्रा/हेक्टेयर)",
      getRecommendations: "फसल एवं खाद योजना निकालें",
      soilSummary: "मृदा स्वास्थ्य कार्ड विश्लेषण",
      fertilizerPlan: "प्रति एकड़ उर्वरक समय-सारणी",
    },
    schemes: {
      heading: "सरकारी योजना पात्रता कैलकुलेटर",
      subheading: "अपनी भूमि, राज्य और फसल श्रेणी के आधार पर केंद्रीय और राज्य किसान कल्याण योजनाओं की पात्रता जांचें।",
      landAcres: "खेती की भूमि (एकड़)",
      farmerCategory: "किसान श्रेणी",
      cropCategory: "फसल श्रेणी",
      hasKcc: "किसान क्रेडिट कार्ड (KCC) सक्रिय है",
      hasSoilCard: "मृदा स्वास्थ्य कार्ड उपलब्ध है",
      dripInterest: "ड्रिप / स्प्रिंकलर सब्सिडी में रुचि है",
      checkEligibility: "पात्र योजनाएं जांचें",
      documentsRequired: "आवश्यक दस्तावेज",
    },
    weather: {
      heading: "लाइव मौसम एवं रोग जोखिम रडार",
      subheading: "फफूंद, जीवाणु और कीट जोखिम स्कोरिंग के साथ आज के सुरक्षित छिड़काव समय।",
      fungalRisk: "फफूंद रोग जोखिम",
      bacterialRisk: "जीवाणु प्रसार जोखिम",
      pestRisk: "रस चूसक एवं इल्ली कीट जोखिम",
      sprayWindows: "आज के सुरक्षित छिड़काव समय",
      forecastTitle: "5-दिवसीय कृषि मौसम पूर्वानुमान",
    },
    translator: {
      heading: "बोलकर अनुवाद करें और सुनें (6 भाषाएं)",
      subheading: "अपनी भाषा में बोलें या लिखें — अंग्रेजी, तेलुगु, कन्नड़, हिंदी, मलयालम और तमिल में अनुवाद कर आवाज में सुनें।",
      sourceLang: "किसान बोलें / स्रोत भाषा",
      targetLang: "अनुवाद और सुनने की भाषा",
      inputPlaceholder: "ऊपर 'बोलकर अनुवाद करें' दबाएं या यहां लिखें...",
      translateAction: "अनुवाद करें",
      swapAction: "अदला-बदली",
      quickPhrases: "सामान्य कृषि सलाह वाक्य",
      resultLabel: "अनुवादित पाठ",
      speakAction: "बोलकर अनुवाद करें",
      stopMicAction: "रोकें और अनुवाद करें",
      listeningStatus: "सुन रहा है — अपनी खेती की बात या सवाल साफ बोलें...",
      processingVoice: "आवाज पहचानकर अनुवाद हो रहा है...",
      autoListen: "बोलने के बाद अपने-आप सुनाएं",
      listenOriginal: "मूल सुनें",
      listenTranslation: "अनुवाद सुनें",
      speedSlow: "धीमा",
      speedNormal: "सामान्य",
      recentHistory: "हाल के अनुवाद",
      voicePromptHint: "माइक बटन दबाकर अपनी भाषा में बोलें और अनुवादित सलाह तुरंत सुनें।",
    },
    records: {
      heading: "खेत रिकॉर्ड एवं किसान प्रोफाइल",
      subheading: "आपकी किसान प्रोफाइल और सहेजे गए रोग, कीट, फसल एवं योजना रिकॉर्ड।",
      profileTitle: "किसान प्रोफाइल सेटिंग्स",
      farmerName: "किसान / छात्र का नाम",
      primaryCrop: "मुख्य फसल",
      saveProfile: "प्रोफाइल सहेजें",
      historyTitle: "सहेजे गए निरीक्षण रिकॉर्ड",
      emptyHistory: "अभी कोई रिकॉर्ड सहेजा नहीं गया है। किसी भी मॉड्यूल से परिणाम सहेजें।",
    },
    auth: {
      signInTitle: "एग्रोविज़न में साइन इन करें",
      signInSubtitle: "अपनी फसल रोग जांच, मृदा स्वास्थ्य कार्ड सलाह, योजनाएं और खेत रिकॉर्ड देखें।",
      registerTitle: "नया किसान प्रोफाइल बनाएं",
      registerSubtitle: "अपने राज्य, जिले और मुख्य फसल के अनुसार सलाह पाने के लिए विवरण भरें।",
      signInTab: "साइन इन",
      registerTab: "नया किसान",
      phoneOrId: "मोबाइल नंबर या ईमेल",
      pinLabel: "पासवर्ड / पिन",
      fullName: "पूरा नाम",
      signInButton: "साइन इन करें",
      createAccountButton: "प्रोफाइल बनाएं",
      demoButton: "डेमो किसान के रूप में जारी रखें",
      signOut: "साइन आउट",
      invalidError: "कृपया सही ईमेल या 10-अंकों का मोबाइल नंबर और 4+ अक्षरों का पासवर्ड/पिन दर्ज करें।",
      localNotice: "स्थानीय रूप से चलता है — ईमेल या मोबाइल OTP से पासवर्ड रीसेट की सुविधा उपलब्ध है।",
      forgotPassword: "पासवर्ड भूल गए?",
      forgotTitle: "OTP से पासवर्ड रीसेट करें",
      forgotSubtitle: "6-अंकों का OTP पाने के लिए अपना ईमेल या 10-अंकों का मोबाइल नंबर दर्ज करें।",
      sendOtpButton: "OTP भेजें",
      resendOtpButton: "OTP दोबारा भेजें",
      otpLabel: "6-अंकों का OTP",
      newPinLabel: "नया पासवर्ड / पिन",
      confirmPinLabel: "नया पासवर्ड दोबारा लिखें",
      resetPasswordButton: "OTP जांचें और पासवर्ड बदलें",
      backToSignIn: "साइन इन पर वापस जाएं",
      resetSuccess: "पासवर्ड सफलतापूर्वक बदल गया है। अब नए पासवर्ड से साइन इन करें।",
      passwordMismatch: "नया पासवर्ड और पुष्टि पासवर्ड मेल नहीं खाते।",
      verifyOtpButton: "OTP सत्यापित करें",
      signInWithOtp: "मोबाइल OTP से साइन इन करें",
      signInWithPin: "पासवर्ड / पिन का उपयोग करें",
      verifyAndSignIn: "नंबर सत्यापित करें और साइन इन करें",
      numberVerified: "सत्यापित",
      mobileNumberOnly: "10-अंकों का मोबाइल नंबर",
    },
  },
  ml: {
    brandName: "അഗ്രോവിഷൻ",
    brandSubtitle: "സ്മാർട്ട് കൃഷി സഹായി",
    voiceAssistant: "വോയ്‌സ് അസിസ്റ്റന്റ്",
    nav: {
      dashboard: "കൃഷിയിട അവലോകനം",
      disease: "വിള രോഗ പരിശോധന",
      pest: "കീടം & 4-തല IPM",
      crops: "വിള & മണ്ണ് ഉപദേശം",
      schemes: "സർക്കാർ പദ്ധതികൾ",
      weather: "കാലാവസ്ഥ & രോഗ റഡാർ",
      translator: "6-ഭാഷാ വിവർത്തകൻ",
      records: "കൃഷി രേഖകൾ",
    },
    common: {
      analyze: "പരിശോധിക്കുക",
      loading: "വിശകലനം ചെയ്യുന്നു...",
      saveRecord: "രേഖയിൽ സൂക്ഷിക്കുക",
      savedToast: "കൃഷി രേഖയിൽ സൂക്ഷിച്ചു",
      translate: "വിവർത്തനം",
      translating: "വിവർത്തനം ചെയ്യുന്നു...",
      listen: "കേൾക്കുക",
      stopAudio: "നിർത്തുക",
      state: "സംസ്ഥാനം",
      district: "ജില്ല",
      crop: "വിള",
      season: "സീസൺ",
      soilType: "മണ്ണിനം",
      refresh: "പുതുക്കുക",
      exportCsv: "CSV ഡൗൺലോഡ്",
      clearAll: "എല്ലാം മായ്ക്കുക",
      openPortal: "ഔദ്യോഗിക പോർട്ടൽ",
      close: "അടയ്ക്കുക",
    },
    dashboard: {
      heading: "ഇന്ത്യൻ കർഷകർക്കായുള്ള സ്മാർട്ട് കൃഷി വേദി",
      subheading: "വിള രോഗ നിർണയം, 4-തല കീടനിയന്ത്രണം, സോയിൽ ഹെൽത്ത് കാർഡ് വളപ്രയോഗം, സർക്കാർ പദ്ധതികൾ, കാലാവസ്ഥാ മുന്നറിയിപ്പുകൾ.",
      quickTools: "പ്രധാന കൃഷി വിഭാഗങ്ങൾ",
      fieldWeather: "പ്രാദേശിക മരുന്ന് തളിക്കൽ & രോഗ റഡാർ",
      recentLogs: "സമീപകാല കൃഷിയിട പരിശോധനകൾ",
      noLogs: "രേഖകളൊന്നും സൂക്ഷിച്ചിട്ടില്ല. ഏതെങ്കിലും പരിശോധന നടത്തി സൂക്ഷിക്കുക.",
      voiceHint: "വോയ്‌സ് കമാൻഡുകൾ: 'നെല്ലിലെ കുലവാട്ടം കാണിക്കുക', 'ഖരീഫ് വിള ഉപദേശം', 'പി.എം-കിസാൻ പദ്ധതികൾ'.",
    },
    disease: {
      heading: "വിള രോഗ നിർണയവും CIBRC ഉപദേശവും",
      subheading: "ഇലയുടെ ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുകയോ PlantVillage മാതൃക തിരഞ്ഞെടുക്കുകയോ ചെയ്യുക.",
      uploadTitle: "ഇലയുടെ ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക",
      uploadHint: "മൊബൈൽ ക്യാമറയിൽ നിന്നോ ഗാലറിയിൽ നിന്നോ JPG, PNG ചിത്രങ്ങൾ",
      cropHintLabel: "വിളയുടെ പേര് (ഐച്ഛികം)",
      samplesTitle: "PlantVillage മാതൃകാ ഇലകൾ",
      symptoms: "രോഗലക്ഷണങ്ങൾ",
      causes: "കാരണങ്ങളും കാലാവസ്ഥയും",
      organic: "ജൈവ നിയന്ത്രണ മാർഗ്ഗങ്ങൾ",
      chemical: "CIBRC രാസ ചികിത്സ",
      safety: "സുരക്ഷാ മുൻകരുതലുകൾ",
      prevention: "പ്രതിരോധ ചെക്ക്‌ലിസ്റ്റ്",
      openCamera: "ക്യാമറ തുറക്കുക",
      capturePhoto: "ഫോട്ടോ എടുത്ത് പരിശോധിക്കുക",
      cancelCamera: "ക്യാമറ അടയ്ക്കുക",
      incorrectImageTitle: "തെറ്റായ ചിത്രം (Incorrect Image)",
      incorrectImageHint: "ചെടിയോ വിളയുടെ ഇലയോ കണ്ടെത്തിയില്ല. ദയവായി വിളയുടെ ഇലയുടെ വ്യക്തമായ ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക.",
    },
    pest: {
      heading: "കീട നിർണയവും 4-തല IPM-ഉം",
      subheading: "പ്രധാന ഇന്ത്യൻ വിള കീടങ്ങൾക്കുള്ള സാമ്പത്തിക നഷ്ട പരിധിയും (ETL) സംയോജിത കീടനിയന്ത്രണവും.",
      selectPest: "പ്രധാന വിള കീടങ്ങൾ",
      symptomInput: "വിളയുടെയോ കീടബാധയുടെയോ വിവരണം നൽകുക",
      etlLabel: "സാമ്പത്തിക നഷ്ട പരിധി (ETL)",
      tierCultural: "ഘട്ടം 1 · കൃഷി രീതികൾ",
      tierBiological: "ഘട്ടം 2 · ജൈവ നിയന്ത്രണം",
      tierChemical: "ഘട്ടം 3 · രാസ നിയന്ത്രണം (CIBRC)",
      tierPpe: "ഘട്ടം 4 · സുരക്ഷാ കവചവും മുൻകരുതലും",
    },
    crops: {
      heading: "സീസൺ & സോയിൽ ഹെൽത്ത് കാർഡ് വിള ഉപദേശകൻ",
      subheading: "ഖരീഫ്, റബി, സൈദ് സീസണുകളിലും 6 ഇന്ത്യൻ മണ്ണിനങ്ങളിലും pH, NPK അടിസ്ഥാനമാക്കിയുള്ള വളപ്രയോഗം.",
      irrigation: "ജലസേചന രീതി",
      phLabel: "മണ്ണിന്റെ pH (4.5 - 9.0)",
      nLabel: "നൈട്രജൻ N (കി.ഗ്രാം/ഹെക്ടർ)",
      pLabel: "ഫോസ്ഫറസ് P (കി.ഗ്രാം/ഹെക്ടർ)",
      kLabel: "പൊട്ടാസ്യം K (കി.ഗ്രാം/ഹെക്ടർ)",
      getRecommendations: "വിളയും വളപ്രയോഗവും കാണുക",
      soilSummary: "സോയിൽ ഹെൽത്ത് കാർഡ് വിലയിരുത്തൽ",
      fertilizerPlan: "ഏക്കറിനുള്ള വളപ്രയോഗ പട്ടിക",
    },
    schemes: {
      heading: "സർക്കാർ പദ്ധതി യോഗ്യതാ കാൽക്കുലേറ്റർ",
      subheading: "നിങ്ങളുടെ ഭൂമിയുടെ അളവും സംസ്ഥാനവും വിളയും അനുസരിച്ച് കേന്ദ്ര-സംസ്ഥാന പദ്ധതികൾ പരിശോധിക്കുക.",
      landAcres: "കൃഷിഭൂമി (ഏക്കർ)",
      farmerCategory: "കർഷക വിഭാഗം",
      cropCategory: "വിള വിഭാഗം",
      hasKcc: "കിസാൻ ക്രെഡിറ്റ് കാർഡ് (KCC) ഉണ്ട്",
      hasSoilCard: "സോയിൽ ഹെൽത്ത് കാർഡ് ഉണ്ട്",
      dripInterest: "തുള്ളിനന സബ്സിഡിയിൽ താല്പര്യമുണ്ട്",
      checkEligibility: "യോഗ്യമായ പദ്ധതികൾ കാണുക",
      documentsRequired: "ആവശ്യമായ രേഖകൾ",
    },
    weather: {
      heading: "തത്സമയ കാലാവസ്ഥ & രോഗ സാധ്യതാ റഡാർ",
      subheading: "കുമിൾ, ബാക്ടീരിയ, കീട സാധ്യതകളും മരുന്ന് തളിക്കാൻ അനുയോജ്യമായ സമയവും.",
      fungalRisk: "കുമിൾ രോഗ സാധ്യത",
      bacterialRisk: "ബാക്ടീരിയ വ്യാപന സാധ്യത",
      pestRisk: "കീടബാധ സാധ്യത",
      sprayWindows: "ഇന്നത്തെ സുരക്ഷിത തളിക്കൽ സമയം",
      forecastTitle: "5-ദിവസത്തെ കാർഷിക കാലാവസ്ഥാ പ്രവചനം",
    },
    translator: {
      heading: "സംസാരിച്ച് വിവർത്തനം ചെയ്യുക & കേൾക്കുക (6 ഭാഷകൾ)",
      subheading: "നിങ്ങളുടെ ഭാഷയിൽ സംസാരിക്കുകയോ ടൈപ്പ് ചെയ്യുകയോ ചെയ്യുക — 6 ഇന്ത്യൻ ഭാഷകളിൽ വിവർത്തനം ചെയ്ത് കേൾക്കുക.",
      sourceLang: "സംസാരിക്കുന്ന / ഉറവിട ഭാഷ",
      targetLang: "വിവർത്തനം & കേൾക്കേണ്ട ഭാഷ",
      inputPlaceholder: "മുകളിലെ 'സംസാരിച്ച് വിവർത്തനം' അമർത്തുക അല്ലെങ്കിൽ ടൈപ്പ് ചെയ്യുക...",
      translateAction: "വിവർത്തനം ചെയ്യുക",
      swapAction: "മാറ്റുക",
      quickPhrases: "സാധാരണ കാർഷിക വാക്യങ്ങൾ",
      resultLabel: "വിവർത്തന ഫലം",
      speakAction: "സംസാരിച്ച് വിവർത്തനം",
      stopMicAction: "നിർത്തി വിവർത്തനം",
      listeningStatus: "ശ്രദ്ധിക്കുന്നു — നിങ്ങളുടെ കൃഷി നിർദ്ദേശം വ്യക്തമായി സംസാരിക്കുക...",
      processingVoice: "ശബ്ദം തിരിച്ചറിഞ്ഞ് വിവർത്തനം ചെയ്യുന്നു...",
      autoListen: "സംസാരിച്ചതിന് ശേഷം തനിയെ കേൾപ്പിക്കുക",
      listenOriginal: "യഥാർത്ഥം കേൾക്കുക",
      listenTranslation: "വിവർത്തനം കേൾക്കുക",
      speedSlow: "പതുക്കെ",
      speedNormal: "സാധാരണം",
      recentHistory: "സമീപകാല വിവർത്തനങ്ങൾ",
      voicePromptHint: "മൈക്ക് ബട്ടൺ അമർത്തി സംസാരിക്കുക, വിവർത്തനം ചെയ്ത നിർദ്ദേശം ഉടൻ കേൾക്കുക.",
    },
    records: {
      heading: "കൃഷി രേഖകളും കർഷക പ്രൊഫൈലും",
      subheading: "നിങ്ങളുടെ പ്രൊഫൈലും സൂക്ഷിച്ച രോഗ, കീട, വിള, പദ്ധതി റിപ്പോർട്ടുകളും.",
      profileTitle: "കർഷക പ്രൊഫൈൽ ക്രമീകരണങ്ങൾ",
      farmerName: "കർഷകന്റെ / വിദ്യാർത്ഥിയുടെ പേര്",
      primaryCrop: "പ്രധാന വിള",
      saveProfile: "പ്രൊഫൈൽ സൂക്ഷിക്കുക",
      historyTitle: "സൂക്ഷിച്ച പരിശോധനാ രേഖകൾ",
      emptyHistory: "രേഖകളൊന്നും സൂക്ഷിച്ചിട്ടില്ല. ഏതെങ്കിലും വിഭാഗത്തിൽ നിന്ന് ഫലങ്ങൾ സൂക്ഷിക്കുക.",
    },
    auth: {
      signInTitle: "അഗ്രോവിഷനിലേക്ക് സൈൻ ഇൻ ചെയ്യുക",
      signInSubtitle: "നിങ്ങളുടെ വിള രോഗ നിർണയം, വളപ്രയോഗം, സർക്കാർ പദ്ധതികൾ, രേഖകൾ എന്നിവ കാണുക.",
      registerTitle: "പുതിയ കർഷക പ്രൊഫൈൽ",
      registerSubtitle: "നിങ്ങളുടെ സംസ്ഥാനം, ജില്ല, പ്രധാന വിള എന്നിവ ചേർക്കുക.",
      signInTab: "സൈൻ ഇൻ",
      registerTab: "പുതിയ കർഷകൻ",
      phoneOrId: "മൊബൈൽ നമ്പർ അല്ലെങ്കിൽ ഇമെയിൽ",
      pinLabel: "പാസ്‌വേഡ് / പിൻ",
      fullName: "മുഴുവൻ പേര്",
      signInButton: "സൈൻ ഇൻ",
      createAccountButton: "പ്രൊഫൈൽ തുടങ്ങുക",
      demoButton: "ഡെമോ കർഷകനായി തുടരുക",
      signOut: "സൈൻ ഔട്ട്",
      invalidError: "ശരിയായ ഇമെയിൽ അല്ലെങ്കിൽ 10-അക്ക മൊബൈൽ നമ്പറും 4+ അക്ഷരങ്ങളുള്ള പാസ്‌വേഡും നൽകുക.",
      localNotice: "ലോക്കലായി പ്രവർത്തിക്കുന്നു — ഇമെയിൽ അല്ലെങ്കിൽ ഫോൺ OTP വഴി പാസ്‌വേഡ് മാറ്റാം.",
      forgotPassword: "പാസ്‌വേഡ് മറന്നോ?",
      forgotTitle: "OTP വഴി പാസ്‌വേഡ് മാറ്റുക",
      forgotSubtitle: "6-അക്ക OTP ലഭിക്കാൻ നിങ്ങളുടെ ഇമെയിൽ അല്ലെങ്കിൽ 10-അക്ക മൊബൈൽ നമ്പർ നൽകുക.",
      sendOtpButton: "OTP അയയ്ക്കുക",
      resendOtpButton: "വീണ്ടും OTP അയയ്ക്കുക",
      otpLabel: "6-അക്ക OTP",
      newPinLabel: "പുതിയ പാസ്‌വേഡ് / പിൻ",
      confirmPinLabel: "പുതിയ പാസ്‌വേഡ് സ്ഥിരീകരിക്കുക",
      resetPasswordButton: "OTP പരിശോധിച്ച് പാസ്‌വേഡ് മാറ്റുക",
      backToSignIn: "സൈൻ ഇന്നിലേക്ക് മടങ്ങുക",
      resetSuccess: "പാസ്‌വേഡ് വിജയകരമായി മാറ്റി. പുതിയ പാസ്‌വേഡ് ഉപയോഗിച്ച് സൈൻ ഇൻ ചെയ്യുക.",
      passwordMismatch: "പുതിയ പാസ്‌വേഡും സ്ഥിരീകരണവും തമ്മിൽ പൊരുത്തപ്പെടുന്നില്ല.",
      verifyOtpButton: "OTP പരിശോധിക്കുക",
      signInWithOtp: "മൊബൈൽ OTP വഴി സൈൻ ഇൻ ചെയ്യുക",
      signInWithPin: "പാസ്‌വേഡ് / പിൻ ഉപയോഗിക്കുക",
      verifyAndSignIn: "നമ്പർ സ്ഥിരീകരിച്ച് സൈൻ ഇൻ ചെയ്യുക",
      numberVerified: "സ്ഥിരീകരിച്ചു",
      mobileNumberOnly: "10-അക്ക മൊബൈൽ നമ്പർ",
    },
  },
  ta: {
    brandName: "அக்ரோவிஷன்",
    brandSubtitle: "ஸ்மார்ட் விவசாய தளம்",
    voiceAssistant: "குரல் உதவியாளர்",
    nav: {
      dashboard: "வயல் கண்ணோட்டம்",
      disease: "பயிர் நோய் ஆய்வு",
      pest: "பூச்சி & 4-நிலை IPM",
      crops: "பயிர் & மண் ஆலோசனை",
      schemes: "அரசு திட்டங்கள்",
      weather: "வானிலை & நோய் ரேடார்",
      translator: "6-மொழி மொழிபெயர்ப்பி",
      records: "பண்ணை பதிவுகள்",
    },
    common: {
      analyze: "ஆய்வு செய்க",
      loading: "ஆய்வு செய்கிறது...",
      saveRecord: "பதிவில் சேமி",
      savedToast: "பண்ணை பதிவில் சேமிக்கப்பட்டது",
      translate: "மொழிபெயர்",
      translating: "மொழிபெயர்க்கிறது...",
      listen: "கேளுங்கள்",
      stopAudio: "நிறுத்து",
      state: "மாநிலம்",
      district: "மாவட்டம்",
      crop: "பயிர்",
      season: "பருவம்",
      soilType: "மண் வகை",
      refresh: "புதுப்பி",
      exportCsv: "CSV பதிவிறக்கம்",
      clearAll: "அனைத்தையும் அழி",
      openPortal: "அதிகாரப்பூர்வ தளம்",
      close: "மூடு",
    },
    dashboard: {
      heading: "இந்திய விவசாயிகளுக்கான ஸ்மார்ட் விவசாய தளம்",
      subheading: "பயிர் நோய் கண்டறிதல், 4-நிலை பூச்சி மேலாண்மை, மண் வள அட்டை உர அளவு, அரசு திட்டங்கள் மற்றும் நேரலை வானிலை.",
      quickTools: "முக்கிய விவசாய சேவைகள்",
      fieldWeather: "உள்ளூர் தெளிப்பு & நோய் ரேடார்",
      recentLogs: "சமீபத்திய வயல் ஆய்வு பதிவுகள்",
      noLogs: "இதுவரை பதிவுகள் எதுவும் இல்லை. ஏதேனும் ஆய்வுக்குப் பிறகு சேமிக்கவும்.",
      voiceHint: "குரல் கட்டளைகள்: 'நெல் குலைநோய் காட்டு', 'காரீப் பயிர் ஆலோசனை', 'பி.எம்-கிசான் திட்டம்'.",
    },
    disease: {
      heading: "பயிர் நோய் கண்டறிதல் & CIBRC ஆலோசனை",
      subheading: "இலைப் படத்தை பதிவேற்றவும் அல்லது PlantVillage மாதிரியைத் தேர்ந்தெடுத்து அறிகுறிகள் மற்றும் மருந்து அளவைப் பெறவும்.",
      uploadTitle: "இலைப் படத்தை பதிவேற்றவும்",
      uploadHint: "மொபைல் கேமரா அல்லது கேலரியில் இருந்து JPG, PNG படங்கள்",
      cropHintLabel: "பயிர் பெயர் (விருப்பம்)",
      samplesTitle: "PlantVillage மாதிரி இலைகள்",
      symptoms: "நோய் அறிகுறிகள்",
      causes: "காரணங்கள் & வானிலை",
      organic: "இயற்கை மேலாண்மை",
      chemical: "CIBRC ரசாயன சிகிச்சை",
      safety: "பாதுகாப்பு முன்னெச்சரிக்கைகள்",
      prevention: "தடுப்பு சரிபார்ப்பு பட்டியல்",
      openCamera: "கேமராவில் படம் எடு",
      capturePhoto: "படம் எடுத்து ஆய்வு செய்",
      cancelCamera: "கேமராவை மூடு",
      incorrectImageTitle: "தவறான படம் (Incorrect Image)",
      incorrectImageHint: "தாவரம் அல்லது பயிர் இலை கண்டறியப்படவில்லை. தயவுசெய்து பயிர் இலையின் தெளிவான படத்தை பதிவேற்றவும்.",
    },
    pest: {
      heading: "பூச்சி கண்டறிதல் & 4-நிலை IPM",
      subheading: "முக்கிய இந்திய பயிர் பூச்சிகளுக்கு பொருளாதார சேத நிலை (ETL) மற்றும் ஒருங்கிணைந்த பூச்சி மேலாண்மை.",
      selectPest: "முக்கிய பயிர் பூச்சிகள்",
      symptomInput: "பயிர் அல்லது சேத விவரத்தை உள்ளிடவும்",
      etlLabel: "பொருளாதார சேத நிலை (ETL)",
      tierCultural: "நிலை 1 · சாகுபடி முறைகள்",
      tierBiological: "நிலை 2 · உயிரியல் கட்டுப்பாடு",
      tierChemical: "நிலை 3 · ரசாயன மருந்து (CIBRC)",
      tierPpe: "நிலை 4 · பாதுகாப்பு உடை & கவனம்",
    },
    crops: {
      heading: "பருவம் & மண் வள அட்டை பயிர் ஆலோசகர்",
      subheading: "காரீப், ரபி, கோடை பருவங்கள் மற்றும் 6 இந்திய மண் வகைகளுக்கு pH மற்றும் NPK உரப் பரிந்துரை.",
      irrigation: "நீர்ப்பாசன முறை",
      phLabel: "மண் pH (4.5 - 9.0)",
      nLabel: "தழைச்சத்து N (கி.கி/ஹெக்டேர்)",
      pLabel: "மணிச்சத்து P (கி.கி/ஹெக்டேர்)",
      kLabel: "சாம்பல்சத்து K (கி.கி/ஹெக்டேர்)",
      getRecommendations: "பயிர் & உரத் திட்டம் பெறுக",
      soilSummary: "மண் வள அட்டை மதிப்பீடு",
      fertilizerPlan: "ஏக்கருக்கான உர அட்டவணை",
    },
    schemes: {
      heading: "அரசு திட்டங்கள் தகுதி கணிப்பான்",
      subheading: "உங்கள் நில அளவு, மாநிலம் மற்றும் பயிர் அடிப்படையில் மத்திய மற்றும் மாநில விவசாய திட்டங்களை சரிபார்க்கவும்.",
      landAcres: "சாகுபடி நிலம் (ஏக்கர்)",
      farmerCategory: "விவசாயி பிரிவு",
      cropCategory: "பயிர் வகை",
      hasKcc: "கிசான் கடன் அட்டை (KCC) உள்ளது",
      hasSoilCard: "மண் வள அட்டை உள்ளது",
      dripInterest: "சொட்டு நீர் பாசன மானியத்தில் ஆர்வம்",
      checkEligibility: "தகுதியான திட்டங்களைக் காண்க",
      documentsRequired: "தேவையான ஆவணங்கள்",
    },
    weather: {
      heading: "நேரலை வானிலை & நோய் அபாய ரேடார்",
      subheading: "பூஞ்சை, பாக்டீரியா மற்றும் பூச்சி அபாய அளவுகளுடன் பாதுகாப்பான தெளிப்பு நேரங்கள்.",
      fungalRisk: "பூஞ்சை நோய் அபாயம்",
      bacterialRisk: "பாக்டீரியா பரவல் அபாயம்",
      pestRisk: "பூச்சித் தாக்குதல் அபாயம்",
      sprayWindows: "இன்றைய பாதுகாப்பான தெளிப்பு நேரங்கள்",
      forecastTitle: "5-நாள் வேளாண் வானிலை முன்னறிவிப்பு",
    },
    translator: {
      heading: "பேசி மொழிபெயர் & கேளுங்கள் (6 மொழிகள்)",
      subheading: "உங்கள் மொழியில் பேசுங்கள் அல்லது தட்டச்சு செய்யுங்கள் — 6 இந்திய மொழிகளில் மொழிபெயர்த்து ஒலியாகக் கேளுங்கள்.",
      sourceLang: "பேசும் / மூல மொழி",
      targetLang: "மொழிபெயர்த்து கேட்கும் மொழி",
      inputPlaceholder: "மேலே உள்ள 'பேசி மொழிபெயர்' பொத்தானை அழுத்தவும் அல்லது தட்டச்சு செய்யவும்...",
      translateAction: "மொழிபெயர்",
      swapAction: "மாற்றுக",
      quickPhrases: "பொதுவான வேளாண் வாக்கியங்கள்",
      resultLabel: "மொழிபெயர்ப்பு",
      speakAction: "பேசி மொழிபெயர்",
      stopMicAction: "நிறுத்தி மொழிபெயர்",
      listeningStatus: "கேட்கிறது — உங்கள் வேளாண் செய்தியைத் தெளிவாகப் பேசுங்கள்...",
      processingVoice: "குரலை அறிந்து மொழிபெயர்க்கிறது...",
      autoListen: "பேசிய பிறகு தானாகவே ஒலிக்கச் செய்",
      listenOriginal: "மூலத்தைக் கேளுங்கள்",
      listenTranslation: "மொழிபெயர்ப்பைக் கேளுங்கள்",
      speedSlow: "மெதுவாக",
      speedNormal: "சாதாரணம்",
      recentHistory: "சமீபத்திய மொழிபெயர்ப்புகள்",
      voicePromptHint: "மைக் பொத்தானை அழுத்தி உங்கள் மொழியில் பேசுங்கள், மொழிபெயர்த்த ஆலோசனையை உடனே கேளுங்கள்.",
    },
    records: {
      heading: "பண்ணை பதிவுகள் & விவசாயி சுயவிவரம்",
      subheading: "உங்கள் பண்ணை விவரம் மற்றும் சேமிக்கப்பட்ட நோய், பூச்சி, பயிர், திட்ட அறிக்கைகள்.",
      profileTitle: "விவசாயி சுயவிவர அமைப்புகள்",
      farmerName: "விவசாயி / மாணவர் பெயர்",
      primaryCrop: "முதன்மை பயிர்",
      saveProfile: "சுயவிவரத்தை சேமி",
      historyTitle: "சேமிக்கப்பட்ட ஆய்வு பதிவுகள்",
      emptyHistory: "இதுவரை பதிவுகள் இல்லை. எந்தப் பிரிவிலிருந்தும் முடிவுகளை சேமிக்கவும்.",
    },
    auth: {
      signInTitle: "அக்ரோவிஷனில் உள்நுழையவும்",
      signInSubtitle: "பயிர் நோய் ஆய்வு, மண் வள அட்டை ஆலோசனை, அரசு திட்டங்கள் மற்றும் பதிவுகளை அணுகவும்.",
      registerTitle: "புதிய விவசாயி சுயவிவரம்",
      registerSubtitle: "உங்கள் மாநிலம், மாவட்டம் மற்றும் முதன்மை பயிர் விவரங்களை உள்ளிடவும்.",
      signInTab: "உள்நுழைக",
      registerTab: "புதிய விவசாயி",
      phoneOrId: "கைபேசி எண் அல்லது மின்னஞ்சல்",
      pinLabel: "கடவுச்சொல் / பின்",
      fullName: "முழுப் பெயர்",
      signInButton: "உள்நுழைக",
      createAccountButton: "சுயவிவரத்தை உருவாக்கு",
      demoButton: "டெமோ விவசாயியாகத் தொடரவும்",
      signOut: "வெளியேறு",
      invalidError: "சரியான மின்னஞ்சல் அல்லது 10-இலக்க கைபேசி எண் மற்றும் 4+ எழுத்து கடவுச்சொல் உள்ளிடவும்.",
      localNotice: "உள்ளூரில் இயங்குகிறது — மின்னஞ்சல் அல்லது கைபேசி OTP மூலம் கடவுச்சொல்லை மாற்றலாம்.",
      forgotPassword: "கடவுச்சொல் மறந்துவிட்டதா?",
      forgotTitle: "OTP மூலம் கடவுச்சொல்லை மீட்டமைக்கவும்",
      forgotSubtitle: "6-இலக்க OTP பெற உங்கள் மின்னஞ்சல் அல்லது 10-இலக்க கைபேசி எண்ணை உள்ளிடவும்.",
      sendOtpButton: "OTP அனுப்புக",
      resendOtpButton: "மீண்டும் OTP அனுப்புக",
      otpLabel: "6-இலக்க OTP குறியீடு",
      newPinLabel: "புதிய கடவுச்சொல் / பின்",
      confirmPinLabel: "புதிய கடவுச்சொல்லை உறுதி செய்க",
      resetPasswordButton: "OTP சரிபார்த்து கடவுச்சொல்லை மாற்றுக",
      backToSignIn: "உள்நுழைவுக்குத் திரும்புக",
      resetSuccess: "கடவுச்சொல் வெற்றிகரமாக மாற்றப்பட்டது. புதிய கடவுச்சொல்லுடன் உள்நுழையவும்.",
      passwordMismatch: "புதிய கடவுச்சொல்லும் உறுதிப்படுத்தலும் பொருந்தவில்லை.",
      verifyOtpButton: "OTP சரிபார்க்கவும்",
      signInWithOtp: "கைபேசி OTP மூலம் உள்நுழைக",
      signInWithPin: "கடவுச்சொல் / பின் பயன்படுத்தவும்",
      verifyAndSignIn: "எண்ணை சரிபார்த்து உள்நுழையவும்",
      numberVerified: "சரிபார்க்கப்பட்டது",
      mobileNumberOnly: "10-இலக்க கைபேசி எண்",
    },
  },
};
