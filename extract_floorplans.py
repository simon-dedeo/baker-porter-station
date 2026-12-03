#!/usr/bin/env python3
"""
Extract exact multi-floor 3D architectural geometry for Baker-Porter Hall
from CMU ESIM vector PDFs (Base, Type, Dept).

Outputs:
  sim/data/world.json — compact, clean 3D floorplans for Floors B, A, 1, 2, 3, 4
  debug verification PNGs in scratch/extracted/
"""

import json
import math
import os
import re
from collections import defaultdict, deque

import numpy as np
import pdfplumber
from PIL import Image, ImageDraw
from shapely.geometry import LineString, MultiPolygon, Point, Polygon
from shapely.ops import unary_union

_HERE = os.path.dirname(os.path.abspath(__file__))
# Directory containing the CMU ESIM floorplan PDFs (BP-<floor>-ESIM-{Base,Type,Dept}.pdf).
# The PDFs are not distributed with this repository; point BP_PDF_DIR at your copy.
BASE_DIR = os.environ.get("BP_PDF_DIR", os.path.dirname(_HERE))
OUT_DIR = os.environ.get("BP_OUT_DIR", os.path.join(_HERE, "data"))
OUT_JSON = os.path.join(OUT_DIR, "world.json")
DEBUG_DIR = os.environ.get("BP_DEBUG_DIR", os.path.join(_HERE, "build", "extracted"))
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(DEBUG_DIR, exist_ok=True)

# Horizontal architectural expansion factor (1.42x makes corridors, offices, and suites
# comfortable and natural to navigate in first-person while keeping Baker-Porter proportions!)
EXPAND_XZ = 1.42

# Official CMU ESIM Type color mapping (RGB rounded to 2 decimals)
TYPE_COLORS = [
    ((0.84, 0.84, 0.84), "corridor"),
    ((1.00, 0.50, 0.50), "office"),
    ((0.00, 0.25, 1.00), "lab"),
    ((0.50, 0.62, 1.00), "study"),        # office service / computer cluster / stairway
    ((1.00, 0.75, 0.50), "conference"),   # conference / storage
    ((0.50, 1.00, 1.00), "study"),        # study room / lounge service
    ((0.62, 1.00, 0.50), "lounge"),       # lounge / workspace
    ((0.25, 1.00, 0.00), "meeting"),      # meeting room
    ((1.00, 1.00, 0.00), "telecom"),      # telecom / computer
    ((1.00, 1.00, 0.50), "mechanical"),   # utility / mechanical
    ((1.00, 0.00, 0.00), "restroom"),     # restroom / lab service
    ((0.52, 0.52, 0.52), "utility"),      # janitor
    ((1.00, 0.00, 0.75), "lab"),          # research lab
    ((1.00, 0.50, 0.62), "classroom"),    # classroom / study service
    ((0.46, 0.46, 0.46), "utility"),
]

# Floor order & base elevations (meters)
FLOOR_DEFS = [
    {"id": "B", "name": "Basement (Level B)", "index": -2, "y": -8.8},
    {"id": "A", "name": "Level A (Adamson & Tunnels)", "index": -1, "y": -4.4},
    {"id": "1", "name": "Floor 1 (Ground Entrance)", "index": 0, "y": 0.0},
    {"id": "2", "name": "Floor 2 (219 Suite & Offices)", "index": 1, "y": 4.4},
    {"id": "3", "name": "Floor 3 (Upper Wings)", "index": 2, "y": 8.8},
    {"id": "4", "name": "Floor 4 (Observatory Attic)", "index": 3, "y": 13.2},
]


def norm_color(col):
    if col is None:
        return None
    if isinstance(col, (int, float)):
        v = round(float(col), 3)
        return (v, v, v)
    if len(col) == 1:
        v = round(float(col[0]), 3)
        return (v, v, v)
    return tuple(round(float(x), 3) for x in col[:3])


def classify_type_color(col):
    if col is None:
        return "office"
    best = "office"
    best_d = 999.0
    for ref, name in TYPE_COLORS:
        d = sum((a - b) ** 2 for a, b in zip(col, ref))
        if d < best_d:
            best_d = d
            best = name
    return best


def is_ignored_fill(col):
    if col is None:
        return True
    # Pure black, pure white, CMU crimson logo, wireframe gray
    if col in ((0.0, 0.0, 0.0), (1.0, 1.0, 1.0), (0.4, 0.4, 0.4), (0.596, 0.596, 0.596)):
        return True
    if col[0] > 0.8 and col[1] < 0.05 and 0.2 < col[2] < 0.35:
        return True
    return False


def canonicalize_dept(raw_txt):
    """Collapse spaced-out PDF letters (e.g. 'V I C E P R O V O S T') and normalize CMU dept names."""
    # Remove any parenthesized codes or stray empty parens like '( 2 4 0 8 0 0 )' or '( )'
    s = re.sub(r"\([^)]*\)", "", raw_txt)
    # Remove trailing TOTAL / GROSS table bleed
    s = re.sub(r"\bT\s*O\s*T\s*A\s*L\b.*", "", s, flags=re.I)
    s = re.sub(r"\bG\s*R\s*O\s*S\s*S\b.*", "", s, flags=re.I)
    # Collapse single-letter spacing runs into compact lookup key
    compact = re.sub(r"[^a-z0-9]", "", s.lower())

    # Match against canonical CMU Baker-Porter department names
    CANON = [
        ("viceprovostforenrollment", "Vice Provost for Enrollment Management"),
        ("enrollmentmanagement", "Vice Provost for Enrollment Management"),
        ("universityregistrar", "University Registrar's Office"),
        ("registrar", "University Registrar's Office"),
        ("officeoftheprovost", "Office of the Provost"),
        ("dietrichdean", "Dietrich College Dean's Office"),
        ("socialdecisionsciences", "Social & Decision Sciences"),
        ("sdssocial", "Social & Decision Sciences"),
        ("philosophy", "Philosophy"),
        ("statistics", "Statistics & Data Science"),
        ("history", "History"),
        ("english", "English"),
        ("cmupress", "CMU Press"),
        ("languagescultures", "Languages, Cultures & Applied Linguistics"),
        ("appliedlinguistic", "Languages, Cultures & Applied Linguistics"),
        ("modernlanguages", "Languages, Cultures & Applied Linguistics"),
        ("psychology", "Psychology"),
        ("neuroscience", "Neuroscience Institute"),
        ("civilenvironmental", "Civil & Environmental Engineering"),
        ("ceecivil", "Civil & Environmental Engineering"),
        ("electricalcomputer", "Electrical & Computer Engineering"),
        ("eceelectrical", "Electrical & Computer Engineering"),
        ("mechanicalengineering", "Mechanical Engineering"),
        ("architecture", "Architecture"),
        ("design", "School of Design"),
        ("clustersupport", "Cluster Support Services"),
        ("communicationscabling", "Communications Cabling Infrastructure"),
        ("networkoperations", "Network Operations"),
        ("telecommunications", "Telecommunications"),
        ("fmsoperationscustodial", "FMS Operations – Custodial"),
        ("fmsoperationsmaintenance", "FMS Operations – Maintenance"),
        ("independentvendors", "Independent Vendors"),
    ]
    for needle, label in CANON:
        if needle in compact:
            return label

    # Fallback: join single-letter tokens cleanly
    tokens = s.split()
    out = []
    buf = []
    for tok in tokens:
        if len(tok) == 1 and tok.isalpha():
            buf.append(tok)
        else:
            if buf:
                out.append("".join(buf))
                buf = []
            out.append(tok)
    if buf:
        out.append("".join(buf))
    clean = " ".join(out).strip(" -:,.")
    if not clean or len(clean) < 3:
        return "Baker–Porter Common"
    return clean.title()


