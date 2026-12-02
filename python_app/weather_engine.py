"""Live Weather (Open-Meteo keyless) & Crop Disease / Spraying Risk Radar."""

from __future__ import annotations

import datetime as dt
import json
import sys
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Tuple

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from python_app.translation_engine import translate_text

DISTRICT_COORDS: Dict[str, Tuple[float, float]] = {
    "Guntur": (16.3067, 80.4365),
    "Krishna": (16.5062, 80.6480),
    "Kurnool": (15.8281, 78.0373),
    "East Godavari": (17.0005, 81.8040),
    "Anantapur": (14.6819, 77.6006),
    "Chittoor": (13.2172, 79.1003),
    "Warangal": (17.9689, 79.5941),
    "Nizamabad": (18.6725, 78.0941),
    "Karimnagar": (18.4386, 79.1288),
    "Khammam": (17.2473, 80.1514),
    "Nalgonda": (17.0575, 79.2684),
    "Medak": (18.0453, 78.2608),
    "Mandya": (12.5218, 76.8951),
    "Belagavi": (15.8497, 74.4977),
    "Raichur": (16.2076, 77.3463),
    "Mysuru": (12.2958, 76.6394),
    "Dharwad": (15.4589, 75.0078),
    "Shivamogga": (13.9299, 75.5681),
    "Thanjavur": (10.7870, 79.1378),
    "Coimbatore": (11.0168, 76.9558),
    "Madurai": (9.9252, 78.1198),
    "Salem": (11.6643, 78.1460),
    "Erode": (11.3410, 77.7172),
    "Tiruchirappalli": (10.7905, 78.7047),
    "Palakkad": (10.7867, 76.6548),
    "Thrissur": (10.5276, 76.2144),
    "Wayanad": (11.6854, 76.1320),
    "Idukki": (9.9189, 77.1025),
    "Kottayam": (9.5916, 76.5222),
    "Alappuzha": (9.4981, 76.3388),
    "Nashik": (19.9975, 73.7898),
    "Nagpur": (21.1458, 79.0882),
    "Pune": (18.5204, 73.8567),
    "Kolhapur": (16.7050, 74.2433),
    "Jalgaon": (21.0077, 75.5626),
    "Solapur": (17.6599, 75.9064),
    "Ludhiana": (30.9010, 75.8573),
    "Amritsar": (31.6340, 74.8723),
    "Patiala": (30.3398, 76.3869),
    "Bathinda": (30.2110, 74.9455),
    "Jalandhar": (31.3260, 75.5762),
    "Meerut": (28.9845, 77.7064),
    "Varanasi": (25.3176, 82.9739),
    "Lucknow": (26.8467, 80.9462),
    "Agra": (27.1767, 78.0081),
    "Kanpur": (26.4499, 80.3319),
    "Gorakhpur": (26.7606, 83.3732),
    "Indore": (22.7196, 75.8577),
    "Sehore": (23.2032, 77.0844),
    "Ujjain": (23.1765, 75.7885),
    "Jabalpur": (23.1815, 79.9864),
    "Sagar": (23.8388, 78.7378),
    "Rajkot": (22.3039, 70.8022),
    "Anand": (22.5645, 72.9289),
    "Surat": (21.1702, 72.8311),
    "Junagadh": (21.5222, 70.4579),
    "Mehsana": (23.5880, 72.3693),
    "Jaipur": (26.9124, 75.7873),
    "Kota": (25.2138, 75.8648),
    "Jodhpur": (26.2389, 73.0243),
    "Bikaner": (28.0229, 73.3119),
    "Udaipur": (24.5854, 73.7125),
    "Bardhaman": (23.2324, 87.8615),
    "Hooghly": (22.8963, 88.2461),
    "Nadia": (23.4710, 88.5565),
    "Murshidabad": (24.1759, 88.2802),
    "Bankura": (23.2313, 87.0784),
    "Patna": (25.5941, 85.1376),
    "Muzaffarpur": (26.1209, 85.3647),
    "Bhagalpur": (25.2425, 86.9842),
    "Gaya": (24.7914, 85.0002),
    "Purnia": (25.7771, 87.4753),
    "Cuttack": (20.4625, 85.8830),
    "Sambalpur": (21.4669, 83.9812),
    "Puri": (19.8135, 85.8312),
    "Bargarh": (21.3350, 83.6186),
    "Koraput": (18.8135, 82.7123),
}


