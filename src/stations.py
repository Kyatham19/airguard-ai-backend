"""
Hyderabad CAAQMS Monitoring Stations & Geographic Spatial Intelligence.
Contains verified geographical coordinates, environmental zoning metadata,
and nearest-station spatial search for Hyderabad air quality monitoring.
"""

from typing import Dict, List, Optional, Tuple
import math
import pandas as pd


# 14 Verified CPCB / TSPCB Continuous Ambient Air Quality Monitoring Stations in Hyderabad
STATIONS_CATALOG = {
    "Sanathnagar": {
        "station_name": "Sanathnagar",
        "display_name": "Sanathnagar (Central / Commercial & Industrial)",
        "latitude": 17.4559,
        "longitude": 78.4443,
        "zone": "Central Hyderabad",
        "area_type": "Mixed Commercial & Light Industrial",
        "operating_agency": "TSPCB / CPCB",
        "environment_context": "Dense urban commercial corridor with industrial proximity; heavy vehicular traffic and commercial activities.",
        "key_concerns": ["Vehicular NO2/CO emissions", "Commercial & road dust", "Local industrial stack emissions"]
    },
    "Zoo Park": {
        "station_name": "Zoo Park",
        "display_name": "Zoo Park, Bahadurpura (South / Old City Basin)",
        "latitude": 17.3496,
        "longitude": 78.4514,
        "zone": "South Hyderabad (Old City)",
        "area_type": "Urban Park / High-Density Basin",
        "operating_agency": "TSPCB / CPCB",
        "environment_context": "Situated in Nehru Zoological Park surrounded by high-density residential and heavy arterial traffic in Bahadurpura; prone to thermal inversion trapping.",
        "key_concerns": ["Particulate accumulation (PM2.5/PM10)", "Congested traffic emissions", "Nocturnal boundary layer trapping"]
    },
    "Somajiguda": {
        "station_name": "Somajiguda",
        "display_name": "Somajiguda, Raj Bhavan Rd (Central Traffic Corridor)",
        "latitude": 17.4171,
        "longitude": 78.4574,
        "zone": "Central Hyderabad",
        "area_type": "High-Density Commercial & Arterial Traffic",
        "operating_agency": "TSPCB / CPCB",
        "environment_context": "Prime central business and hospital corridor on Raj Bhavan Road; high daily vehicular movement (cars, buses, two-wheelers).",
        "key_concerns": ["Traffic exhaust (NO2, CO)", "Fine particulate matter (PM2.5)", "Stop-and-go congestion peaks"]
    },
    "Central University": {
        "station_name": "Central University",
        "display_name": "University of Hyderabad, Gachibowli (West / Institutional Green)",
        "latitude": 17.4568,
        "longitude": 78.3364,
        "zone": "West Hyderabad (IT Corridor)",
        "area_type": "Institutional / Semi-Natural Green Campus",
        "operating_agency": "TSPCB / CPCB",
        "environment_context": "Lush 2300-acre University of Hyderabad campus serving as regional background air quality benchmark with high tree canopy.",
        "key_concerns": ["Regional background air baseline", "Ozone (O3) photochemical formation", "Dust transport from surrounding IT construction"]
    },
    "Kokapet": {
        "station_name": "Kokapet",
        "display_name": "Kokapet, Neopolis (West / High-Growth IT & Construction)",
        "latitude": 17.3912,
        "longitude": 78.3284,
        "zone": "West Hyderabad",
        "area_type": "High-Rise Commercial, IT Hub & Construction",
        "operating_agency": "TSPCB / CPCB",
        "environment_context": "Rapidly developing Golden Mile / Neopolis financial district with intensive ongoing high-rise construction, earthmoving, and Outer Ring Road traffic.",
        "key_concerns": ["Construction and fugitive earth dust (PM10)", "Heavy transport vehicles", "ORR highway emissions"]
    },
    "Bollaram Industrial Area": {
        "station_name": "Bollaram Industrial Area",
        "display_name": "Bollaram Industrial Area (Northwest Industrial Zone)",
        "latitude": 17.5445,
        "longitude": 78.3411,
        "zone": "Northwest Industrial Corridor",
        "area_type": "Heavy Industrial (Chemicals, Pharma, Metal Fabrication)",
        "operating_agency": "TSPCB / CPCB",
        "environment_context": "Major industrial development park with dense pharmaceutical, bulk drug, and manufacturing plants; heavy diesel vehicle movement.",
        "key_concerns": ["Industrial SO2 and chemical emissions", "High particulate matter", "Boiler and generator exhaust"]
    },
    "IDA Pashamylaram": {
        "station_name": "IDA Pashamylaram",
        "display_name": "IDA Pashamylaram (Outer West / Industrial Corridor)",
        "latitude": 17.5330,
        "longitude": 78.1884,
        "zone": "Outer West (Sangareddy Border)",
        "area_type": "Industrial Development Area",
        "operating_agency": "TSPCB / CPCB",
        "environment_context": "Established industrial area hosting chemical, polymer, and heavy fabrication manufacturing units along the NH65 / ORR belt.",
        "key_concerns": ["Industrial gaseous emissions (SO2, VOCs)", "Diesel truck freight movement", "Fugitive industrial dust"]
    },
    "ICRISAT Patancheru": {
        "station_name": "ICRISAT Patancheru",
        "display_name": "ICRISAT, Patancheru (Northwest / Agricultural-Industrial Interface)",
        "latitude": 17.5111,
        "longitude": 78.2750,
        "zone": "Northwest Outer",
        "area_type": "Agricultural Research Campus / Highway-Industrial Fringe",
        "operating_agency": "TSPCB / CPCB",
        "environment_context": "International crop research research campus adjacent to the Patancheru industrial belt and NH-65 highway.",
        "key_concerns": ["Transport of Patancheru industrial plumes", "Highway diesel emissions", "Seasonal crop-residue / biomass burning"]
    },
    "Ramachandrapuram": {
        "station_name": "Ramachandrapuram",
        "display_name": "Ramachandrapuram, BHEL (Northwest / Township & Engineering)",
        "latitude": 17.5285,
        "longitude": 78.2862,
        "zone": "Northwest Hyderabad",
        "area_type": "Industrial Township & Public Sector Engineering",
        "operating_agency": "TSPCB / CPCB",
        "environment_context": "BHEL heavy engineering manufacturing complex and township with balanced residential greenery alongside industrial workshops.",
        "key_concerns": ["Engineering workshop and welding emissions", "Stationary combustion sources", "Highway corridor transport"]
    },
    "Kompally Municipal Office": {
        "station_name": "Kompally Municipal Office",
        "display_name": "Kompally Municipal Office (North / Highway Corridor)",
        "latitude": 17.5449,
        "longitude": 78.4869,
        "zone": "North Hyderabad",
        "area_type": "Residential, Commercial & National Highway Corridor",
        "operating_agency": "TSPCB / CPCB",
        "environment_context": "Fast-growing northern gateway on NH-44 (Nagpur Highway); heavy interstate commercial and truck traffic passing through suburban residential areas.",
        "key_concerns": ["Long-distance diesel truck emissions", "Road dust re-suspension", "Suburban biomass/waste burning"]
    },
    "Nacharam_TSIIC IALA": {
        "station_name": "Nacharam_TSIIC IALA",
        "display_name": "Nacharam, TSIIC IALA (East / Industrial Area)",
        "latitude": 17.4294,
        "longitude": 78.5694,
        "zone": "East Hyderabad",
        "area_type": "Industrial Area (Rubber, Footwear, Packaging, Engineering)",
        "operating_agency": "TSPCB / CPCB",
        "environment_context": "Longstanding eastern industrial estate surrounded by Uppal, Habsiguda, and Mallapur residential pockets.",
        "key_concerns": ["Process heating and boiler emissions", "Heavy freight traffic", "Industrial particulates and SO2"]
    },
    "ECIL Kapra": {
        "station_name": "ECIL Kapra",
        "display_name": "ECIL Kapra (Northeast / Electronics & Residential)",
        "latitude": 17.4704,
        "longitude": 78.5670,
        "zone": "Northeast Hyderabad",
        "area_type": "Electronics Hub & Dense Residential Suburb",
        "operating_agency": "TSPCB / CPCB",
        "environment_context": "Established hub around Electronics Corporation of India Limited, defense laboratories, and mature residential colonies.",
        "key_concerns": ["Urban road traffic", "Local commercial emissions", "Suburban domestic combustion"]
    },
    "New Malakpet": {
        "station_name": "New Malakpet",
        "display_name": "New Malakpet (Southeast / High-Density Urban & Traffic)",
        "latitude": 17.3721,
        "longitude": 78.5086,
        "zone": "Southeast Hyderabad",
        "area_type": "High-Density Residential & Major Traffic Junction",
        "operating_agency": "TSPCB / CPCB",
        "environment_context": "Densely populated southeast commercial market and transit hub near Chaderghat and Dilsukhnagar with constant vehicular flow.",
        "key_concerns": ["High traffic density (NO2, CO)", "Market and street activities", "Resuspended particulate dust"]
    },
    "IITH Kandi": {
        "station_name": "IITH Kandi",
        "display_name": "IIT Hyderabad, Kandi (Sangareddy / Rural-Institutional Fringe)",
        "latitude": 17.5857,
        "longitude": 78.1262,
        "zone": "Northwest Perimeter (Sangareddy)",
        "area_type": "Institutional University & Rural-Highway Interface",
        "operating_agency": "TSPCB / CPCB",
        "environment_context": "Situated on the modern IIT Hyderabad campus along NH-65 in Kandi; measures upwind regional background air and highway plume.",
        "key_concerns": ["NH-65 highway diesel exhaust", "Regional agricultural background", "Fugitive road dust"]
    }
}