def parse_dept_legend(page):
    """Parse right-side Department color -> canonical Department name legend from Dept.pdf."""
    words = page.extract_words(x_tolerance=4.2, y_tolerance=2.5)
    dept_header = [w for w in words if "DEPARTMENT" in w["text"].replace(" ", "").upper() and w["x0"] > 650]
    if not dept_header:
        return {}, 950.0
    leg_x = dept_header[0]["x0"] - 85.0

    swatches = []
    for c in page.curves:
        if c.get("fill") and c.get("non_stroking_color") is not None:
            if c["x0"] >= leg_x and c["top"] < 680 and 5 < c["width"] < 45 and 4 < c["height"] < 25:
                col = norm_color(c["non_stroking_color"])
                if not is_ignored_fill(col):
                    swatches.append((c["top"], c["bottom"], c["x1"], col))
    swatches.sort(key=lambda s: s[0])
    merged = []
    for s in swatches:
        if merged and abs(s[0] - merged[-1][0]) < 4.0 and s[3] == merged[-1][3]:
            continue
        merged.append(s)

    leg_words = [w for w in words if w["x0"] > leg_x + 25 and w["top"] > dept_header[0]["bottom"] and w["top"] < 670]
    color_to_dept = {}
    for i, (top, bot, x1, col) in enumerate(merged):
        y_lo = top - 5.0
        y_hi = (merged[i + 1][0] - 2.0) if i + 1 < len(merged) else bot + 18.0
        row_words = [
            w for w in leg_words
            if y_lo <= (w["top"] + w["bottom"]) / 2.0 <= y_hi
            and w["x0"] < leg_x + 205
            and not re.match(r"^[\d,]+$", w["text"])
            and w["text"].upper() not in ("AREA", "QTY", "TOTAL:", "GROSS:")
        ]
        row_words.sort(key=lambda w: (round(w["top"] / 6.0), w["x0"]))
        txt = " ".join(w["text"] for w in row_words)
        clean = canonicalize_dept(txt)
        if clean and len(clean) > 2:
            color_to_dept[col] = clean
    return color_to_dept, leg_x - 10.0


def extract_filled_polygons(pdf_path, max_x=955.0):
    """Extract (polygon, color) pairs from filled curves in Type.pdf or Dept.pdf."""
    by_color = defaultdict(list)
    with pdfplumber.open(pdf_path) as pdf:
        p = pdf.pages[0]
        # Detect legend x-cutoff if SPACE TYPE or DEPARTMENT header exists
        words = p.extract_words(x_tolerance=2, y_tolerance=2)
        for w in words:
            if w["text"] in ("DEPARTMENT", "SPACE") and w["x0"] > 600:
                max_x = min(max_x, w["x0"] - 190.0)
        # Also clip any tall legend border rectangle on the right half
        for l in p.lines:
            if l["x0"] > 680 and abs(l["x0"] - l["x1"]) < 2.0 and abs(l["bottom"] - l["top"]) > 300:
                max_x = min(max_x, l["x0"] - 6.0)
        for c in p.curves:
            if not c.get("fill") or c.get("non_stroking_color") is None:
                continue
            if c["top"] > 685 or c["x0"] > max_x or (c["x0"] < 140 and c["top"] < 210):
                continue
            col = norm_color(c["non_stroking_color"])
            if is_ignored_fill(col):
                continue
            pts = c["pts"]
            if len(pts) >= 3:
                poly = Polygon(pts)
                if not poly.is_valid:
                    poly = poly.buffer(0)
                if poly.area > 0.05:
                    by_color[col].append(poly)
    color_unions = {}
    all_polys = []
    for col, polys in by_color.items():
        u = unary_union(polys)
        color_unions[col] = u
        all_polys.append(u)
    total_union = unary_union(all_polys) if all_polys else Polygon()
    return total_union, color_unions


