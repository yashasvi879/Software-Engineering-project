"""Indian Central & State Government Agricultural Schemes Eligibility Engine."""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from python_app.translation_engine import translate_text


def evaluate_schemes(payload: Dict[str, Any]) -> Dict[str, Any]:
    state = str(payload.get("state") or "Andhra Pradesh").strip()
    land_acres = float(payload.get("landAcres", 2.5))
    crop_category = str(payload.get("cropCategory") or "Foodgrains / Cereals").strip()
    farmer_category = str(payload.get("farmerCategory") or "Small & Marginal").strip()
    has_kcc = bool(payload.get("hasKcc", False))
    has_soil_card = bool(payload.get("hasSoilCard", True))
    irrigation_interest = bool(payload.get("irrigationInterest", True))
    lang = str(payload.get("lang") or "en").strip()

    is_landowner = farmer_category != "Tenant"
    schemes: List[Dict[str, Any]] = []

    # 1. PM-KISAN
    schemes.append(
        {
            "id": "pm_kisan",
            "name": "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
            "level": "Central Scheme",
            "eligibility": "Eligible" if is_landowner else "Ineligible (Requires Land Record)",
            "estimatedBenefit": "Rs 6,000 / year (3 installments of Rs 2,000 via DBT)",
            "documents": ["Aadhaar Card (e-KYC completed)", "Landholding RoR / Khata / Pattadar Passbook", "Bank Account seeded with Aadhaar"],
            "portal": "https://pmkisan.gov.in",
            "actionTip": "Verify e-KYC and Aadhaar-bank seeding status on the PM-KISAN farmer corner.",
        }
    )

    # 2. PMFBY
    premium_rate = "2% Kharif / 1.5% Rabi" if "Horticulture" not in crop_category else "5% Commercial/Horticulture"
    schemes.append(
        {
            "id": "pmfby",
            "name": "PMFBY (Pradhan Mantri Fasal Bima Yojana)",
            "level": "Central Scheme",
            "eligibility": "Eligible",
            "estimatedBenefit": f"Full crop loss coverage at farmer premium {premium_rate}",
            "documents": ["Aadhaar Card", "Sowing Certificate / Self-Declaration", "Land Record or Lease Agreement (for tenant farmers)", "Bank Passbook"],
            "portal": "https://pmfby.gov.in",
            "actionTip": "Enroll before state-notified Kharif (July 31) or Rabi (Dec 31) cutoff date via CSC or bank.",
        }
    )

    # 3. PMKSY Micro-Irrigation
    subsidy_pct = "55% subsidy (Small/Marginal) / 45% (Others)" if land_acres <= 5.0 else "45% subsidy (up to 5 ha cap)"
    schemes.append(
        {
            "id": "pmksy",
            "name": "PMKSY — Per Drop More Crop (Drip / Sprinkler)",
            "level": "Central + State Scheme",
            "eligibility": "Eligible" if irrigation_interest else "Optional (Recommended)",
            "estimatedBenefit": f"{subsidy_pct} on Drip & Sprinkler systems",
            "documents": ["Land Ownership Document", "Aadhaar Card", "Water Source Proof (Borewell / Canal)", "Quotation from empaneled micro-irrigation vendor"],
            "portal": "https://pmksy.gov.in",
            "actionTip": "Apply through your State Horticulture / Agriculture DBT portal before purchasing pipes.",
        }
    )

    # 4. PM-KUSUM Solar Pump
    schemes.append(
        {
            "id": "pm_kusum",
            "name": "PM-KUSUM (Solar Agricultural Water Pump)",
            "level": "Central + State Scheme",
            "eligibility": "Eligible" if land_acres >= 0.5 and is_landowner else "Check State Norms",
            "estimatedBenefit": "60% combined Central + State subsidy for 3 HP to 7.5 HP solar pump",
            "documents": ["Aadhaar Card", "Land Khasra/Khata", "Bank Account Details", "Declaration of no existing grid pump (Component B)"],
            "portal": "https://pmkusum.mnre.gov.in",
            "actionTip": "Check state nodal agency (NREDCAP / KREDL / MEDA / TANGEDCO) solar tender window.",
        }
    )

    # 5. Kisan Credit Card (KCC)
    schemes.append(
        {
            "id": "kcc",
            "name": "Kisan Credit Card (KCC) with Interest Subvention",
            "level": "Central Scheme",
            "eligibility": "Active (Renew Yearly)" if has_kcc else "Eligible — Apply Now",
            "estimatedBenefit": "Short-term crop loan up to Rs 3 Lakh at 4% effective interest (with prompt repayment)",
            "documents": ["Aadhaar + PAN", "Land Record / Tenant Certificate", "2 Passport Photos", "Crop Sowing Details"],
            "portal": "https://www.jansamarth.in",
            "actionTip": "Collateral-free KCC limit is Rs 1.60 Lakh (Rs 2 Lakh via revised RBI norms) at any public/rural bank.",
        }
    )

    # 6. Soil Health Card
    schemes.append(
        {
            "id": "shc",
            "name": "Soil Health Card (SHC) Scheme",
            "level": "Central Scheme",
            "eligibility": "Card Available (Use in Crop Advisor)" if has_soil_card else "Eligible — Free Soil Test",
            "estimatedBenefit": "Free 12-parameter soil nutrient report every 2 years (reduces excess urea cost by 10-15%)",
            "documents": ["Aadhaar Card", "Field Survey Number", "500g composite soil sample to local KVK / Rythu Kendra"],
            "portal": "https://soilhealth.dac.gov.in",
            "actionTip": "Collect sample from 15 cm V-shaped pit after harvest before applying fertilizers.",
        }
    )

    # 7. State-specific flagship scheme
    state_scheme_map = {
        "Andhra Pradesh": {
            "name": "Annadatha Sukhibhava / YSR Rythu Bharosa",
            "benefit": "State direct farmer investment support + zero-interest crop loan top-up (per state notification)",
            "portal": "https://karshak.ap.gov.in",
            "docs": ["Aadhaar & e-Crop Registration", "Webland Pattadar Passbook", "NPCI-mapped Bank Account"],
        },
        "Telangana": {
            "name": "Rythu Bharosa (Telangana Investment Support)",
            "benefit": "Seasonal per-acre investment support directly credited for Kharif & Rabi crops",
            "portal": "https://rythubandhu.telangana.gov.in",
            "docs": ["Dharani Pattadar Passbook", "Aadhaar Card", "Bank Passbook"],
        },
        "Karnataka": {
            "name": "Raitha Siri & Krishika Bandhu (Fruits Portal)",
            "benefit": "Millet cultivation incentive + state top-up micro-irrigation & farm mechanization subsidies",
            "portal": "https://fruits.karnataka.gov.in",
            "docs": ["FRUITS Farmer ID", "RTC (Pahani)", "Aadhaar Card"],
        },
        "Maharashtra": {
            "name": "Namo Shetkari Mahasanman Nidhi & MahaDBT",
            "benefit": "Rs 6,000/year state top-up over PM-KISAN + MahaDBT farm equipment subsidy",
            "portal": "https://mahadbt.maharashtra.gov.in",
            "docs": ["7/12 Extract (Satbara)", "8A Land Account", "Aadhaar & PM-KISAN Registration"],
        },
        "Tamil Nadu": {
            "name": "Uzhavan & Kalaignar All Village Integrated Agri Dev",
            "benefit": "Subsidized solar dryers, tarpaulins, bio-inputs, and free agricultural power",
            "portal": "https://www.tnagrisnet.tn.gov.in",
            "docs": ["Chitta / Adangal", "Aadhaar Card", "Uzhavan App Registration"],
        },
        "Kerala": {
            "name": "Subhiksha Keralam & Karshaka Pension / AIMS",
            "benefit": "Fallow land cultivation subsidy, paddy royalty (Rs 2,000/ha), and spice replanting support",
            "portal": "https://aims.kerala.gov.in",
            "docs": ["Krishi Bhavan Registration", "Land Tax Receipt", "Aadhaar & Bank Passbook"],
        },
        "Madhya Pradesh": {
            "name": "Mukhyamantri Kisan Kalyan Yojana",
            "benefit": "Rs 6,000/year state assistance in addition to PM-KISAN",
            "portal": "https://saara.mp.gov.in",
            "docs": ["Samagra ID", "PM-KISAN Registration", "Bhu-Adhikar Pustika"],
        },
    }

    st_info = state_scheme_map.get(
        state,
        {
            "name": f"{state} State Agriculture DBT & Farm Mechanization Portal",
            "benefit": "40-50% state subsidy on seed drills, rotavators, tarpaulins, and certified seeds",
            "portal": "https://agricoop.nic.in",
            "docs": ["State Farmer Registry ID", "Aadhaar Card", "Land Record"],
        },
    )

    schemes.append(
        {
            "id": "state_flagship",
            "name": st_info["name"],
            "level": f"{state} State Scheme",
            "eligibility": "Eligible (Verify Local Portal)" if is_landowner else "Check Tenant Clause",
            "estimatedBenefit": st_info["benefit"],
            "documents": st_info["docs"],
            "portal": st_info["portal"],
            "actionTip": "Keep e-Crop / seasonal crop booking updated at your local agriculture office.",
        }
    )

    summary_en = "Check eligibility for PM-KISAN and crop insurance under PMFBY before the season deadline."
    localized_summary = translate_text(summary_en, target_lang=lang, source_lang="en")["translatedText"]

    return {
        "state": state,
        "landAcres": land_acres,
        "farmerCategory": farmer_category,
        "cropCategory": crop_category,
        "eligibleCount": sum(1 for s in schemes if "Ineligible" not in s["eligibility"]),
        "schemes": schemes,
        "localizedSummary": localized_summary,
        "lang": lang,
    }