# Pre-populated Hyderabad Popular Localities for Proximity Lookups
POPULAR_LOCALITIES = [
    {"name": "Hitec City / Madhapur (Cyber Towers)", "latitude": 17.4483, "longitude": 78.3741},
    {"name": "Gachibowli Financial District", "latitude": 17.4401, "longitude": 78.3489},
    {"name": "Banjara Hills (Road No. 1 / 12)", "latitude": 17.4156, "longitude": 78.4350},
    {"name": "Jubilee Hills (Checkpost)", "latitude": 17.4319, "longitude": 78.4073},
    {"name": "Secunderabad (Clock Tower / Station)", "latitude": 17.4399, "longitude": 78.4983},
    {"name": "Begumpet (Airport Road)", "latitude": 17.4435, "longitude": 78.4682},
    {"name": "Charminar / Laad Bazaar (Old City)", "latitude": 17.3616, "longitude": 78.4747},
    {"name": "Kukatpally / KPHB Colony", "latitude": 17.4938, "longitude": 78.3995},
    {"name": "Miyapur Metro Station", "latitude": 17.4968, "longitude": 78.3614},
    {"name": "Dilsukhnagar / LB Nagar", "latitude": 17.3688, "longitude": 78.5247},
    {"name": "Uppal Ring Road Junction", "latitude": 17.3984, "longitude": 78.5583},
    {"name": "Ameerpet Metro Junction", "latitude": 17.4375, "longitude": 78.4483},
    {"name": "Mehdipatnam (Rythu Bazaar)", "latitude": 17.3916, "longitude": 78.4411},
    {"name": "Chandanagar / Lingampally", "latitude": 17.4912, "longitude": 78.3245},
    {"name": "Patancheru Industrial Area", "latitude": 17.5280, "longitude": 78.2610},
    {"name": "Medchal Highway Junction", "latitude": 17.6297, "longitude": 78.4814},
    {"name": "Shamshabad (RGIA Airport Belt)", "latitude": 17.2403, "longitude": 78.4294}
]