def extract_single_floor(fl_def):
    fl = fl_def["id"]
    base_path = os.path.join(BASE_DIR, f"BP-{fl}-ESIM-Base.pdf")
    type_path = os.path.join(BASE_DIR, f"BP-{fl}-ESIM-Type.pdf")
    dept_path = os.path.join(BASE_DIR, f"BP-{fl}-ESIM-Dept.pdf")

    print(f"\n--- Extracting Floor {fl} ---")
    with pdfplumber.open(base_path) as pdf:
        p = pdf.pages[0]
        words = p.extract_words(x_tolerance=1, y_tolerance=1)

        # 1. Extract black stroked curves (closed room outlines)
        raw_polys = []
        for c in p.curves:
            sc = norm_color(c.get("stroking_color"))
            if sc == (0.0, 0.0, 0.0) and not c.get("fill"):
                if c["top"] > 685 or (c["x0"] < 185 and c["top"] < 245):
                    continue
                if len(c["pts"]) >= 4:
                    # Only accept genuinely closed polylines (reject open chords that jump across courtyards!)
                    p_start, p_end = c["pts"][0], c["pts"][-1]
                    if math.hypot(p_start[0] - p_end[0], p_start[1] - p_end[1]) > 2.5:
                        continue
                    poly = Polygon(c["pts"])
                    if not poly.is_valid:
                        poly = poly.buffer(0)
                    if poly.area > 12.0:
                        if isinstance(poly, MultiPolygon):
                            for g in poly.geoms:
                                if g.area > 12.0:
                                    raw_polys.append(g)
                        else:
                            raw_polys.append(poly)

        # 2. Filter out outer building-shell curves that contain 2+ smaller polygons
        raw_polys.sort(key=lambda g: g.area)
        leaf_polys = []
        for i, poly in enumerate(raw_polys):
            # Count how many already-accepted smaller polys lie >75% inside poly
            contained = 0
            for small in leaf_polys:
                if poly.bounds[0] <= small.bounds[0] + 1 and poly.bounds[2] >= small.bounds[2] - 1 and \
                   poly.bounds[1] <= small.bounds[1] + 1 and poly.bounds[3] >= small.bounds[3] - 1:
                    inter = poly.intersection(small).area
                    if inter > 0.75 * small.area:
                        contained += 1
                        if contained >= 2:
                            break
            if contained >= 2:
                continue
            # Also drop near-duplicates (>90% overlap with an existing leaf)
            dup = False
            for small in leaf_polys:
                if abs(poly.area - small.area) < 0.15 * max(poly.area, small.area):
                    if poly.intersection(small).area > 0.85 * min(poly.area, small.area):
                        dup = True
                        break
            if not dup:
                leaf_polys.append(poly)

        # 3. Extract door swing arcs from Base.pdf
        door_arcs = []
        for c in p.curves:
            if not c.get("fill") and c["top"] < 685:
                w, h = c["width"], c["height"]
                if len(c["pts"]) in (2, 3, 4) and 1.8 < w < 14.0 and 1.8 < h < 14.0 and abs(w - h) < 1.5:
                    cx = (c["x0"] + c["x1"]) / 2.0
                    cy = (c["top"] + c["bottom"]) / 2.0
                    door_arcs.append((cx, cy, max(w, h)))

        # 4. Calibrate ft/pt scale from sf text labels
        words_ids = p.extract_words(x_tolerance=1.2, y_tolerance=1.2)
        sf_words = [w for w in words_ids if re.match(r"^[\d,]+sf$", w["text"]) and w["top"] < 685]
        # Require proper floor-prefixed room IDs (e.g. 100..199, 200..299, 300..399, 400..499, A.., B..)
        fl_pat = {
            "1": r"^1\d{2}[A-Z0-9]*(\.\d+)?$",
            "2": r"^2\d{2}[A-Z0-9]*(\.\d+)?$",
            "3": r"^3\d{2}[A-Z0-9]*(\.\d+)?$",
            "4": r"^4\d{2}[A-Z0-9]*(\.\d+)?$",
            "A": r"^A\d+[A-Z0-9]*$",
            "B": r"^B\d+[A-Z0-9]*$",
        }.get(fl, r"^[ABC]?\d+[A-Z0-9]*$")
        id_words = [
            w for w in words_ids
            if re.match(fl_pat, w["text"])
            and not w["text"].endswith("sf")
            and w["top"] < 685
            and not (w["x0"] < 185 and w["top"] < 245)
        ]

        ratios = []
        for poly in leaf_polys:
            in_sf = [w for w in sf_words if poly.contains(Point((w["x0"] + w["x1"]) / 2, (w["top"] + w["bottom"]) / 2))]
            if len(in_sf) == 1:
                sf = int(in_sf[0]["text"][:-2].replace(",", ""))
                if 40 <= sf <= 6000:
                    ratios.append(math.sqrt(sf / poly.area))
        ft_per_pt = float(np.median(ratios)) if ratios else 0.6667
        m_per_pt = ft_per_pt * 0.3048
        print(f"  leaf_polys={len(leaf_polys)}, door_arcs={len(door_arcs)}, ft/pt={ft_per_pt:.4f} (m/pt={m_per_pt:.4f})")

    # 5. Extract Type.pdf & Dept.pdf filled regions to:
    #    (a) recover ANY corridor/lobby/stair polygon missing from Base black curves (e.g. Floor 2 corridor 275!)
    #    (b) assign Space Type & Department to every room!
    type_union, type_by_color = extract_filled_polygons(type_path)
    with pdfplumber.open(dept_path) as dpdf:
        dept_legend, dept_max_x = parse_dept_legend(dpdf.pages[0])
    dept_union, dept_by_color = extract_filled_polygons(dept_path, max_x=dept_max_x)

    # Compute mapping from Type.pdf -> Base.pdf using union bounding boxes
    base_union = unary_union(leaf_polys) if leaf_polys else Polygon()
    bb = base_union.bounds
    tb = type_union.bounds if not type_union.is_empty else bb
    db = dept_union.bounds if not dept_union.is_empty else bb

    # Compute isotropic-ish affine mapping Type -> Base
    t_sx = (bb[2] - bb[0]) / max(1e-6, tb[2] - tb[0])
    t_sy = (bb[3] - bb[1]) / max(1e-6, tb[3] - tb[1])
    d_sx = (bb[2] - bb[0]) / max(1e-6, db[2] - db[0])
    d_sy = (bb[3] - bb[1]) / max(1e-6, db[3] - db[1])
    print(f"  Type->Base scale: ({t_sx:.3f}, {t_sy:.3f}), Dept->Base scale: ({d_sx:.3f}, {d_sy:.3f}), depts={len(dept_legend)}")

    def base_to_type_pt(x, y):
        return Point(tb[0] + (x - bb[0]) / t_sx, tb[1] + (y - bb[1]) / t_sy)

    def base_to_dept_pt(x, y):
        return Point(db[0] + (x - bb[0]) / d_sx, db[1] + (y - bb[1]) / d_sy)

    def map_type_poly_to_base(poly):
        def xform(coords):
            return [(bb[0] + (x - tb[0]) * t_sx, bb[1] + (y - tb[1]) * t_sy) for x, y in coords]
        ext = xform(poly.exterior.coords)
        holes = [xform(r.coords) for r in poly.interiors]
        p2 = Polygon(ext, holes).buffer(0)
        return p2

    # Recover missing walkable corridors/spaces from Type.pdf AND clip any bogus roof/courtyard polys!
    recovered = []
    if not type_union.is_empty:
        t_geoms = list(type_union.geoms) if isinstance(type_union, MultiPolygon) else [type_union]
        mapped_t = unary_union([map_type_poly_to_base(g) for g in t_geoms if g.area > 5])
        # Clip leaf_polys to only those with >= 45% overlap with true filled interior (drops empty roofs & courtyards!)
        mapped_t_buf = mapped_t.buffer(2.2)
        cleaned_leaves = []
        for lp in leaf_polys:
            inter_area = lp.intersection(mapped_t_buf).area
            if inter_area >= 0.45 * lp.area:
                cleaned_leaves.append(lp)
        print(f"  Filtered leaf_polys by interior footprint: {len(leaf_polys)} -> {len(cleaned_leaves)}")
        leaf_polys = cleaned_leaves
        base_union = unary_union(leaf_polys) if leaf_polys else Polygon()

        existing = base_union.buffer(0.8)
        missing = mapped_t.difference(existing)
        m_geoms = list(missing.geoms) if isinstance(missing, MultiPolygon) else ([missing] if not missing.is_empty else [])
        for g in m_geoms:
            g_clean = g.buffer(-0.6).buffer(0.6)
            sub_g = list(g_clean.geoms) if isinstance(g_clean, MultiPolygon) else ([g_clean] if not g_clean.is_empty else [])
            for sg in sub_g:
                if sg.area > 35.0:
                    recovered.append(sg)
        print(f"  Recovered {len(recovered)} corridor/missing spaces from Type.pdf (areas: {[round(g.area,1) for g in sorted(recovered, key=lambda x:-x.area)[:6]]})")

    all_room_polys = leaf_polys + recovered

    # 6. Build room records with labels, types, departments
    rooms = []
    used_ids = set()
    for idx, poly in enumerate(all_room_polys):
        # Simplify gently in PDF pts (~0.35 pt ≈ 7cm)
        poly = poly.simplify(0.35, preserve_topology=True)
        if isinstance(poly, MultiPolygon):
            poly = max(poly.geoms, key=lambda g: g.area)
        if poly.area < 18.0:
            continue

        rp = poly.representative_point()
        # Room ID: prefer word strictly inside poly
        in_ids = [w for w in id_words if poly.contains(Point((w["x0"] + w["x1"]) / 2, (w["top"] + w["bottom"]) / 2))]
        room_id = None
        if in_ids:
            # Pick the one closest to representative_point or shortest clean room code
            in_ids.sort(key=lambda w: math.hypot((w["x0"] + w["x1"]) / 2 - rp.x, (w["top"] + w["bottom"]) / 2 - rp.y))
            room_id = in_ids[0]["text"]
        else:
            # Check within 8 pt if small room (often labeled via leader line)
            near_ids = [
                (math.hypot((w["x0"] + w["x1"]) / 2 - rp.x, (w["top"] + w["bottom"]) / 2 - rp.y), w["text"])
                for w in id_words
            ]
            near_ids.sort()
            if near_ids and near_ids[0][0] < 12.0 and near_ids[0][1] not in used_ids:
                room_id = near_ids[0][1]

        # Classify spaceType from Type.pdf
        tp = base_to_type_pt(rp.x, rp.y)
        best_type = "office"
        # First check exact containment, else nearest within 3pt
        hit_type = False
        for col, u in type_by_color.items():
            if u.contains(tp):
                best_type = classify_type_color(col)
                hit_type = True
                break
        if not hit_type:
            best_d = 4.0
            for col, u in type_by_color.items():
                d = u.distance(tp)
                if d < best_d:
                    best_d = d
                    best_type = classify_type_color(col)

        # Heuristic overrides for large corridors / auditoria / stairs
        area_sf = round(poly.area * (ft_per_pt ** 2))
        if room_id in ("188", "288", "388", "488", "186A", "277", "275B", "A70", "A79", "B55", "116"):
            best_type = "stairway"
        elif room_id in ("100", "A51", "A53", "201"):
            best_type = "auditorium"
        elif room_id in ("176", "275", "278", "A50", "A56") or area_sf > 2800:
            if best_type not in ("auditorium", "lab"):
                best_type = "corridor"

        if not room_id:
            prefix = "Hall" if best_type == "corridor" else "Room"
            room_id = f"{fl}-{prefix}{idx}"
        elif room_id in used_ids:
            room_id = f"{room_id}_{idx}"
        used_ids.add(room_id)

        # Classify department from Dept.pdf
        dp = base_to_dept_pt(rp.x, rp.y)
        dept_name = "Baker–Porter Common"
        for col, u in dept_by_color.items():
            if u.contains(dp) or u.distance(dp) < 1.5:
                if col in dept_legend:
                    dept_name = dept_legend[col]
                    break
                else:
                    # Nearest legend color
                    best_c = min(dept_legend.keys(), key=lambda rc: sum((a - b) ** 2 for a, b in zip(col, rc)), default=None)
                    if best_c and sum((a - b) ** 2 for a, b in zip(col, best_c)) < 0.05:
                        dept_name = dept_legend[best_c]
                        break

        rooms.append({
            "id": room_id,
            "poly_pt": poly,
            "areaSqFt": area_sf,
            "spaceType": best_type,
            "dept": dept_name,
            "rp_pt": (rp.x, rp.y),
        })

    return {
        "fl_def": fl_def,
        "rooms": rooms,
        "door_arcs_pt": door_arcs,
        "ft_per_pt": ft_per_pt,
        "m_per_pt": m_per_pt,
        "bounds_pt": bb,
    }


