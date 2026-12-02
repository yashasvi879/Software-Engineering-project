# Agrovision — Smart Farming Workbench for Indian Farmers

Agrovision is a self-contained **Python 3.11 + React + TypeScript + Vite** smart farming workbench designed for Indian farmers and agricultural students. It runs locally in **VS Code** (Windows, macOS, and Linux) with **zero external API keys** and **zero external pip dependencies**.

## Features

1. **Farmer Sign-In & Local Profile (`LoginPage.tsx`)**:
   - Mobile 10-digit sign-in / registration or 1-click Demo Farmer entry stored locally in `localStorage`.
2. **6-Language UI, Text Translator & Voice Assistant (`en`, `te`, `kn`, `hi`, `ml`, `ta`)**:
   - Complete UI localization across English, Telugu, Kannada, Hindi, Malayalam, and Tamil.
   - Dedicated Agricultural Text Translator and inline **Translate & Listen** bars (`TranslateAndSpeakBar`) powered by `/api/translate` (6-language phrase bank, keyless public translation fallback, and bidirectional offline glossary).
   - Browser Web Speech API Voice Assistant (Speech-to-Text + Text-to-Speech) routed via `/api/voice-assistant`.
3. **Crop Disease Detection & Live Camera Scanner (`/api/disease-detect`)**:
   - Live device camera capture + image upload + calibrated PlantVillage leaf specimens.
   - Botanical HSV foliage segmentation detects Healthy Foliage, Early Blight, Rice Blast, Late Blight, Powdery Mildew, Bacterial Leaf Spot, and Nutrient Chlorosis, while rejecting non-plant uploads as **Incorrect Image**.
   - Provides symptoms, causes, organic management, CIBRC-registered chemical dosages, safety precautions, and localized summaries.
4. **Pest Identification & 4-Tier IPM (`/api/pest-detect`)**:
   - Identifies major Indian pests (Fall Armyworm, Pink Bollworm, Brown Planthopper, Whitefly) with Economic Threshold Levels (ETL) and 4-Tier IPM (Cultural, Biological, Chemical CIBRC, PPE & Safety).
5. **Seasonal & Soil Health Card Crop Advisor (`/api/crop-recommend`)**:
   - Matches Kharif, Rabi, and Zaid seasons across 14 Indian states/districts and 6 soil types using Soil Health Card pH and N-P-K values, including per-acre Urea/DAP/MOP calculations.
6. **Government Schemes Eligibility Calculator (`/api/scheme-advisory`)**:
   - Evaluates eligibility across PM-KISAN, PMFBY, PMKSY Drip, PM-KUSUM Solar Pump, KCC, Soil Health Card, and State Schemes with document checklists and official portals.
7. **Live Weather & Disease Risk Radar (`/api/weather`)**:
   - Uses keyless Open-Meteo forecasts (with seasonal Indian meteorological offline fallback) to score Fungal, Bacterial, and Pest risks and highlight safe spraying windows.
8. **Farm Records & Profile (`localStorage`)**:
   - Saves farmer profile, inspection snapshots, and crop/scheme advisories locally with search and CSV/JSON export.

## Running in VS Code (Windows, macOS & Linux)

### Prerequisites
- **Python 3.11+** (`python` or `python3` in PATH)
- **Node.js 18+** and **npm**
- **VS Code** (Recommended extensions in `.vscode/extensions.json`: Python, Python Debugger, ESLint, Tailwind CSS)

### Option A — 1-Click Run / Debug in VS Code (F5)
1. Open the project folder in **VS Code**.
2. Open **Run and Debug** (`Ctrl+Shift+D` / `Cmd+Shift+D`) and choose:
   - **Agrovision: Dev Server (Python + Vite)** (uses Python Debugger) or
   - **Agrovision: Dev Server via npm (Cross-Platform)** (works even without Python Debugger extension).
3. Press **F5**. Missing `node_modules` are installed automatically if needed, and VS Code opens `http://localhost:3000` in your browser once ready.

### Option B — VS Code Integrated Terminal
```bash
npm install
npm run dev
```
Or run Python directly:
```bash
# macOS / Linux
python3 server.py

# Windows
python server.py
```

### Option C — VS Code Tasks
Use **Terminal > Run Task** and choose:
- `Agrovision: Install Node Dependencies`
- `Agrovision: Run Dev Server`
- `Agrovision: Build Frontend`
- `Agrovision: Run Production Server`

### Production Build
```bash
npm run build
python3 server.py --prod   # or: python server.py --prod (Windows)
```
*(For Node-only cloud containers such as Cloud Run, `npm start` runs `node server.mjs` with full API parity.)*