def haversine_distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates spherical distance in kilometers between two lat/lon coordinates."""
    r = 6371.0  # Earth's mean radius in km
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = math.sin(delta_phi / 2.0)**2 + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0)**2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return r * c


def find_nearest_stations(lat: float, lon: float, top_k: int = 3) -> List[Dict]:
    """Finds the top_k nearest CAAQMS monitoring stations to a given geographic coordinate."""
    ranked = []
    for station_id, meta in STATIONS_CATALOG.items():
        dist = haversine_distance_km(lat, lon, meta["latitude"], meta["longitude"])
        item = meta.copy()
        item["distance_km"] = round(dist, 2)
        ranked.append(item)

    ranked.sort(key=lambda x: x["distance_km"])
    return ranked[:top_k]


def get_stations_dataframe() -> pd.DataFrame:
    """Returns a pandas DataFrame of all 14 stations for mapping and tabular displays."""
    records = []
    for s_id, s_meta in STATIONS_CATALOG.items():
        records.append({
            "station_id": s_id,
            "station_name": s_meta["station_name"],
            "display_name": s_meta["display_name"],
            "latitude": s_meta["latitude"],
            "longitude": s_meta["longitude"],
            "zone": s_meta["zone"],
            "area_type": s_meta["area_type"],
            "operating_agency": s_meta["operating_agency"]
        })
    return pd.DataFrame(records)