def align_floors_to_meters(floor_raws):
    """
    Align all floors into a single unified real-world 3D meter coordinate system
    anchored on Floor 1:
      +X = East (Baker Hall Entrance)
      -X = West (Porter Hall / 219 Suite)
      +Z = South
      -Z = North
    """
    f1 = next(f for f in floor_raws if f["fl_def"]["id"] == "1")
    f1_bb = f1["bounds_pt"]
    f1_m = f1["m_per_pt"]
    # Center Floor 1 around (0, 0) in meters
    f1_cx_pt = (f1_bb[0] + f1_bb[2]) / 2.0
    f1_cy_pt = (f1_bb[1] + f1_bb[3]) / 2.0

    def f1_to_m(x, y):
        return ((x - f1_cx_pt) * f1_m, (y - f1_cy_pt) * f1_m)

    # Measure key structural landmarks on Floor 1 in meters
    def find_room_center(fl_raw, prefix):
        for r in fl_raw["rooms"]:
            if r["id"] == prefix or r["id"].startswith(prefix + "_"):
                c = r["poly_pt"].centroid
                return (c.x, c.y)
        return None

    # Floor 1 east Baker end (max X of building) & main corridor Y (room 176)
    f1_east_x = f1_to_m(f1_bb[2], f1_cy_pt)[0]
    f1_north_y = f1_to_m(f1_cx_pt, f1_bb[1])[1]
    r145h = find_room_center(f1, "145H")
    f1_145h_m = f1_to_m(*r145h) if r145h else (50.0, -25.0)
    r161e = find_room_center(f1, "161E")
    f1_161e_m = f1_to_m(*r161e) if r161e else (f1_east_x - 4.0, -10.0)
    r188 = find_room_center(f1, "188")
    f1_188_m = f1_to_m(*r188) if r188 else (f1_east_x - 25.0, 4.0)
    print(f"\nFloor 1 anchor meters: east_x={f1_east_x:.1f}m, 145H={tuple(round(v,1) for v in f1_145h_m)}, 161E={tuple(round(v,1) for v in f1_161e_m)}, 188_stair={tuple(round(v,1) for v in f1_188_m)}")

    aligned = []
    for fr in floor_raws:
        fl = fr["fl_def"]["id"]
        m_pt = fr["m_per_pt"]
        bb = fr["bounds_pt"]

        # Default alignment: match east Baker end & vertical center
        if fl == "1":
            ox_m, oz_m = -f1_cx_pt * m_pt, -f1_cy_pt * m_pt
        elif fl == "2":
            # Align 245H -> 145H!
            p = find_room_center(fr, "245H")
            if p:
                ox_m = f1_145h_m[0] - p[0] * m_pt
                oz_m = f1_145h_m[1] - p[1] * m_pt
            else:
                ox_m = f1_east_x - bb[2] * m_pt
                oz_m = -((bb[1] + bb[3]) / 2.0) * m_pt
        elif fl == "3":
            # Align 345H -> 145H!
            p = find_room_center(fr, "345H")
            if p:
                ox_m = f1_145h_m[0] - p[0] * m_pt
                oz_m = f1_145h_m[1] - p[1] * m_pt
            else:
                ox_m = f1_east_x - bb[2] * m_pt
                oz_m = -((bb[1] + bb[3]) / 2.0) * m_pt
        elif fl == "4":
            # Align 488 (Baker stair) -> 188 (Baker stair)!
            p = find_room_center(fr, "488")
            if p:
                ox_m = f1_188_m[0] - p[0] * m_pt
                oz_m = f1_188_m[1] - p[1] * m_pt - 8.0
            else:
                ox_m = f1_188_m[0] - ((bb[0] + bb[2]) / 2.0) * m_pt
                oz_m = 0.0 - ((bb[1] + bb[3]) / 2.0) * m_pt
        elif fl == "A":
            # Align A60M (NE corner of Baker A-level) -> 161E!
            p = find_room_center(fr, "A60M") or find_room_center(fr, "A60")
            if p:
                ox_m = f1_161e_m[0] - p[0] * m_pt
                oz_m = f1_161e_m[1] - p[1] * m_pt + 2.0
            else:
                ox_m = f1_east_x - bb[2] * m_pt
                oz_m = -((bb[1] + bb[3]) / 2.0) * m_pt
        elif fl == "B":
            # Basement sits beneath central/west Porter-Baker wing
            cx_pt = (bb[0] + bb[2]) / 2.0
            cy_pt = (bb[1] + bb[3]) / 2.0
            ox_m = -20.0 - cx_pt * m_pt
            oz_m = 6.0 - cy_pt * m_pt
        else:
            cx_pt = (bb[0] + bb[2]) / 2.0
            cy_pt = (bb[1] + bb[3]) / 2.0
            ox_m = -cx_pt * m_pt
            oz_m = -cy_pt * m_pt

        def to_m(x, y):
            return (round((x * m_pt + ox_m) * EXPAND_XZ, 3), round((y * m_pt + oz_m) * EXPAND_XZ, 3))

        # Transform all polygons & door arcs to meters
        m_rooms = []
        for r in fr["rooms"]:
            poly_pt = r["poly_pt"]
            ext = [to_m(x, y) for x, y in poly_pt.exterior.coords]
            holes = [[to_m(x, y) for x, y in ring.coords] for ring in poly_pt.interiors]
            poly_m = Polygon(ext, holes).buffer(0)
            if isinstance(poly_m, MultiPolygon):
                poly_m = max(poly_m.geoms, key=lambda g: g.area)
            if poly_m.area < 1.2:
                continue
            # Ensure counter-clockwise exterior for consistent outward normals
            if not poly_m.exterior.is_ccw:
                poly_m = Polygon(list(reversed(poly_m.exterior.coords)), [list(reversed(h.coords)) for h in poly_m.interiors])
            rp = poly_m.representative_point()
            m_rooms.append({
                "id": r["id"],
                "poly": poly_m,
                "areaSqFt": r["areaSqFt"],
                "spaceType": r["spaceType"],
                "dept": r["dept"],
                "center": [round(rp.x, 2), round(rp.y, 2)],
                "is219Suite": (fl == "2" and (r["id"].startswith("219") or r["id"] == "278")),
            })

        m_doors = [(to_m(x, y)[0], to_m(x, y)[1], round(rad * m_pt, 2)) for x, y, rad in fr["door_arcs_pt"]]
        aligned.append({
            "fl_def": fr["fl_def"],
            "rooms": m_rooms,
            "door_arcs": m_doors,
        })
    return aligned