def _fetch_open_meteo(lat: float, lon: float) -> Dict[str, Any] | None:
    try:
        params = urllib.parse.urlencode(
            {
                "latitude": lat,
                "longitude": lon,
                "current": "temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation",
                "daily": "temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,relative_humidity_2m_mean",
                "timezone": "Asia/Kolkata",
                "forecast_days": 5,
            }
        )
        url = f"https://api.open-meteo.com/v1/forecast?{params}"
        req = urllib.request.Request(url, headers={"User-Agent": "Agrovision/1.0"})
        with urllib.request.urlopen(req, timeout=3.0) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except Exception:
        return None


def _build_offline_forecast(lat: float) -> Dict[str, Any]:
    month = dt.date.today().month
    # Realistic seasonal baseline by latitude and Indian meteorological month
    is_south = lat < 18.0
    if month in (6, 7, 8, 9):  # Monsoon
        base_max, base_min, rh, rain_prob, wind = (31.0 if is_south else 33.5), 24.0, 82, 62, 11.5
    elif month in (10, 11, 12, 1, 2):  # Post-monsoon / Winter
        base_max, base_min, rh, rain_prob, wind = (29.5 if is_south else 23.5), (19.0 if is_south else 11.5), 68, 12, 7.8
    else:  # Summer
        base_max, base_min, rh, rain_prob, wind = (36.5 if is_south else 39.0), 25.0, 48, 8, 10.2

    today = dt.date.today()
    days = []
    tmax_list = []
    tmin_list = []
    rain_list = []
    wind_list = []
    rh_list = []
    for i in range(5):
        d = today + dt.timedelta(days=i)
        offset = (i % 3) - 1
        days.append(d.isoformat())
        tmax_list.append(round(base_max + offset * 0.8, 1))
        tmin_list.append(round(base_min + offset * 0.5, 1))
        rain_list.append(max(5, min(90, rain_prob + offset * 8)))
        wind_list.append(round(max(4.0, wind + offset * 1.4), 1))
        rh_list.append(max(35, min(92, rh + offset * 4)))

    return {
        "source": "seasonal_offline_model",
        "current": {
            "temperature_2m": tmax_list[0] - 2.0,
            "relative_humidity_2m": rh_list[0],
            "wind_speed_10m": wind_list[0],
            "precipitation": 0.0,
        },
        "daily": {
            "time": days,
            "temperature_2m_max": tmax_list,
            "temperature_2m_min": tmin_list,
            "precipitation_probability_max": rain_list,
            "wind_speed_10m_max": wind_list,
            "relative_humidity_2m_mean": rh_list,
        },
    }


def _compute_risk_radar(temp: float, rh: float, rain_prob: float, wind: float) -> Dict[str, Any]:
    # Fungal risk peaks with high humidity (>75%) + moderate temp (20-30C)
    if rh >= 78 and 18 <= temp <= 31:
        fungal_level, fungal_score = "High", 82
        fungal_note = "High humidity and warm canopy favor Early Blight, Late Blight, and Rice Blast spore germination."
    elif rh >= 65 or rain_prob >= 45:
        fungal_level, fungal_score = "Moderate", 54
        fungal_note = "Morning dew and moderate humidity warrant preventive monitoring on lower leaves."
    else:
        fungal_level, fungal_score = "Low", 24
        fungal_note = "Dry air suppresses most foliar fungal sporulation."

    # Bacterial risk peaks with warm rain splash / high temp + rain
    if rain_prob >= 55 and temp >= 25:
        bact_level, bact_score = "High", 76
        bact_note = "Rain splash and warm temperatures increase Bacterial Leaf Blight and Xanthomonas spread."
    elif rain_prob >= 30 and rh >= 70:
        bact_level, bact_score = "Moderate", 48
        bact_note = "Avoid field operations when leaves are wet to limit mechanical bacterial spread."
    else:
        bact_level, bact_score = "Low", 20
        bact_note = "Minimal rain splash risk for bacterial lesions today."

    # Sucking pest risk peaks in warm, dry/humid transition without heavy rain
    if temp >= 28 and rain_prob < 35:
        pest_level, pest_score = "High", 74
        pest_note = "Warm dry-to-humid conditions favor Whitefly, Aphids, Thrips, and Fall Armyworm egg hatch."
    elif temp >= 23:
        pest_level, pest_score = "Moderate", 49
        pest_note = "Active scouting recommended using pheromone and yellow sticky traps."
    else:
        pest_level, pest_score = "Low", 25
        pest_note = "Cooler ambient temperatures slow sucking pest multiplication."

    # Safe spraying windows
    morning_safe = wind <= 12.5 and rain_prob < 40
    evening_safe = wind <= 13.5 and rain_prob < 35 and temp < 36
    spray_windows = [
        {
            "window": "06:00 AM - 09:30 AM",
            "status": "Safe" if morning_safe else "Caution",
            "reason": "Low drift wind and high stomatal absorption." if morning_safe else "Elevated wind/rain probability; verify sky before mixing.",
        },
        {
            "window": "10:00 AM - 03:30 PM",
            "status": "Avoid",
            "reason": "High UV evaporation, rapid thermal updrafts, and active honeybee pollination hours.",
        },
        {
            "window": "04:30 PM - 06:30 PM",
            "status": "Safe" if evening_safe else "Caution",
            "reason": "Ideal for Neem oil, biologicals, and contact sprays." if evening_safe else "Check local cloud buildup before spraying.",
        },
    ]

    return {
        "fungalRisk": {"level": fungal_level, "score": fungal_score, "note": fungal_note},
        "bacterialRisk": {"level": bact_level, "score": bact_score, "note": bact_note},
        "pestRisk": {"level": pest_level, "score": pest_score, "note": pest_note},
        "sprayWindows": spray_windows,
    }