def build_walls_and_doors(fl_data):
    """
    For each room polygon in meters:
      - Classify every edge as 'exterior' (gets spaceship solar-system windows!) or 'interior'
      - Match CAD door arcs to interior edges
      - Guarantee 100% BFS graph connectivity across all rooms on the floor
      - Deduplicate door frames between paired rooms
    """
    fl = fl_data["fl_def"]["id"]
    rooms = fl_data["rooms"]
    door_arcs = fl_data["door_arcs"]

    # Outer building silhouette for exterior wall detection
    building_hull = unary_union([r["poly"].buffer(0.65) for r in rooms]).buffer(-0.25)

    # Spatial lookup: room bboxes
    room_bboxes = [r["poly"].bounds for r in rooms]

    def find_room_at(pt, exclude_idx):
        px, pz = pt.x, pt.y
        best_i = None
        best_d = 0.85
        for i, r in enumerate(rooms):
            if i == exclude_idx:
                continue
            b = room_bboxes[i]
            if px < b[0] - 0.9 or px > b[2] + 0.9 or pz < b[1] - 0.9 or pz > b[3] + 0.9:
                continue
            if r["poly"].contains(pt):
                return i
            d = r["poly"].distance(pt)
            if d < best_d:
                best_d = d
                best_i = i
        return best_i

    # Build edge list per room
    # Remember: exterior is CCW in (x, z) plane, so outward normal of segment (p1->p2) is (dz, -dx)/L
    room_edges = []
    pair_shared_edges = defaultdict(list)  # (min_i, max_i) -> list of (r_idx, e_idx, seg_len, mid_x, mid_z, p1, p2)

    for i, r in enumerate(rooms):
        coords = list(r["poly"].exterior.coords)
        edges = []
        for k in range(len(coords) - 1):
            x1, z1 = coords[k]
            x2, z2 = coords[k + 1]
            dx, dz = x2 - x1, z2 - z1
            length = math.hypot(dx, dz)
            if length < 0.12:
                continue
            # Outward normal for CCW polygon in standard 2D (x right, y up): (dy, -dx)/L
            nx, nz = dz / length, -dx / length
            mx, mz = (x1 + x2) * 0.5, (z1 + z2) * 0.5

            # Verify outward direction: point slightly inward should be inside poly
            if r["poly"].contains(Point(mx + nx * 0.15, mz + nz * 0.15)) and not r["poly"].contains(Point(mx - nx * 0.15, mz - nz * 0.15)):
                nx, nz = -nx, -nz

            q_near = Point(mx + nx * 0.45, mz + nz * 0.45)
            q_far = Point(mx + nx * 1.45, mz + nz * 1.45)

            neighbor = find_room_at(q_near, i)
            is_ext = (neighbor is None) and (not building_hull.contains(q_far))

            # Check if any CAD door arc is near this interior edge
            edge_line = LineString([(x1, z1), (x2, z2)])
            openings = []
            if neighbor is not None and length >= 0.9:
                # Special: wide open archways inside the 219 Suite!
                if r["is219Suite"] and rooms[neighbor]["is219Suite"] and length >= 1.6:
                    openings.append({
                        "t": 0.5,
                        "width": min(length - 0.5, 3.2),
                        "kind": "orb_arch",
                    })
                # Special: wide open archway between adjacent corridor polygons!
                elif r["spaceType"] == "corridor" and rooms[neighbor]["spaceType"] == "corridor" and length >= 1.4:
                    openings.append({
                        "t": 0.5,
                        "width": min(length - 0.3, 3.0),
                        "kind": "arch",
                    })
                else:
                    # Match CAD door arcs
                    for ax, az, arad in door_arcs:
                        pt_a = Point(ax, az)
                        if edge_line.distance(pt_a) < 1.15:
                            proj = edge_line.project(pt_a)
                            t = proj / length
                            if 0.08 <= t <= 0.92:
                                # Avoid duplicate overlapping openings on same edge
                                if all(abs(t - o["t"]) * length > 1.3 for o in openings):
                                    openings.append({
                                        "t": round(t, 3),
                                        "width": min(1.75, max(1.35, length - 0.3)),
                                        "kind": "door",
                                    })

            edges.append({
                "x1": round(x1, 3), "z1": round(z1, 3),
                "x2": round(x2, 3), "z2": round(z2, 3),
                "nx": round(nx, 4), "nz": round(nz, 4),
                "len": round(length, 3),
                "exterior": is_ext,
                "neighbor": neighbor,
                "openings": openings,
            })
            if neighbor is not None and length >= 0.95:
                key = (min(i, neighbor), max(i, neighbor))
                pair_shared_edges[key].append((i, len(edges) - 1, length, mx, mz))
        room_edges.append(edges)

    # Synchronize openings across paired neighbors: if room A has an opening facing room B,
    # punch the matching aligned opening on room B's opposite wall too!
    def punch_pair_opening(i, j, mx, mz, kind="door", width=1.2):
        for r_idx, other_idx in ((i, j), (j, i)):
            best_e = None
            best_d = 2.0
            for e in room_edges[r_idx]:
                if e["neighbor"] != other_idx and e["len"] < 0.9:
                    continue
                line = LineString([(e["x1"], e["z1"]), (e["x2"], e["z2"])])
                d = line.distance(Point(mx, mz))
                if d < best_d and e["len"] >= 0.9:
                    best_d = d
                    best_e = e
            if best_e is not None:
                line = LineString([(best_e["x1"], best_e["z1"]), (best_e["x2"], best_e["z2"])])
                t = max(0.15, min(0.85, line.project(Point(mx, mz)) / best_e["len"]))
                if all(abs(t - o["t"]) * best_e["len"] > 1.1 for o in best_e["openings"]):
                    best_e["openings"].append({
                        "t": round(t, 3),
                        "width": round(min(width, best_e["len"] - 0.2), 2),
                        "kind": kind,
                    })

    # Sync existing openings
    initial_pairs = []
    for i, edges in enumerate(room_edges):
        for e in edges:
            if e["neighbor"] is not None and e["openings"]:
                for o in e["openings"]:
                    ox = e["x1"] + (e["x2"] - e["x1"]) * o["t"]
                    oz = e["z1"] + (e["z2"] - e["z1"]) * o["t"]
                    initial_pairs.append((i, e["neighbor"], ox, oz, o["kind"], o["width"]))
    for i, j, ox, oz, kind, w in initial_pairs:
        punch_pair_opening(i, j, ox, oz, kind=kind, width=w)

    # Build adjacency graph from current openings & guarantee 100% BFS connectivity!
    def build_adj():
        adj = defaultdict(set)
        for i, edges in enumerate(room_edges):
            for e in edges:
                if e["neighbor"] is not None and e["openings"]:
                    adj[i].add(e["neighbor"])
                    adj[e["neighbor"]].add(i)
        return adj

    # Pick root = room with largest area that also has the most shared-wall neighbors!
    neighbor_counts = defaultdict(int)
    for (a, b) in pair_shared_edges.keys():
        neighbor_counts[a] += 1
        neighbor_counts[b] += 1
    root = max(range(len(rooms)), key=lambda i: (neighbor_counts[i] * 50.0 + rooms[i]["poly"].area + (500.0 if rooms[i]["spaceType"] == "corridor" else 0.0)))

    added_links = 0
    for _ in range(len(rooms)):
        adj = build_adj()
        visited = set()
        q = deque([root])
        visited.add(root)
        while q:
            u = q.popleft()
            for v in adj[u]:
                if v not in visited:
                    visited.add(v)
                    q.append(v)
        if len(visited) == len(rooms):
            break
        # Find best shared edge between visited and unvisited (prefer connecting to corridors!)
        best_cand = None
        for (a, b), elist in pair_shared_edges.items():
            if (a in visited) == (b in visited):
                continue
            v_node = a if a in visited else b
            u_node = b if a in visited else a
            is_corr = 1 if rooms[v_node]["spaceType"] == "corridor" else 0
            best_e = max(elist, key=lambda item: item[2])
            score = is_corr * 100.0 + best_e[2]
            if best_cand is None or score > best_cand[0]:
                best_cand = (score, a, b, best_e[3], best_e[4])
        if best_cand is None:
            # Fallback: nearest physical boundary between visited & unvisited within 2.5m
            best_near = None
            for u in range(len(rooms)):
                if u in visited:
                    continue
                for v in visited:
                    d = rooms[u]["poly"].distance(rooms[v]["poly"])
                    if d < 2.2 and (best_near is None or d < best_near[0]):
                        best_near = (d, u, v)
            if best_near is None:
                break
            _, u, v = best_near
            # Punch opening at nearest points
            p_u = rooms[u]["poly"].exterior.interpolate(rooms[u]["poly"].exterior.project(rooms[v]["poly"].centroid))
            punch_pair_opening(u, v, p_u.x, p_u.y, kind="door", width=1.65)
            added_links += 1
        else:
            _, a, b, mx, mz = best_cand
            kind = "arch" if (rooms[a]["spaceType"] == "corridor" and rooms[b]["spaceType"] == "corridor") else "door"
            punch_pair_opening(a, b, mx, mz, kind=kind, width=1.7)
            added_links += 1

    # Final connectivity report
    adj = build_adj()
    visited = set([root])
    q = deque([root])
    while q:
        u = q.popleft()
        for v in adj[u]:
            if v not in visited:
                visited.add(v)
                q.append(v)

    ext_count = sum(1 for edges in room_edges for e in edges if e["exterior"])
    open_count = sum(len(e["openings"]) for edges in room_edges for e in edges)
    print(f"  Floor {fl}: {len(rooms)} rooms, {len(visited)}/{len(rooms)} connected (+{added_links} auto-doors), {ext_count} exterior edges, {open_count//2} doorways")

    # Serialize clean room objects
    out_rooms = []
    for i, r in enumerate(rooms):
        pts = [[round(x, 3), round(z, 3)] for x, z in list(r["poly"].exterior.coords)[:-1]]
        out_rooms.append({
            "id": r["id"],
            "spaceType": r["spaceType"],
            "dept": r["dept"],
            "areaSqFt": r["areaSqFt"],
            "center": r["center"],
            "is219Suite": r["is219Suite"],
            "polygon": pts,
            "edges": room_edges[i],
        })
    return out_rooms


def render_debug_png(fl, out_rooms, spawn=None, orb=None):
    all_x = [p[0] for r in out_rooms for p in r["polygon"]]
    all_z = [p[1] for r in out_rooms for p in r["polygon"]]
    minx, maxx = min(all_x) - 3, max(all_x) + 3
    minz, maxz = min(all_z) - 3, max(all_z) + 3
    scale = 12.0
    W = int((maxx - minx) * scale)
    H = int((maxz - minz) * scale)
    img = Image.new("RGB", (max(400, W), max(300, H)), (14, 16, 24))
    dr = ImageDraw.Draw(img)

    def px(x, z):
        return ((x - minx) * scale, (z - minz) * scale)

    fill_map = {
        "corridor": (60, 56, 48),
        "office": (46, 38, 34),
        "classroom": (52, 42, 62),
        "lab": (34, 52, 66),
        "stairway": (88, 66, 38),
        "auditorium": (68, 38, 44),
        "mechanical": (64, 58, 28),
        "restroom": (40, 54, 52),
        "lounge": (44, 60, 44),
        "study": (42, 48, 66),
        "conference": (62, 48, 36),
    }

    for r in out_rooms:
        col = (95, 72, 22) if r["is219Suite"] else fill_map.get(r["spaceType"], (45, 42, 40))
        pts = [px(x, z) for x, z in r["polygon"]]
        if len(pts) >= 3:
            dr.polygon(pts, fill=col)

    for r in out_rooms:
        for e in r["edges"]:
            p1 = px(e["x1"], e["z1"])
            p2 = px(e["x2"], e["z2"])
            if e["exterior"]:
                dr.line([p1, p2], fill=(90, 210, 255), width=3)
            else:
                dr.line([p1, p2], fill=(160, 145, 120), width=1)
            for o in e["openings"]:
                ox = e["x1"] + (e["x2"] - e["x1"]) * o["t"]
                oz = e["z1"] + (e["z2"] - e["z1"]) * o["t"]
                cx, cz = px(ox, oz)
                c = (255, 220, 60) if o["kind"] == "orb_arch" else (80, 255, 130)
                dr.ellipse((cx - 3, cz - 3, cx + 3, cz + 3), fill=c)

    if spawn:
        sx, sz = px(spawn[0], spawn[1])
        dr.ellipse((sx - 8, sz - 8, sx + 8, sz + 8), fill=(255, 80, 80), outline=(255, 255, 255), width=2)
    if orb:
        ox, oz = px(orb[0], orb[1])
        dr.ellipse((ox - 10, oz - 10, ox + 10, oz + 10), fill=(255, 230, 90), outline=(120, 240, 255), width=3)

    out_path = os.path.join(DEBUG_DIR, f"floor_{fl}.png")
    img.save(out_path)
    print(f"  Saved debug map: {out_path}")