def get_weather_radar(payload: Dict[str, Any]) -> Dict[str, Any]:
    state = str(payload.get("state") or "Andhra Pradesh").strip()
    district = str(payload.get("district") or "Guntur").strip()
    lang = str(payload.get("lang") or "en").strip()

    lat, lon = DISTRICT_COORDS.get(district, (16.3067, 80.4365))
    raw = _fetch_open_meteo(lat, lon)
    if raw and "daily" in raw and "current" in raw:
        source = "open_meteo_live"
    else:
        raw = _build_offline_forecast(lat)
        source = "seasonal_offline_model"

    cur = raw["current"]
    daily = raw["daily"]
    temp = float(cur.get("temperature_2m", 29.0))
    rh = float(cur.get("relative_humidity_2m", 68.0))
    wind = float(cur.get("wind_speed_10m", 8.5))
    rain_today = float((daily.get("precipitation_probability_max") or [20])[0] or 20)

    radar = _compute_risk_radar(temp, rh, rain_today, wind)

    forecast_days = []
    times = daily.get("time", [])
    tmaxs = daily.get("temperature_2m_max", [])
    tmins = daily.get("temperature_2m_min", [])
    rains = daily.get("precipitation_probability_max", [])
    winds = daily.get("wind_speed_10m_max", [])
    rhs = daily.get("relative_humidity_2m_mean", [])
    for idx, day_str in enumerate(times):
        r_prob = int(rains[idx]) if idx < len(rains) and rains[idx] is not None else 15
        w_spd = round(float(winds[idx]), 1) if idx < len(winds) and winds[idx] is not None else 9.0
        forecast_days.append(
            {
                "date": day_str,
                "tempMax": round(float(tmaxs[idx]), 1) if idx < len(tmaxs) else temp,
                "tempMin": round(float(tmins[idx]), 1) if idx < len(tmins) else temp - 7,
                "rainProb": r_prob,
                "windMax": w_spd,
                "humidityMean": int(rhs[idx]) if idx < len(rhs) and rhs[idx] is not None else int(rh),
                "spraySafe": w_spd <= 14.0 and r_prob < 40,
            }
        )

    summary_en = (
        "Morning 6:00 to 9:30 AM is the safest window for foliar spraying today."
        if wind <= 12.5 and rain_today < 40
        else "Avoid spraying when wind speed exceeds 12 km/h or rain is expected."
    )
    localized_summary = translate_text(summary_en, target_lang=lang, source_lang="en")["translatedText"]

    return {
        "state": state,
        "district": district,
        "coordinates": {"lat": lat, "lon": lon},
        "source": source,
        "current": {
            "temperatureC": round(temp, 1),
            "humidityPct": int(rh),
            "windKmh": round(wind, 1),
            "precipitationMm": round(float(cur.get("precipitation", 0.0)), 1),
            "rainProbPct": int(rain_today),
        },
        "radar": radar,
        "forecast": forecast_days,
        "localizedSummary": localized_summary,
        "lang": lang,
    }