def main():
    floor_raws = [extract_single_floor(fd) for fd in FLOOR_DEFS]
    aligned = align_floors_to_meters(floor_raws)

    world_floors = []
    all_x = []
    spawn_point = None
    orb_point = None

    for fl_data in aligned:
        fd = fl_data["fl_def"]
        out_rooms = build_walls_and_doors(fl_data)
        for r in out_rooms:
            for x, _ in r["polygon"]:
                all_x.append(x)

        # Find Baker Ground Floor Entrance on Floor 1:
        # Easternmost point of the main corridor (176 / near 160/161/188) facing west down the grand corridor!
        fl_spawn = None
        fl_orb = None
        if fd["id"] == "1":
            corrs = [r for r in out_rooms if r["spaceType"] == "corridor"]
            # Find the corridor point furthest east (+X) near Z ≈ 0
            best_pt = None
            for r in corrs:
                for x, z in r["polygon"]:
                    if abs(z) < 12.0:
                        if best_pt is None or x > best_pt[0]:
                            best_pt = (x, z, r)
            # Nudge 3.2m west from easternmost corridor wall so player stands inside the Baker Entrance vestibule looking west down the epic Baker-Porter corridor!
            if best_pt:
                poly = Polygon(best_pt[2]["polygon"])
                cand_x = best_pt[0] - 2.8
                cand_z = best_pt[1]
                # Search nearby for guaranteed interior corridor point
                chosen = None
                for dz in [0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5, 2.0, -2.0]:
                    for dx in [0, -1.0, -2.0, -3.0, 0.5]:
                        if poly.contains(Point(cand_x + dx, cand_z + dz)):
                            chosen = (round(cand_x + dx, 2), round(cand_z + dz, 2))
                            break
                    if chosen:
                        break
                if not chosen:
                    chosen = best_pt[2]["center"]
                fl_spawn = chosen
                spawn_point = {"floor": "1", "x": chosen[0], "z": chosen[1], "yaw": math.pi / 2.0}
                print(f"  >>> BAKER GROUND FLOOR ENTRANCE SPAWN: {spawn_point}")

        if fd["id"] == "2":
            suite_rooms = [r for r in out_rooms if r["is219Suite"]]
            if suite_rooms:
                # Center orb in room 278 (the central heart of the 219 suite!)
                r278 = next((r for r in suite_rooms if r["id"] == "278"), suite_rooms[0])
                # Compute centroid of all 219 suite rooms so orb sits right in the middle of the 219 suite!
                xs = [r["center"][0] for r in suite_rooms]
                zs = [r["center"][1] for r in suite_rooms]
                cx = round(sum(xs) / len(xs), 2)
                cz = round(sum(zs) / len(zs), 2)
                # Ensure it lies inside 278
                p278 = Polygon(r278["polygon"])
                if not p278.contains(Point(cx, cz)):
                    cx, cz = r278["center"]
                fl_orb = (cx, cz)
                orb_point = {"floor": "2", "x": cx, "z": cz, "roomCount": len(suite_rooms)}
                print(f"  >>> 219 SUITE MASSIVE GLOWING ORB: {orb_point}")

        render_debug_png(fd["id"], out_rooms, spawn=fl_spawn, orb=fl_orb)

        world_floors.append({
            "id": fd["id"],
            "name": fd["name"],
            "index": fd["index"],
            "baseY": fd["y"],
            "rooms": out_rooms,
        })

    # Rename known curved Baker Guastavino stair apse (188/288/388) if unlabeled/misnamed
    for fl_obj in world_floors:
        fl_id = fl_obj["id"]
        for r in fl_obj["rooms"]:
            cx, cz = r["center"]
            if fl_id == "1" and 124 < cx < 136 and 2 < cz < 11 and 250 < r["areaSqFt"] < 550:
                r["id"] = "188"
                r["spaceType"] = "stairway"
            elif fl_id == "1" and -84 < cx < -70 and 1 < cz < 8 and 250 < r["areaSqFt"] < 500:
                r["id"] = "116"
                r["spaceType"] = "stairway"
            elif fl_id == "1" and r["spaceType"] == "corridor" and r["areaSqFt"] > 5000:
                r["id"] = "176"
            elif fl_id == "2" and r["spaceType"] == "corridor" and r["areaSqFt"] > 5000:
                r["id"] = "275"

    # Real physical walkable stairwells aligned vertically across Baker-Porter Hall!
    # Helper: find walkable corridor/stair landing point near (tx, tz)
    def nearest_landing(fl_id, target_x, target_z, prefer_room_ids=None, max_dist=34.0):
        fl_obj = next((f for f in world_floors if f["id"] == fl_id), None)
        if not fl_obj:
            return None
        if prefer_room_ids:
            for pid in prefer_room_ids:
                r = next((rm for rm in fl_obj["rooms"] if rm["id"] == pid), None)
                if r:
                    return {"floor": fl_id, "x": r["center"][0], "z": r["center"][1], "roomId": r["id"]}
        best = None
        for r in fl_obj["rooms"]:
            if r["spaceType"] not in ("corridor", "stairway"):
                continue
            p = Polygon(r["polygon"])
            inner_p = p.buffer(-1.0)
            sample_p = inner_p if (not inner_p.is_empty and inner_p.area > 0.2) else p
            if isinstance(sample_p, MultiPolygon):
                sample_p = max(sample_p.geoms, key=lambda g: g.area)
            pts = [sample_p.representative_point()]
            proj = sample_p.exterior.interpolate(sample_p.exterior.project(Point(target_x, target_z)))
            pts.append(proj)
            if sample_p.contains(Point(target_x, target_z)):
                pts.append(Point(target_x, target_z))
            for pt in pts:
                d = math.hypot(pt.x - target_x, pt.y - target_z)
                if best is None or d < best[0]:
                    best = (d, round(pt.x, 2), round(pt.y, 2), r["id"])
        if best and best[0] < max_dist:
            return {"floor": fl_id, "x": best[1], "z": best[2], "roomId": best[3]}
        return None

    # Locate the exact vertical stairwells & lifts using expanded coordinates!
    orb_x = orb_point["x"] if orb_point else -116.0
    orb_z = orb_point["z"] if orb_point else -2.2
    sp_x = spawn_point["x"] if spawn_point else 151.0
    sp_z = spawn_point["z"] if spawn_point else -4.5

    stair_defs = [
        {
            "id": "baker_guastavino",
            "name": "Baker Grand Staircase (Room 188)",
            "style": "curved",
            "yaw": 0.0,
            "floors": [
                ("A", 129.0, 4.0, ["A79", "A70"]),
                ("1", 130.0, 5.9, ["188"]),
                ("2", 130.0, 5.9, ["288"]),
                ("3", 127.0, -2.5, ["388"]),
                ("4", 123.5, -6.8, ["488"]),
            ],
        },
        {
            "id": "porter_west_stair",
            "name": "Porter West Stairwell (116 / 277)",
            "style": "straight",
            "yaw": math.pi * 0.5,
            "floors": [
                ("A", -78.0, -4.0, ["A17D", "A27"]),
                ("1", -77.2, 3.7, ["116"]),
                ("2", -75.2, 5.3, ["277"]),
                ("3", -75.0, -3.0, []),
            ],
        },
        {
            "id": "central_stair",
            "name": "Central Corridor Stairwell (132 / 232)",
            "style": "straight",
            "yaw": 0.0,
            "floors": [
                ("B", -16.8, 2.2, ["B55", "B47"]),
                ("A", 22.0, 5.5, []),
                ("1", 2.2, 10.8, ["132T"]),
                ("2", 2.9, 11.2, ["232R"]),
                ("3", -3.8, -6.8, []),
                ("4", 23.0, 5.8, ["434"]),
            ],
        },
        {
            "id": "suite219_stair",
            "name": "Porter Far-West Stair (to 219 Suite)",
            "style": "straight",
            "yaw": math.pi * 0.5,
            "floors": [
                ("1", orb_x + 21.0, orb_z - 1.5, []),
                ("2", orb_x + 21.0, orb_z - 1.5, ["275B"]),
            ],
        },
    ]

    stairs = []
    for sd in stair_defs:
        landings = []
        for fl_id, tx, tz, prefs in sd["floors"]:
            pt = nearest_landing(fl_id, tx, tz, prefer_room_ids=prefs)
            if pt:
                landings.append(pt)
        if len(landings) >= 2:
            stairs.append({
                "id": sd["id"],
                "name": sd["name"],
                "style": sd["style"],
                "yaw": sd["yaw"],
                "landings": landings,
            })
            print(f"  Stair '{sd['name']}': {len(landings)} landings -> {[l['floor'] + ':' + l['roomId'] + '@' + str((l['x'], l['z'])) for l in landings]}")

    shaft_defs = [
        ("Baker East Lift", "baker_east", sp_x - 32.0, sp_z + 2.5, ["A", "1", "2", "3", "4"]),
        ("Central Spine Lift", "central", 11.0, 0.0, ["B", "A", "1", "2", "3", "4"]),
        ("Porter West Lift (219 Suite)", "porter_west", orb_x + 22.0, orb_z, ["A", "1", "2", "3"]),
    ]

    lifts = []
    for name, sid, tx, tz, fl_list in shaft_defs:
        stops = []
        for fl_id in fl_list:
            pt = nearest_landing(fl_id, tx, tz)
            if pt:
                stops.append(pt)
        if len(stops) >= 2:
            lifts.append({"id": sid, "name": name, "stops": stops})
            print(f"  Lift '{name}': {len(stops)} stops -> {[s['floor'] + '@' + str((s['x'], s['z'])) for s in stops]}")

    world = {
        "bounds": {
            "minX": round(min(all_x), 2),
            "maxX": round(max(all_x), 2),
            "slopeTotalY": 1.8,
            "ceilingHeight": 4.2,
            "floorSpacing": 4.8,
        },
        "spawn": spawn_point,
        "orb219": orb_point,
        "stairs": stairs,
        "lifts": lifts,
        "floors": world_floors,
    }

    with open(OUT_JSON, "w") as f:
        json.dump(world, f, separators=(",", ":"))

    # Also write split per-floor bundles (meta.json + floor_<id>.json) for fast lazy loading!
    meta = {
        "bounds": world["bounds"],
        "spawn": world["spawn"],
        "orb219": world["orb219"],
        "stairs": world["stairs"],
        "lifts": world["lifts"],
        "floors": [
            {"id": fl["id"], "name": fl["name"], "index": fl["index"], "baseY": fl["baseY"], "roomCount": len(fl["rooms"])}
            for fl in world_floors
        ],
    }
    with open(os.path.join(OUT_DIR, "meta.json"), "w") as f:
        json.dump(meta, f, separators=(",", ":"))
    for fl in world_floors:
        with open(os.path.join(OUT_DIR, f"floor_{fl['id']}.json"), "w") as f:
            json.dump(fl, f, separators=(",", ":"))

    size_kb = os.path.getsize(OUT_JSON) / 1024.0
    print(f"\nWrote {OUT_JSON} ({size_kb:.1f} KB) + split meta.json & floor_*.json with {sum(len(fl['rooms']) for fl in world_floors)} total rooms across {len(world_floors)} floors!")


if __name__ == "__main__":
    main()
