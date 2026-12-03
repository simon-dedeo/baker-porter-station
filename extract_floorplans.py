#!/usr/bin/env python3
"""
Extract exact multi-floor 3D architectural geometry for Baker-Porter Hall
from CMU ESIM vector PDFs (Base, Type, Dept, TypeChart).

Outputs:
  sim/data/world.json — compact, clean 3D floorplans for Floors B, A, 1, 2, 3, 4
  sim/data/meta.json + sim/data/floor_<id>.json — per-floor lazy-loaded bundles
  debug verification PNGs in sim/build/extracted/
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
from shapely.ops import split as shapely_split, unary_union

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

# Pinned Floor 1 CAD origin so Baker Entrance spawn & handcrafted Floor 1 props remain exact
F1_ANCHOR_CX_PT = 610.0336
F1_ANCHOR_CY_PT = 369.8979

# Fallback CMU ESIM Type color mapping (used only if per-floor legend & direct text miss)
FALLBACK_TYPE_COLORS = [
    ((0.839, 0.839, 0.839), "corridor"),
    ((1.000, 0.498, 0.498), "office"),
    ((0.000, 0.247, 1.000), "lab"),
    ((0.498, 0.624, 1.000), "office"),
    ((1.000, 0.749, 0.498), "conference"),
    ((0.498, 1.000, 1.000), "study"),
    ((0.624, 1.000, 0.498), "lounge"),
    ((0.247, 1.000, 0.000), "meeting"),
    ((1.000, 1.000, 0.000), "telecom"),
    ((1.000, 1.000, 0.498), "mechanical"),
    ((1.000, 0.000, 0.000), "restroom"),
    ((0.518, 0.518, 0.518), "utility"),
    ((1.000, 0.000, 0.749), "lab"),
    ((1.000, 0.498, 0.624), "classroom"),
    ((0.460, 0.460, 0.460), "utility"),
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


def is_ignored_fill(col):
    if col is None:
        return True
    if col in ((0.0, 0.0, 0.0), (1.0, 1.0, 1.0), (0.4, 0.4, 0.4), (0.596, 0.596, 0.596)):
        return True
    if col[0] > 0.8 and col[1] < 0.05 and 0.2 < col[2] < 0.35:
        return True
    return False


def is_in_gross_area_box(x0, top, x1, bottom):
    """True only for the small 'Exterior/Interior Gross Area' box in the upper-left margin."""
    return x1 < 235.0 and bottom < 188.0


def canonicalize_space_type_label(raw_txt):
    """Map an ESIM Space Type description or code to one of our 3D architectural spaceTypes."""
    s = re.sub(r"\s+", " ", raw_txt.strip()).lower()
    if not s:
        return None
    if "corridor" in s or "w06" in s:
        return "corridor"
    if "stair" in s or "w07" in s:
        return "stairway"
    if "rest room" in s or "restroom" in s or "x03" in s:
        return "restroom"
    if "janitor" in s or "custodial" in s or "storage" in s or "x01" in s or "x02" in s or "730" in s or "780" in s:
        return "utility"
    if "utility/mechanical" in s or "mechanical" in s or "mechroom" in s or "y04" in s:
        return "mechanical"
    if "telecommunications" in s or "central computer" in s or "710" in s or "715" in s:
        return "telecom"
    if "laboratory" in s or "testingroom" in s or re.search(r"\b(210|215|225|250|255|860)\b", s):
        return "lab"
    if "classroom" in s or re.search(r"\b(110|115)\b", s):
        return "classroom"
    if "conference" in s or "350" in s:
        return "conference"
    if "meeting" in s or "680" in s:
        return "meeting"
    if "lounge" in s or "food" in s or "merchandis" in s or "kitchenette" in s or re.search(r"\b(630|650|655|660)\b", s):
        return "lounge"
    if "study" in s or "cluster" in s or re.search(r"\b(410|430|455)\b", s):
        return "study"
    if "office" in s or "controlroom" in s or "copy/print" in s or re.search(r"\b(310|315)\b", s):
        return "office"
    return None


def canonicalize_dept(raw_txt):
    """Collapse spaced-out PDF letters (e.g. 'V I C E P R O V O S T') and normalize CMU dept names."""
    s = re.sub(r"\([^)]*\)", "", raw_txt)
    s = re.sub(r"\bT\s*O\s*T\s*A\s*L\b.*", "", s, flags=re.I)
    s = re.sub(r"\bG\s*R\s*O\s*S\s*S\b.*", "", s, flags=re.I)
    compact = re.sub(r"[^a-z0-9]", "", s.lower())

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
        ("pghbusiness", "Business Administration"),
        ("businessadministration", "Business Administration"),
    ]
    for needle, label in CANON:
        if needle in compact:
            return label

    tokens = s.split()
    out, buf = [], []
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


def extract_clean_tokens(page, max_x=1185.0, gap_factor=0.48):
    """
    Reconstruct exact CAD text tokens directly from page.chars grouped by font size & baseline.
    Prevents pdfplumber.extract_words from splitting kerned room IDs (e.g. '33' + '5E')
    or merging adjacent room labels across thin walls.
    """
    chars = [
        c for c in page.chars
        if c["top"] < 690.0
        and c["x0"] < max_x
        and not is_in_gross_area_box(c["x0"], c["top"], c["x1"], c["bottom"])
        and c["text"].strip()
    ]
    order = sorted(range(len(chars)), key=lambda i: (round(chars[i]["size"], 2), round(chars[i]["top"], 1), chars[i]["x0"]))
    lines = []
    for idx in order:
        c = chars[idx]
        placed = False
        for line in reversed(lines[-28:]):
            ref = line[-1]
            if abs(c["size"] - ref["size"]) < 0.22 and abs(c["top"] - ref["top"]) < max(0.75, 0.36 * c["size"]):
                gap = c["x0"] - ref["x1"]
                if -0.38 * c["size"] <= gap <= gap_factor * c["size"]:
                    line.append(c)
                    placed = True
                    break
        if not placed:
            lines.append([c])

    tokens = []
    for line in lines:
        line.sort(key=lambda c: c["x0"])
        txt = "".join(c["text"] for c in line).strip()
        if not txt:
            continue
        x0 = min(c["x0"] for c in line)
        x1 = max(c["x1"] for c in line)
        top = min(c["top"] for c in line)
        bot = max(c["bottom"] for c in line)
        tokens.append({
            "text": txt,
            "x": (x0 + x1) * 0.5,
            "y": (top + bot) * 0.5,
            "x0": x0,
            "x1": x1,
            "top": top,
            "bottom": bot,
            "size": round(line[0]["size"], 2),
        })
    return tokens


def split_touching_room_ids(tokens, fl):
    """Split rare touching room labels like '129H129J' into two positioned tokens."""
    single_pat = {
        "1": r"1\d{2}[A-Z]?(?:\.\d+)?",
        "2": r"2\d{2}[A-Z0-9]?(?:\.\d+)?",
        "3": r"3\d{2}[A-Z]?(?:\.\d+)?",
        "4": r"4\d{2}[A-Z]?(?:\.\d+)?",
        "A": r"A\d{1,2}[A-Z]?\d?",
        "B": r"B\d{1,2}[A-Z]?",
    }.get(fl)
    if not single_pat:
        return tokens
    out = []
    full_two = re.compile(f"^({single_pat})({single_pat})$")
    for t in tokens:
        m = full_two.match(t["text"])
        if m:
            a, b = m.group(1), m.group(2)
            w = t["x1"] - t["x0"]
            fa = len(a) / (len(a) + len(b))
            xm = t["x0"] + w * fa
            out.append({**t, "text": a, "x1": xm, "x": (t["x0"] + xm) * 0.5})
            out.append({**t, "text": b, "x0": xm, "x": (xm + t["x1"]) * 0.5})
        else:
            out.append(t)
    return out


def parse_type_legend(fl):
    """
    Parse the exact per-floor Space Type color legend from BP-<fl>-ESIM-TypeChart.pdf (if present)
    or the right-hand legend of BP-<fl>-ESIM-Type.pdf.
    Returns dict: color_tuple -> primary spaceType (weighted by QTY so 93 offices beat 4 mech rooms).
    """
    tc_path = os.path.join(BASE_DIR, f"BP-{fl}-ESIM-TypeChart.pdf")
    tp_path = os.path.join(BASE_DIR, f"BP-{fl}-ESIM-Type.pdf")
    use_tc = os.path.exists(tc_path)
    src_path = tc_path if use_tc else tp_path

    col_votes = defaultdict(lambda: defaultdict(int))
    with pdfplumber.open(src_path) as pdf:
        p = pdf.pages[0]
        words = p.extract_words(x_tolerance=3.2, y_tolerance=2.4)
        min_leg_x = 40.0 if use_tc else 780.0
        swatches = []
        for c in p.curves:
            if c.get("fill") and c.get("non_stroking_color") is not None:
                if c["x0"] >= min_leg_x and c["top"] < 690.0 and 5.0 < c["width"] < 45.0 and 4.0 < c["height"] < 26.0:
                    col = norm_color(c["non_stroking_color"])
                    if not is_ignored_fill(col):
                        swatches.append((c["top"], c["bottom"], c["x0"], c["x1"], col))
        swatches.sort(key=lambda s: (round(s[2] / 40.0), s[0]))
        dedup = []
        for s in swatches:
            if dedup and abs(s[0] - dedup[-1][0]) < 3.5 and abs(s[2] - dedup[-1][2]) < 8.0 and s[4] == dedup[-1][4]:
                continue
            dedup.append(s)

        for top, bot, x0, x1, col in dedup:
            yc = (top + bot) * 0.5
            row_w = [
                w for w in words
                if abs((w["top"] + w["bottom"]) * 0.5 - yc) < 9.5
                and 0.0 <= (w["x0"] - x1) < 235.0
            ]
            row_w.sort(key=lambda w: w["x0"])
            txt = " ".join(w["text"] for w in row_w)
            stype = canonicalize_space_type_label(txt)
            if stype:
                nums = [int(n.replace(",", "")) for n in re.findall(r"\b[\d,]+\b", txt) if int(n.replace(",", "")) < 500]
                qty = nums[-1] if nums else 1
                col_votes[col][stype] += max(1, qty)

    legend = {}
    for col, votes in col_votes.items():
        legend[col] = max(votes.items(), key=lambda kv: kv[1])[0]
    return legend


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


def detect_plan_max_x(page, default_max_x=1185.0):
    max_x = default_max_x
    for l in page.lines:
        if l["x0"] > 750 and abs(l["x0"] - l["x1"]) < 2.0 and abs(l["bottom"] - l["top"]) > 300:
            max_x = min(max_x, l["x0"] - 6.0)
    words = page.extract_words(x_tolerance=2, y_tolerance=2)
    for w in words:
        if w["text"] in ("DEPARTMENT", "SPACE") and w["x0"] > 760:
            max_x = min(max_x, w["x0"] - 90.0)
    return max_x


def extract_filled_polygons(pdf_path, max_x=None):
    """Extract (polygon, color) pairs AND direct room-level text tokens from Type.pdf or Dept.pdf."""
    by_color = defaultdict(list)
    with pdfplumber.open(pdf_path) as pdf:
        p = pdf.pages[0]
        if max_x is None:
            max_x = detect_plan_max_x(p, 1185.0)
        else:
            max_x = min(max_x, detect_plan_max_x(p, max_x))

        id_tokens = extract_clean_tokens(p, max_x=max_x, gap_factor=0.48)
        phrase_tokens = extract_clean_tokens(p, max_x=max_x, gap_factor=0.88)

        for c in p.curves:
            if not c.get("fill") or c.get("non_stroking_color") is None:
                continue
            if c["top"] > 690 or c["x0"] > max_x or is_in_gross_area_box(c["x0"], c["top"], c["x1"], c["bottom"]):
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
    return total_union, color_unions, id_tokens, phrase_tokens


def fit_isotropic_transform(base_id_map, other_tokens, base_bounds, other_bounds):
    """
    Compute exact isotropic CAD viewport mapping from Other (Type/Dept) -> Base:
        x_base = s * x_other + ox
        y_base = s * y_other + oy
    using RANSAC over shared room IDs so moved leader-line labels never skew the scale!
    """
    other_map = {}
    for t in other_tokens:
        if t["text"] in base_id_map and t["text"] not in other_map:
            other_map[t["text"]] = (t["x"], t["y"])

    keys = sorted(other_map.keys())
    if len(keys) >= 2:
        pts_b = np.array([base_id_map[k] for k in keys], dtype=float)
        pts_o = np.array([other_map[k] for k in keys], dtype=float)
        best_inliers = []
        n = len(keys)
        for i in range(n):
            for j in range(i + 1, n):
                do = math.hypot(pts_o[j, 0] - pts_o[i, 0], pts_o[j, 1] - pts_o[i, 1])
                if do < 35.0:
                    continue
                db = math.hypot(pts_b[j, 0] - pts_b[i, 0], pts_b[j, 1] - pts_b[i, 1])
                s = db / do
                ox = 0.5 * ((pts_b[i, 0] - s * pts_o[i, 0]) + (pts_b[j, 0] - s * pts_o[j, 0]))
                oy = 0.5 * ((pts_b[i, 1] - s * pts_o[i, 1]) + (pts_b[j, 1] - s * pts_o[j, 1]))
                errs = np.hypot(pts_o[:, 0] * s + ox - pts_b[:, 0], pts_o[:, 1] * s + oy - pts_b[:, 1])
                inl = np.where(errs < 4.5)[0]
                if len(inl) > len(best_inliers):
                    best_inliers = inl

        if len(best_inliers) >= 2:
            ob = pts_o[best_inliers]
            bb = pts_b[best_inliers]
            ob_c = ob - ob.mean(axis=0)
            bb_c = bb - bb.mean(axis=0)
            denom = float(np.sum(ob_c ** 2))
            s = float(np.sum(ob_c * bb_c) / denom) if denom > 1e-6 else 1.0
            ox = float(bb[:, 0].mean() - s * ob[:, 0].mean())
            oy = float(bb[:, 1].mean() - s * ob[:, 1].mean())
            max_err = float(np.max(np.hypot(ob[:, 0] * s + ox - bb[:, 0], ob[:, 1] * s + oy - bb[:, 1])))
            return s, ox, oy, len(best_inliers), max_err

    # Fallback: isotropic width ratio
    s = (base_bounds[2] - base_bounds[0]) / max(1e-6, other_bounds[2] - other_bounds[0])
    ox = base_bounds[0] - s * other_bounds[0]
    oy = base_bounds[1] - s * other_bounds[1]
    return s, ox, oy, 0, 99.9


def classify_color_with_legend(col, floor_legend):
    if col is None:
        return "office"
    if col in floor_legend:
        return floor_legend[col]
    # Nearest in floor_legend if within tight tolerance
    if floor_legend:
        best_c = min(floor_legend.keys(), key=lambda rc: sum((a - b) ** 2 for a, b in zip(col, rc)))
        if sum((a - b) ** 2 for a, b in zip(col, best_c)) < 0.015:
            return floor_legend[best_c]
    best = "office"
    best_d = 999.0
    for ref, name in FALLBACK_TYPE_COLORS:
        d = sum((a - b) ** 2 for a, b in zip(col, ref))
        if d < best_d:
            best_d = d
            best = name
    return best


def extract_single_floor(fl_def):
    fl = fl_def["id"]
    base_path = os.path.join(BASE_DIR, f"BP-{fl}-ESIM-Base.pdf")
    type_path = os.path.join(BASE_DIR, f"BP-{fl}-ESIM-Type.pdf")
    dept_path = os.path.join(BASE_DIR, f"BP-{fl}-ESIM-Dept.pdf")

    print(f"\n--- Extracting Floor {fl} ---")
    with pdfplumber.open(base_path) as pdf:
        p = pdf.pages[0]

        # 1. Extract black stroked curves (closed room outlines) — without clipping NW building corners!
        raw_polys = []
        for c in p.curves:
            sc = norm_color(c.get("stroking_color"))
            if sc == (0.0, 0.0, 0.0) and not c.get("fill"):
                if c["top"] > 690 or is_in_gross_area_box(c["x0"], c["top"], c["x1"], c["bottom"]):
                    continue
                if len(c["pts"]) >= 4:
                    p_start, p_end = c["pts"][0], c["pts"][-1]
                    if math.hypot(p_start[0] - p_end[0], p_start[1] - p_end[1]) > 2.5:
                        continue
                    poly = Polygon(c["pts"])
                    if not poly.is_valid:
                        poly = poly.buffer(0)
                    if poly.area > 10.0:
                        if isinstance(poly, MultiPolygon):
                            for g in poly.geoms:
                                if g.area > 10.0:
                                    raw_polys.append(g)
                        else:
                            raw_polys.append(poly)

        # 2. Filter out outer building-shell curves that contain 2+ smaller polygons
        raw_polys.sort(key=lambda g: g.area)
        leaf_polys = []
        for poly in raw_polys:
            contained = 0
            for small in leaf_polys:
                if (
                    poly.bounds[0] <= small.bounds[0] + 1.0
                    and poly.bounds[2] >= small.bounds[2] - 1.0
                    and poly.bounds[1] <= small.bounds[1] + 1.0
                    and poly.bounds[3] >= small.bounds[3] - 1.0
                ):
                    if poly.intersection(small).area > 0.75 * small.area:
                        contained += 1
                        if contained >= 2:
                            break
            if contained >= 2:
                continue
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
            if not c.get("fill") and c["top"] < 690 and not is_in_gross_area_box(c["x0"], c["top"], c["x1"], c["bottom"]):
                w, h = c["width"], c["height"]
                if len(c["pts"]) in (2, 3, 4) and 1.8 < w < 14.5 and 1.8 < h < 14.5 and abs(w - h) < 1.6:
                    cx = (c["x0"] + c["x1"]) / 2.0
                    cy = (c["top"] + c["bottom"]) / 2.0
                    door_arcs.append((cx, cy, max(w, h)))

        # 4. Reconstruct exact room IDs, sf labels, and annotations from page.chars!
        raw_tokens = split_touching_room_ids(extract_clean_tokens(p, gap_factor=0.48), fl)
        sf_words = [t for t in raw_tokens if re.match(r"^[\d,]+sf$", t["text"])]
        fl_pat = {
            "1": r"^1\d{2}[A-Z0-9]*(?:\.\d+)?$",
            "2": r"^2\d{2}[A-Z0-9]*(?:\.\d+)?$",
            "3": r"^3\d{2}[A-Z0-9]*(?:\.\d+)?$",
            "4": r"^4\d{2}[A-Z0-9]*(?:\.\d+)?$",
            "A": r"^A\d+[A-Z0-9]*$",
            "B": r"^B\d+[A-Z0-9]*$",
        }.get(fl, r"^[ABC]?\d+[A-Z0-9]*$")
        id_words = [t for t in raw_tokens if re.match(fl_pat, t["text"]) and not t["text"].endswith("sf")]
        note_words = [t for t in raw_tokens if not re.match(r"^[\d,]+sf$", t["text"]) and not re.match(fl_pat, t["text"])]

        ratios = []
        for poly in leaf_polys:
            in_sf = [t for t in sf_words if poly.contains(Point(t["x"], t["y"]))]
            if len(in_sf) == 1:
                sf = int(in_sf[0]["text"][:-2].replace(",", ""))
                if 35 <= sf <= 8000:
                    ratios.append(math.sqrt(sf / poly.area))
        ft_per_pt = float(np.median(ratios)) if ratios else 0.6667
        m_per_pt = ft_per_pt * 0.3048
        print(f"  leaf_polys={len(leaf_polys)}, id_words={len(id_words)}, sf_words={len(sf_words)}, door_arcs={len(door_arcs)}, ft/pt={ft_per_pt:.5f} (m/pt={m_per_pt:.5f})")

    # 5. Extract Type.pdf & Dept.pdf + per-floor Space Type legend + exact isotropic RANSAC registration!
    floor_type_legend = parse_type_legend(fl)
    type_union, type_by_color, type_id_toks, type_phrase_toks = extract_filled_polygons(type_path)
    with pdfplumber.open(dept_path) as dpdf:
        dept_legend, dept_max_x = parse_dept_legend(dpdf.pages[0])
    dept_union, dept_by_color, dept_id_toks, _ = extract_filled_polygons(dept_path, max_x=dept_max_x)

    base_union_raw = unary_union(leaf_polys) if leaf_polys else Polygon()
    bb = base_union_raw.bounds
    tb = type_union.bounds if not type_union.is_empty else bb
    db = dept_union.bounds if not dept_union.is_empty else bb

    base_id_map = {t["text"]: (t["x"], t["y"]) for t in id_words}
    t_s, t_ox, t_oy, t_inl, t_err = fit_isotropic_transform(base_id_map, type_id_toks, bb, tb)
    d_s, d_ox, d_oy, d_inl, d_err = fit_isotropic_transform(base_id_map, dept_id_toks, bb, db)
    print(f"  Isotropic Type->Base: s={t_s:.5f}, off=({t_ox:.2f},{t_oy:.2f}) [{t_inl} inliers, max_err={t_err:.2f}pt], legend_cols={len(floor_type_legend)}")
    print(f"  Isotropic Dept->Base: s={d_s:.5f}, off=({d_ox:.2f},{d_oy:.2f}) [{d_inl} inliers, max_err={d_err:.2f}pt], depts={len(dept_legend)}")

    def base_to_type_pt(x, y):
        return Point((x - t_ox) / t_s, (y - t_oy) / t_s)

    def base_to_dept_pt(x, y):
        return Point((x - d_ox) / d_s, (y - d_oy) / d_s)

    def map_type_poly_to_base(poly):
        def xform(coords):
            return [(x * t_s + t_ox, y * t_s + t_oy) for x, y in coords]
        ext = xform(poly.exterior.coords)
        holes = [xform(r.coords) for r in poly.interiors]
        return Polygon(ext, holes).buffer(0)

    # Map direct Space Type room text from Type.pdf into Base.pdf coordinates!
    mapped_type_labels = []
    for tok in type_phrase_toks:
        st = canonicalize_space_type_label(tok["text"])
        if st:
            mapped_type_labels.append((tok["x"] * t_s + t_ox, tok["y"] * t_s + t_oy, st, tok["text"]))

    # 6. Keep every genuine room/corridor/stair polygon (including uncolored Base corridors like 434C!)
    #    while rejecting unlabeled empty roof/courtyard wireframes, and recover missing corridors 1:1 from Type.pdf!
    recovered = []
    if not type_union.is_empty:
        t_geoms = list(type_union.geoms) if isinstance(type_union, MultiPolygon) else [type_union]
        mapped_t = unary_union([map_type_poly_to_base(g) for g in t_geoms if g.area > 3.0])
        mapped_t_buf = mapped_t.buffer(1.8)
        cleaned_leaves = []
        for lp in leaf_polys:
            has_id = any(lp.contains(Point(t["x"], t["y"])) for t in id_words)
            has_sf = any(lp.contains(Point(t["x"], t["y"])) for t in sf_words)
            has_updn = any(t["text"] in ("UP", "DN", "LIFT") and lp.contains(Point(t["x"], t["y"])) for t in note_words)
            inter_area = lp.intersection(mapped_t_buf).area
            # Keep if colored in Type.pdf OR explicitly labeled as a real space/stair on Base.pdf
            if inter_area >= 0.36 * lp.area or has_id or has_sf or (has_updn and lp.area * (ft_per_pt ** 2) < 950.0):
                cleaned_leaves.append(lp)
        print(f"  Filtered leaf_polys (preserving labeled stairs/corridors): {len(leaf_polys)} -> {len(cleaned_leaves)}")
        leaf_polys = cleaned_leaves
        base_union = unary_union(leaf_polys) if leaf_polys else Polygon()

        existing = base_union.buffer(0.85)
        missing = mapped_t.difference(existing)
        m_geoms = list(missing.geoms) if isinstance(missing, MultiPolygon) else ([missing] if not missing.is_empty else [])
        erode_pt = max(0.85, 1.35 / ft_per_pt)
        for g in m_geoms:
            g_clean = g.buffer(-erode_pt).buffer(erode_pt * 0.96)
            sub_g = list(g_clean.geoms) if isinstance(g_clean, MultiPolygon) else ([g_clean] if not g_clean.is_empty else [])
            for sg in sub_g:
                if sg.area * (ft_per_pt ** 2) >= 32.0:
                    recovered.append(sg)
        print(f"  Recovered {len(recovered)} missing corridor/interior spaces 1:1 from Type.pdf")
    else:
        base_union = base_union_raw

    all_room_polys = leaf_polys + recovered

    # 7. Build room records with exact IDs, Space Types, and Departments
    rooms = []
    used_ids = set()
    for idx, poly in enumerate(all_room_polys):
        poly = poly.simplify(0.30, preserve_topology=True)
        if isinstance(poly, MultiPolygon):
            poly = max(poly.geoms, key=lambda g: g.area)
        if poly.area * (ft_per_pt ** 2) < 14.0:
            continue

        rp = poly.representative_point()
        area_sf = max(15, round(poly.area * (ft_per_pt ** 2)))
        in_ids = [t for t in id_words if poly.contains(Point(t["x"], t["y"]))]
        room_id = None
        if in_ids:
            # For huge corridors (>3000 sf), only accept a contained ID if it isn't a tiny edge spill from an office
            unused_in = [t for t in in_ids if t["text"] not in used_ids]
            pool = unused_in if unused_in else in_ids
            pool.sort(key=lambda t: math.hypot(t["x"] - rp.x, t["y"] - rp.y))
            if area_sf < 3000 or poly.buffer(-1.5).contains(Point(pool[0]["x"], pool[0]["y"])):
                room_id = pool[0]["text"]
        elif area_sf < 450:
            near_ids = [
                (math.hypot(t["x"] - rp.x, t["y"] - rp.y), t["text"])
                for t in id_words
                if t["text"] not in used_ids
            ]
            near_ids.sort()
            if near_ids and near_ids[0][0] < 9.5:
                room_id = near_ids[0][1]

        # Classify spaceType:
        # For large spaces (> 550 sf), swatch color at representative_point is far cleaner than border text labels
        best_type = None
        tp = base_to_type_pt(rp.x, rp.y)
        swatch_type = None
        for col, u in type_by_color.items():
            if u.contains(tp):
                swatch_type = classify_color_with_legend(col, floor_type_legend)
                break
        if swatch_type is None:
            best_d = 3.5
            for col, u in type_by_color.items():
                d = u.distance(tp)
                if d < best_d:
                    best_d = d
                    swatch_type = classify_color_with_legend(col, floor_type_legend)

        in_tlabels = [st for lx, ly, st, _ in mapped_type_labels if poly.contains(Point(lx, ly))]
        if area_sf > 550 and swatch_type is not None:
            best_type = swatch_type
        elif in_tlabels:
            counts = defaultdict(int)
            for st in in_tlabels:
                counts[st] += 1
            best_type = max(counts.items(), key=lambda kv: kv[1])[0]
        else:
            best_type = swatch_type

        # Priority 3: Base.pdf room notes (e.g. Floor 3 Porter West penthouse annotations & UP/DN stairs)
        in_notes = [t["text"] for t in note_words if poly.contains(Point(t["x"], t["y"]))]
        if best_type is None:
            for nt in in_notes:
                st = canonicalize_space_type_label(nt)
                if st:
                    best_type = st
                    break

        if best_type is None:
            if any(nt in ("UP", "DN") for nt in in_notes) and area_sf < 600:
                best_type = "stairway"
            elif room_id and room_id.endswith("C") and area_sf >= 180:
                best_type = "corridor"
            else:
                best_type = "corridor" if area_sf > 750 else "office"

        # Architectural landmark overrides (stairs, grand auditoria, main corridors)
        if room_id in ("188", "288", "388", "488", "186A", "277", "275B", "A70", "A79", "B55", "116"):
            best_type = "stairway"
        elif room_id in ("100", "A51", "A53", "A35", "201") or (best_type == "classroom" and area_sf >= 1650):
            best_type = "auditorium"
        elif room_id in ("176", "275", "278", "A50", "A56", "434C", "436", "446", "455") or (area_sf > 3200 and best_type not in ("auditorium", "lab")):
            best_type = "corridor"

        if not room_id:
            prefix = "Hall" if best_type == "corridor" else ("Stair" if best_type == "stairway" else "Room")
            room_id = f"{fl}-{prefix}{idx}"
        elif room_id in used_ids:
            room_id = f"{room_id}_{idx}"
        used_ids.add(room_id)

        # Classify department from Dept.pdf
        dp = base_to_dept_pt(rp.x, rp.y)
        dept_name = "Baker–Porter Common"
        for col, u in dept_by_color.items():
            if u.contains(dp) or u.distance(dp) < 1.8:
                if col in dept_legend:
                    dept_name = dept_legend[col]
                    break
                best_c = min(dept_legend.keys(), key=lambda rc: sum((a - b) ** 2 for a, b in zip(col, rc)), default=None)
                if best_c and sum((a - b) ** 2 for a, b in zip(col, best_c)) < 0.04:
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
        "bounds_pt": base_union.bounds if not base_union.is_empty else bb,
    }


# Exact Hornbostel Wing-Grid CAD transformations to Floor 1 architectural feet:
# Derived directly from the 4 symmetric North Courtyard Wings (47.20 ft wide, 128.00 ft center-to-center)
# and load-bearing corridor walls across BP-{B,A,1,2,3,4}-ESIM-Base.pdf (< 0.20m cross-floor error).
_S2 = 128.0 / 196.05
_SA = 128.0 / 190.275
FLOOR_TO_F1_FEET = {
    "1": (2.0 / 3.0, 0.0, 0.0),
    "2": (_S2, 479.7333 - 723.55 * _S2, 161.2000 - 247.20 * _S2),
    "3": (2.0 / 3.0, -3.8 * (2.0 / 3.0), -1.3 * (2.0 / 3.0)),
    "4": (4.0 / 9.0, 479.7333 - 484.35 * (4.0 / 9.0), 161.2000 - 180.20 * (4.0 / 9.0)),
    "A": (_SA, 479.7333 - 706.40 * _SA, 147.9333 - 257.60 * _SA),
    "B": (1.0 / 3.0, 328.1333 - 517.90 * (1.0 / 3.0), 161.2000 - 98.80 * (1.0 / 3.0)),
}
F1_ORIGIN_X_FT = F1_ANCHOR_CX_PT * (2.0 / 3.0)
F1_ORIGIN_Y_FT = F1_ANCHOR_CY_PT * (2.0 / 3.0)


def align_floors_to_meters(floor_raws):
    """
    Align all 6 floors into a single unified real-world 3D meter coordinate system
    anchored on Floor 1's exact pinned origin using the Hornbostel Wing-Grid CAD constants:
      +X = East (Baker Hall Curved Entrance Rotunda)
      -X = West (Porter Hall / 219 Suite)
      +Z = South (Frew Street / Schenley Park)
      -Z = North (The Cut / Mall)
    """
    aligned = []
    for fr in floor_raws:
        fl = fr["fl_def"]["id"]
        s_ft, ox_ft, oy_ft = FLOOR_TO_F1_FEET[fl]

        def to_m(x_pt, y_pt):
            x_f1_ft = x_pt * s_ft + ox_ft
            y_f1_ft = y_pt * s_ft + oy_ft
            xm = (x_f1_ft - F1_ORIGIN_X_FT) * 0.3048 * EXPAND_XZ
            zm = (y_f1_ft - F1_ORIGIN_Y_FT) * 0.3048 * EXPAND_XZ
            return (round(xm, 3), round(zm, 3))

        m_rooms = []
        for r in fr["rooms"]:
            poly_pt = r["poly_pt"]
            ext = [to_m(x, y) for x, y in poly_pt.exterior.coords]
            holes = [[to_m(x, y) for x, y in ring.coords] for ring in poly_pt.interiors]
            poly_m = Polygon(ext, holes).buffer(0)
            raw_geoms = list(poly_m.geoms) if isinstance(poly_m, MultiPolygon) else [poly_m]
            # Split any donut polygon (corridor wrapping an inner room like 145C / 345J / 455J)
            # into hole-free simple polygons so building.js ShapeGeometry never fills over inner rooms
            # and inner corridor walls get full doorway pairing!
            simple_geoms = []
            q_geoms = deque(raw_geoms)
            while q_geoms:
                g = q_geoms.popleft()
                if g.area < 1.2:
                    continue
                if len(g.interiors) == 0:
                    simple_geoms.append(g)
                else:
                    hole_pt = Polygon(g.interiors[0].coords).representative_point()
                    gb = g.bounds
                    cut = LineString([(gb[0] - 1.0, hole_pt.y), (gb[2] + 1.0, hole_pt.y)])
                    parts = shapely_split(g, cut)
                    for part in parts.geoms:
                        if isinstance(part, Polygon) and part.area >= 1.2:
                            q_geoms.append(part)

            simple_geoms.sort(key=lambda g: -g.area)
            for sub_idx, g in enumerate(simple_geoms):
                if not g.exterior.is_ccw:
                    g = Polygon(list(reversed(g.exterior.coords)))
                rp = g.representative_point()
                rid = r["id"] if sub_idx == 0 else f"{r['id']}_s{sub_idx}"
                sub_sf = max(15, round(r["areaSqFt"] * (g.area / max(1e-6, poly_m.area))))
                m_rooms.append({
                    "id": rid,
                    "poly": g,
                    "areaSqFt": sub_sf,
                    "spaceType": r["spaceType"],
                    "dept": r["dept"],
                    "center": [round(rp.x, 2), round(rp.y, 2)],
                    "is219Suite": (fl == "2" and (r["id"].startswith("219") or r["id"] == "278")),
                })

        scale_m = s_ft * 0.3048 * EXPAND_XZ
        m_doors = [(to_m(x, y)[0], to_m(x, y)[1], round(rad * scale_m, 2)) for x, y, rad in fr["door_arcs_pt"]]
        xs = [p[0] for r in m_rooms for p in r["poly"].exterior.coords]
        zs = [p[1] for r in m_rooms for p in r["poly"].exterior.coords]
        print(f"  Aligned Floor {fl}: {len(m_rooms)} rooms, X=[{min(xs):.1f}, {max(xs):.1f}]m, Z=[{min(zs):.1f}, {max(zs):.1f}]m")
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
      - Match CAD door arcs across thick Hornbostel masonry walls
      - Simulate building.js's EXACT two-sided findPartnerOpening rules to guarantee
        100% runtime 3D walkability within every physical architectural wing!
    """
    fl = fl_data["fl_def"]["id"]
    rooms = fl_data["rooms"]
    door_arcs = fl_data["door_arcs"]

    u_raw = unary_union([r["poly"].buffer(2.20) for r in rooms]).buffer(-1.40)
    u_geoms = list(u_raw.geoms) if isinstance(u_raw, MultiPolygon) else ([u_raw] if not u_raw.is_empty else [])
    building_hull = unary_union([
        Polygon(g.exterior, [ring for ring in g.interiors if Polygon(ring).area >= 160.0])
        for g in u_geoms
    ]) if u_geoms else Polygon()
    room_bboxes = [r["poly"].bounds for r in rooms]

    def find_room_across_wall(mx, mz, nx, nz, exclude_idx):
        best_i = None
        best_d = 1.35
        for probe in (0.42, 0.88, 1.32):
            px, pz = mx + nx * probe, mz + nz * probe
            pt = Point(px, pz)
            for i, r in enumerate(rooms):
                if i == exclude_idx:
                    continue
                b = room_bboxes[i]
                if px < b[0] - 0.6 or px > b[2] + 0.6 or pz < b[1] - 0.6 or pz > b[3] + 0.6:
                    continue
                if r["poly"].contains(pt):
                    return i
        # Fallback distance from 0.55m probe
        px, pz = mx + nx * 0.55, mz + nz * 0.55
        pt = Point(px, pz)
        for i, r in enumerate(rooms):
            if i == exclude_idx:
                continue
            b = room_bboxes[i]
            if px < b[0] - 1.4 or px > b[2] + 1.4 or pz < b[1] - 1.4 or pz > b[3] + 1.4:
                continue
            d = r["poly"].distance(pt)
            if d < best_d:
                best_d = d
                best_i = i
        return best_i

    room_edges = []
    pair_shared_edges = defaultdict(list)

    for i, r in enumerate(rooms):
        rings = [list(r["poly"].exterior.coords)] + [list(hr.coords) for hr in r["poly"].interiors]
        edges = []
        for coords in rings:
            for k in range(len(coords) - 1):
                x1, z1 = coords[k]
                x2, z2 = coords[k + 1]
                dx, dz = x2 - x1, z2 - z1
                length = math.hypot(dx, dz)
                if length < 0.12:
                    continue
                nx, nz = dz / length, -dx / length
                mx, mz = (x1 + x2) * 0.5, (z1 + z2) * 0.5

                if r["poly"].contains(Point(mx + nx * 0.15, mz + nz * 0.15)) and not r["poly"].contains(Point(mx - nx * 0.15, mz - nz * 0.15)):
                    nx, nz = -nx, -nz

                q_far = Point(mx + nx * 1.85, mz + nz * 1.85)
                neighbor = find_room_across_wall(mx, mz, nx, nz, i)
                is_baker_portal = (fl == "1" and mx > 151.0 and abs(mz - (-2.3)) < 6.0)
                if neighbor is not None:
                    is_ext = False
                elif is_baker_portal:
                    is_ext = True
                elif building_hull.contains(q_far):
                    is_ext = False
                else:
                    ray = LineString([(mx + nx * 0.18, mz + nz * 0.18), (mx + nx * 5.2, mz + nz * 5.2)])
                    rb = ray.bounds
                    hit_room = any(
                        rj != i
                        and not (rb[2] < room_bboxes[rj][0] or rb[0] > room_bboxes[rj][2] or rb[3] < room_bboxes[rj][1] or rb[1] > room_bboxes[rj][3])
                        and ray.intersects(rooms[rj]["poly"])
                        for rj in range(len(rooms))
                    )
                    is_ext = not hit_room

                edge_line = LineString([(x1, z1), (x2, z2)])
                openings = []
                if neighbor is not None and length >= 0.85:
                    if r["is219Suite"] and rooms[neighbor]["is219Suite"] and length >= 1.5:
                        openings.append({
                            "t": 0.5,
                            "width": round(min(length - 0.35, 3.2), 2),
                            "kind": "orb_arch",
                        })
                    elif r["spaceType"] == "corridor" and rooms[neighbor]["spaceType"] == "corridor" and length >= 1.25:
                        openings.append({
                            "t": 0.5,
                            "width": round(min(length - 0.24, 3.0), 2),
                            "kind": "arch",
                        })
                    else:
                        for ax, az, _ in door_arcs:
                            pt_a = Point(ax, az)
                            if edge_line.distance(pt_a) < 1.25:
                                proj = edge_line.project(pt_a)
                                t = 0.5 if length < 1.45 else max(0.18, min(0.82, proj / length))
                                if all(abs(t - o["t"]) * length > 1.25 for o in openings):
                                    openings.append({
                                        "t": round(t, 3),
                                        "width": round(min(1.70, max(0.82, length - 0.12)), 2),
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
                if neighbor is not None and length >= 0.85:
                    key = (min(i, neighbor), max(i, neighbor))
                    pair_shared_edges[key].append((i, len(edges) - 1, length, mx, mz))
        room_edges.append(edges)

    def punch_pair_opening(i, j, mx, mz, kind="door", width=1.50):
        """Punch mutually-aligned, building.js-compatible openings on the closest opposing edges of room i and j."""
        pt_m = Point(mx, mz)
        best_pair = None
        best_score = 999.0
        for ei in room_edges[i]:
            if ei["len"] < 0.76:
                continue
            li = LineString([(ei["x1"], ei["z1"]), (ei["x2"], ei["z2"])])
            di = li.distance(pt_m)
            if di > 2.30:
                continue
            for ej in room_edges[j]:
                if ej["len"] < 0.76:
                    continue
                lj = LineString([(ej["x1"], ej["z1"]), (ej["x2"], ej["z2"])])
                dj = lj.distance(pt_m)
                if dj > 2.30:
                    continue
                lij_d = li.distance(lj)
                if lij_d > 2.35:
                    continue
                # Must oppose each other across the shared wall
                ndot = ei["nx"] * ej["nx"] + ei["nz"] * ej["nz"]
                if ndot > -0.25:
                    continue
                # If either was marked exterior only because of a corner step (< 1.1m apart), allow converting to interior!
                if (ei["exterior"] or ej["exterior"]) and lij_d > 1.15:
                    continue
                nb_bonus = (-0.4 if ei["neighbor"] == j else 0.0) + (-0.4 if ej["neighbor"] == i else 0.0)
                score = di + dj + lij_d + nb_bonus
                if score < best_score:
                    best_score = score
                    best_pair = (ei, li, ej, lj)

        if best_pair is None:
            return False

        ei, li, ej, lj = best_pair
        # Center opening on the midpoint of closest approach between li and lj near pt_m
        pi = li.interpolate(max(0.16 * ei["len"], min(0.84 * ei["len"], li.project(pt_m))))
        pj = lj.interpolate(max(0.16 * ej["len"], min(0.84 * ej["len"], lj.project(pi))))
        pi = li.interpolate(max(0.16 * ei["len"], min(0.84 * ei["len"], li.project(pj))))
        cmx, cmz = (pi.x + pj.x) * 0.5, (pi.y + pj.y) * 0.5
        cpt = Point(cmx, cmz)

        for best_e, line, other_idx in ((ei, li, j), (ej, lj, i)):
            best_e["exterior"] = False
            if best_e["neighbor"] is None:
                best_e["neighbor"] = other_idx
            t = 0.5 if best_e["len"] < 1.45 else max(0.20, min(0.80, line.project(cpt) / best_e["len"]))
            eff_w = round(max(0.75, min(width, best_e["len"] - 0.08)), 2)
            near_ops = [o for o in best_e["openings"] if abs(t - o["t"]) * best_e["len"] <= 1.05]
            if near_ops:
                near_ops[0]["t"] = round(t, 3)
                near_ops[0]["width"] = max(near_ops[0]["width"], eff_w)
            else:
                best_e["openings"].append({
                    "t": round(t, 3),
                    "width": eff_w,
                    "kind": kind,
                })
        return True

    # Synchronize all initial CAD door-arc openings across wall pairs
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

    # Exact simulation of building.js's two-sided findPartnerOpening so ZERO rooms get sealed in 3D!
    def build_runtime_3d_adj():
        all_ops = []
        for ri, edges in enumerate(room_edges):
            for e in edges:
                if e["exterior"] or not e["openings"] or e["len"] < 0.01:
                    continue
                edx = (e["x2"] - e["x1"]) / e["len"]
                edz = (e["z2"] - e["z1"]) / e["len"]
                for op in e["openings"]:
                    hw = min(op["width"] * 0.5, e["len"] * 0.46)
                    os_ = max(0.02, op["t"] * e["len"] - hw)
                    oe_ = min(e["len"] - 0.02, op["t"] * e["len"] + hw)
                    if oe_ - os_ < 0.65:
                        continue
                    ms = (os_ + oe_) * 0.5
                    all_ops.append((ri, e["x1"] + edx * ms, e["z1"] + edz * ms, oe_ - os_, e["nx"], e["nz"]))

        partner_of = {}
        for idx_a, (ri, mx, mz, w, nx, nz) in enumerate(all_ops):
            best_b = None
            best_d = 2.45
            for idx_b, (rj, px, pz, pw, pnx, pnz) in enumerate(all_ops):
                if rj == ri:
                    continue
                d = math.hypot(px - mx, pz - mz)
                if d >= best_d:
                    continue
                if (px - mx) * nx + (pz - mz) * nz < -0.35:
                    continue
                best_d = d
                best_b = idx_b
            if best_b is not None:
                partner_of[idx_a] = best_b

        adj = defaultdict(set)
        for ri, r in enumerate(rooms):
            for e in room_edges[ri]:
                nb = e["neighbor"]
                if nb is not None and r["is219Suite"] and rooms[nb]["is219Suite"]:
                    adj[ri].add(nb)
                    adj[nb].add(ri)
        for idx_a, idx_b in partner_of.items():
            # Require BOTH sides to stay open in building.js!
            if idx_b in partner_of:
                ri = all_ops[idx_a][0]
                rj = all_ops[idx_b][0]
                adj[ri].add(rj)
                adj[rj].add(ri)
        return adj

    # Group rooms into physical contiguous building wings (distance < 2.35m) so separate rooftop
    # pavilions (Floor 3 Porter West 319 wing; Floor 4 West & East Attics) never bridge empty air,
    # while EVERY room inside each physical wing is 100% 3D-walkable!
    phys_adj = defaultdict(set)
    for i in range(len(rooms)):
        bi = room_bboxes[i]
        for j in range(i + 1, len(rooms)):
            bj = room_bboxes[j]
            if bi[2] + 2.4 < bj[0] or bj[2] + 2.4 < bi[0] or bi[3] + 2.4 < bj[1] or bj[3] + 2.4 < bi[1]:
                continue
            if rooms[i]["poly"].distance(rooms[j]["poly"]) < 2.35:
                phys_adj[i].add(j)
                phys_adj[j].add(i)

    wings = []
    seen_wing = set()
    for start in range(len(rooms)):
        if start in seen_wing:
            continue
        comp = set([start])
        q = deque([start])
        seen_wing.add(start)
        while q:
            u = q.popleft()
            for v in phys_adj[u]:
                if v not in seen_wing:
                    seen_wing.add(v)
                    comp.add(v)
                    q.append(v)
        wings.append(sorted(comp))

    added_links = 0
    tried_pairs = set()
    for wing in wings:
        wing_set = set(wing)
        root = max(
            wing,
            key=lambda i: (500.0 if rooms[i]["spaceType"] == "corridor" else 0.0) + rooms[i]["poly"].area,
        )
        for _ in range(len(wing) * 3):
            adj = build_runtime_3d_adj()
            visited = set([root])
            q = deque([root])
            while q:
                u = q.popleft()
                for v in adj[u]:
                    if v in wing_set and v not in visited:
                        visited.add(v)
                        q.append(v)
            if len(visited) == len(wing):
                break

            best_cand = None
            for (a, b), elist in pair_shared_edges.items():
                if a not in wing_set or b not in wing_set or (a, b) in tried_pairs:
                    continue
                if (a in visited) == (b in visited):
                    continue
                v_node = a if a in visited else b
                is_corr = 1 if rooms[v_node]["spaceType"] == "corridor" else 0
                best_e = max(elist, key=lambda item: item[2])
                score = is_corr * 100.0 + best_e[2]
                if best_cand is None or score > best_cand[0]:
                    best_cand = (score, a, b, best_e[3], best_e[4])

            if best_cand is not None:
                _, a, b, mx, mz = best_cand
                tried_pairs.add((min(a, b), max(a, b)))
                kind = "arch" if (rooms[a]["spaceType"] == "corridor" and rooms[b]["spaceType"] == "corridor") else "door"
                if punch_pair_opening(a, b, mx, mz, kind=kind, width=1.60):
                    added_links += 1
            else:
                best_near = None
                for u in wing:
                    if u in visited:
                        continue
                    for v in visited:
                        pk = (min(u, v), max(u, v))
                        if pk in tried_pairs:
                            continue
                        d = rooms[u]["poly"].distance(rooms[v]["poly"])
                        if d < 2.35:
                            corr_bonus = -0.6 if rooms[v]["spaceType"] == "corridor" else 0.0
                            sc = d + corr_bonus
                            if best_near is None or sc < best_near[0]:
                                best_near = (sc, u, v)
                if best_near is None:
                    break
                _, u, v = best_near
                tried_pairs.add((min(u, v), max(u, v)))
                # Midpoint between nearest boundary points of u and v
                pu = rooms[u]["poly"].exterior.interpolate(rooms[u]["poly"].exterior.project(rooms[v]["poly"].representative_point()))
                pv = rooms[v]["poly"].exterior.interpolate(rooms[v]["poly"].exterior.project(pu))
                mx, mz = (pu.x + pv.x) * 0.5, (pu.y + pv.y) * 0.5
                kind = "arch" if (rooms[u]["spaceType"] == "corridor" and rooms[v]["spaceType"] == "corridor") else "door"
                if punch_pair_opening(u, v, mx, mz, kind=kind, width=1.55):
                    added_links += 1

    # Final runtime 3D connectivity verification across wings
    adj = build_runtime_3d_adj()
    wing_stats = []
    total_reach = 0
    for wing in wings:
        wing_set = set(wing)
        root = max(wing, key=lambda i: (500.0 if rooms[i]["spaceType"] == "corridor" else 0.0) + rooms[i]["poly"].area)
        vis = set([root])
        q = deque([root])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if v in wing_set and v not in vis:
                    vis.add(v)
                    q.append(v)
        total_reach += len(vis)
        wing_stats.append(f"{len(vis)}/{len(wing)}")

    ext_count = sum(1 for edges in room_edges for e in edges if e["exterior"])
    open_count = sum(len(e["openings"]) for edges in room_edges for e in edges)
    print(f"  Floor {fl}: {len(rooms)} rooms across {len(wings)} wing(s) [{', '.join(wing_stats)} 3D-walkable] (+{added_links} auto-doors), {ext_count} ext edges, {open_count // 2} doorways")

    out_rooms = []
    for i, r in enumerate(rooms):
        pts = [[round(x, 3), round(z, 3)] for x, z in list(r["poly"].exterior.coords)[:-1]]
        holes = [
            [[round(x, 3), round(z, 3)] for x, z in list(hr.coords)[:-1]]
            for hr in r["poly"].interiors
            if len(hr.coords) >= 4
        ]
        rec = {
            "id": r["id"],
            "spaceType": r["spaceType"],
            "dept": r["dept"],
            "areaSqFt": r["areaSqFt"],
            "center": r["center"],
            "is219Suite": r["is219Suite"],
            "polygon": pts,
            "edges": room_edges[i],
        }
        if holes:
            rec["holes"] = holes
        out_rooms.append(rec)
    return out_rooms


def render_debug_png(fl, out_rooms, spawn=None, orb=None, stairs=None, lifts=None):
    all_x = [p[0] for r in out_rooms for p in r["polygon"]]
    all_z = [p[1] for r in out_rooms for p in r["polygon"]]
    minx, maxx = min(all_x) - 4, max(all_x) + 4
    minz, maxz = min(all_z) - 4, max(all_z) + 4
    scale = 10.0
    W = int((maxx - minx) * scale)
    H = int((maxz - minz) * scale)
    img = Image.new("RGB", (max(400, W), max(300, H)), (14, 16, 24))
    dr = ImageDraw.Draw(img)

    def px(x, z):
        return ((x - minx) * scale, (z - minz) * scale)

    fill_map = {
        "corridor": (74, 68, 56),
        "office": (46, 40, 36),
        "classroom": (56, 44, 68),
        "lab": (34, 54, 70),
        "stairway": (96, 70, 38),
        "auditorium": (76, 40, 46),
        "mechanical": (64, 58, 28),
        "restroom": (40, 56, 54),
        "lounge": (44, 64, 44),
        "study": (42, 48, 68),
        "conference": (66, 50, 36),
    }

    for r in out_rooms:
        col = (105, 80, 24) if r["is219Suite"] else fill_map.get(r["spaceType"], (45, 42, 40))
        pts = [px(x, z) for x, z in r["polygon"]]
        if len(pts) >= 3:
            dr.polygon(pts, fill=col)

    for r in out_rooms:
        for e in r["edges"]:
            p1 = px(e["x1"], e["z1"])
            p2 = px(e["x2"], e["z2"])
            if e["exterior"]:
                dr.line([p1, p2], fill=(90, 210, 255), width=2)
            else:
                dr.line([p1, p2], fill=(160, 145, 120), width=1)
            for o in e["openings"]:
                ox = e["x1"] + (e["x2"] - e["x1"]) * o["t"]
                oz = e["z1"] + (e["z2"] - e["z1"]) * o["t"]
                cx, cz = px(ox, oz)
                c = (255, 220, 60) if o["kind"] == "orb_arch" else (80, 255, 130)
                dr.ellipse((cx - 2, cz - 2, cx + 2, cz + 2), fill=c)

    if stairs:
        for st in stairs:
            for ld in st["landings"]:
                if ld["floor"] == fl:
                    sx, sz = px(ld["x"], ld["z"])
                    dr.rectangle((sx - 6, sz - 6, sx + 6, sz + 6), fill=(255, 165, 45), outline=(255, 255, 255), width=2)
    if lifts:
        for lf in lifts:
            for s in lf["stops"]:
                if s["floor"] == fl:
                    lx, lz = px(s["x"], s["z"])
                    dr.ellipse((lx - 6, lz - 6, lx + 6, lz + 6), fill=(70, 245, 150), outline=(255, 255, 255), width=2)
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

        if fd["id"] == "1":
            corrs = [r for r in out_rooms if r["spaceType"] == "corridor"]
            best_pt = None
            for r in corrs:
                for x, z in r["polygon"]:
                    if abs(z) < 12.0:
                        if best_pt is None or x > best_pt[0]:
                            best_pt = (x, z, r)
            if best_pt:
                poly = Polygon(best_pt[2]["polygon"])
                cand_x = best_pt[0] - 2.8
                cand_z = best_pt[1]
                chosen = None
                for dz in [0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5, 2.0, -2.0]:
                    for dx in [0, -1.0, -2.0, -3.0, 0.5]:
                        pt = Point(cand_x + dx, cand_z + dz)
                        if poly.contains(pt) and poly.exterior.distance(pt) >= 0.55:
                            chosen = (round(cand_x + dx, 2), round(cand_z + dz, 2))
                            break
                    if chosen:
                        break
                if not chosen:
                    chosen = tuple(best_pt[2]["center"])
                spawn_point = {"floor": "1", "x": chosen[0], "z": chosen[1], "yaw": math.pi / 2.0}
                print(f"  >>> BAKER GROUND FLOOR ENTRANCE SPAWN: {spawn_point}")

        if fd["id"] == "2":
            suite_rooms = [r for r in out_rooms if r["is219Suite"]]
            if suite_rooms:
                r278 = next((r for r in suite_rooms if r["id"] == "278"), suite_rooms[0])
                xs = [r["center"][0] for r in suite_rooms]
                zs = [r["center"][1] for r in suite_rooms]
                cx = round(sum(xs) / len(xs), 2)
                cz = round(sum(zs) / len(zs), 2)
                p278 = Polygon(r278["polygon"])
                if not p278.contains(Point(cx, cz)):
                    cx, cz = r278["center"]
                orb_point = {"floor": "2", "x": cx, "z": cz, "roomCount": len(suite_rooms)}
                print(f"  >>> 219 SUITE MASSIVE GLOWING ORB: {orb_point}")

        world_floors.append({
            "id": fd["id"],
            "name": fd["name"],
            "index": fd["index"],
            "baseY": fd["y"],
            "rooms": out_rooms,
        })

    # Ensure key stairwells & grand corridors carry their canonical CMU room IDs
    for fl_obj in world_floors:
        fl_id = fl_obj["id"]
        existing_ids = {rm["id"] for rm in fl_obj["rooms"]}
        for r in fl_obj["rooms"]:
            cx, cz = r["center"]
            if fl_id == "1" and 124 < cx < 136 and 2 < cz < 11 and 220 < r["areaSqFt"] < 600 and "188" not in existing_ids:
                r["id"] = "188"
                r["spaceType"] = "stairway"
                existing_ids.add("188")
            elif fl_id == "1" and -84 < cx < -70 and 1 < cz < 8 and 220 < r["areaSqFt"] < 550 and "116" not in existing_ids:
                r["id"] = "116"
                r["spaceType"] = "stairway"
                existing_ids.add("116")
            elif fl_id == "1" and r["spaceType"] == "corridor" and r["areaSqFt"] > 5000 and "176" not in existing_ids:
                r["id"] = "176"
                existing_ids.add("176")
            elif fl_id == "2" and r["spaceType"] == "corridor" and r["areaSqFt"] > 5000 and "275" not in existing_ids:
                r["id"] = "275"
                existing_ids.add("275")

    def safe_interior_point(poly, target_x, target_z, min_wall_clear=0.60):
        """
        Return (x, z) guaranteed strictly INSIDE poly with >= min_wall_clear clearance from walls!
        Never evaluates poly.exterior directly so rounding can NEVER push a landing outside the building!
        """
        for inset in (1.05, 0.72, 0.48):
            eroded = poly.buffer(-inset)
            if not eroded.is_empty and eroded.area > 0.05:
                geoms = list(eroded.geoms) if isinstance(eroded, MultiPolygon) else [eroded]
                best_pt = None
                best_d = 1e9
                tpt = Point(target_x, target_z)
                for g in geoms:
                    if g.contains(tpt):
                        cand = tpt
                    else:
                        cand = g.exterior.interpolate(g.exterior.project(tpt))
                    # Verify rounded coordinate remains safely inside original poly!
                    rx, rz = round(cand.x, 2), round(cand.y, 2)
                    rpt = Point(rx, rz)
                    if poly.contains(rpt) and poly.exterior.distance(rpt) >= min(min_wall_clear, inset * 0.85):
                        d = math.hypot(rx - target_x, rz - target_z)
                        if d < best_d:
                            best_d = d
                            best_pt = (rx, rz)
                if best_pt is not None:
                    return best_pt
        rp = poly.representative_point()
        rx, rz = round(rp.x, 2), round(rp.y, 2)
        if poly.contains(Point(rx, rz)) and poly.exterior.distance(Point(rx, rz)) >= 0.32:
            return (rx, rz)
        return None

    def nearest_landing(fl_id, target_x, target_z, prefer_room_ids=None, max_dist=36.0, allow_lobby_fallback=False, exclude_pts=None):
        fl_obj = next((f for f in world_floors if f["id"] == fl_id), None)
        if not fl_obj:
            return None
        exclude_pts = exclude_pts or []
        if prefer_room_ids:
            for pid in prefer_room_ids:
                r = next((rm for rm in fl_obj["rooms"] if rm["id"] == pid), None)
                if r:
                    poly = Polygon(r["polygon"])
                    pt = safe_interior_point(poly, target_x, target_z, min_wall_clear=0.45)
                    if pt and math.hypot(pt[0] - target_x, pt[1] - target_z) < max_dist:
                        if all(math.hypot(pt[0] - ox, pt[1] - oz) >= 2.2 for ox, oz in exclude_pts):
                            return {"floor": fl_id, "x": pt[0], "z": pt[1], "roomId": r["id"]}

        type_tiers = [("corridor", "stairway")]
        if allow_lobby_fallback:
            type_tiers.append(("lounge", "study", "office", "classroom"))

        for allowed_types in type_tiers:
            best = None
            for r in fl_obj["rooms"]:
                if r["spaceType"] not in allowed_types:
                    continue
                poly = Polygon(r["polygon"])
                pt = safe_interior_point(poly, target_x, target_z)
                if not pt:
                    continue
                if any(math.hypot(pt[0] - ox, pt[1] - oz) < 2.2 for ox, oz in exclude_pts):
                    continue
                d = math.hypot(pt[0] - target_x, pt[1] - target_z)
                if best is None or d < best[0]:
                    best = (d, pt[0], pt[1], r["id"])
            if best and best[0] < max_dist:
                return {"floor": fl_id, "x": best[1], "z": best[2], "roomId": best[3]}
        return None

    orb_x = orb_point["x"] if orb_point else -116.0
    orb_z = orb_point["z"] if orb_point else -2.2
    sp_x = spawn_point["x"] if spawn_point else 152.3
    sp_z = spawn_point["z"] if spawn_point else -4.5

    stair_defs = [
        {
            "id": "baker_guastavino",
            "name": "Baker Grand Staircase (Room 188)",
            "style": "curved",
            "yaw": 0.0,
            "floors": [
                ("A", 129.0, 2.5, ["A70", "A79"], False),
                ("1", 130.0, 5.9, ["188"], False),
                ("2", 130.0, 4.5, ["288"], False),
                ("3", 114.0, -3.2, ["388"], False),
            ],
        },
        {
            "id": "baker_north_stair",
            "name": "Baker East Attic Stairwell (186A / 488)",
            "style": "straight",
            "yaw": 0.0,
            "floors": [
                ("1", 99.0, -8.5, ["186A"], False),
                ("2", 99.0, -6.0, [], False),
                ("3", 100.0, -5.5, [], False),
                ("4", 100.0, -10.5, ["488", "446"], False),
            ],
        },
        {
            "id": "psych_wing_stair",
            "name": "Baker Central Stairwell (136 / 336 / 436)",
            "style": "straight",
            "yaw": 0.0,
            "floors": [
                ("A", 35.5, 4.0, [], False),
                ("1", 34.5, 1.5, [], False),
                ("2", 34.5, -2.5, [], False),
                ("3", 36.5, -4.5, ["336"], False),
                ("4", 22.5, -1.0, ["436"], False),
            ],
        },
        {
            "id": "central_stair",
            "name": "Central Spine Stairwell (B56 / 132 / 434C)",
            "style": "straight",
            "yaw": 0.0,
            "floors": [
                ("B", -10.5, -3.5, ["B47", "B56", "B55"], False),
                ("A", -2.0, -3.5, [], False),
                ("1", 2.2, 8.5, ["132T"], False),
                ("2", 2.2, 8.5, ["232R"], False),
                ("3", -2.0, 2.0, [], False),
                ("4", 8.4, 1.3, ["434C"], False),
            ],
        },
        {
            "id": "porter_west_stair",
            "name": "Porter West Stairwell (116 / 277)",
            "style": "straight",
            "yaw": math.pi * 0.5,
            "floors": [
                ("A", -82.0, -2.0, ["A17D", "A27"], False),
                ("1", -77.2, 5.0, ["116"], False),
                ("2", -76.3, 2.5, ["277"], False),
            ],
        },
        {
            "id": "suite219_stair",
            "name": "Porter Far-West Stair (219 & 319 Suites)",
            "style": "straight",
            "yaw": math.pi * 0.5,
            "floors": [
                ("1", orb_x + 20.5, orb_z - 1.5, [], False),
                ("2", orb_x + 20.5, orb_z - 1.5, ["275B"], False),
                ("3", orb_x + 15.0, orb_z - 1.5, [], True),
            ],
        },
        {
            "id": "porter_south_stair",
            "name": "Porter South Balcony Stair (102 / 200)",
            "style": "straight",
            "yaw": 0.0,
            "floors": [
                ("1", -112.0, 22.0, [], False),
                ("2", -125.0, 25.0, ["200", "202", "203"], True),
            ],
        },
    ]

    used_landings = defaultdict(list)
    stairs = []
    for sd in stair_defs:
        landings = []
        for fl_id, tx, tz, prefs, allow_fb in sd["floors"]:
            pt = nearest_landing(
                fl_id, tx, tz, prefer_room_ids=prefs, max_dist=36.0,
                allow_lobby_fallback=allow_fb, exclude_pts=used_landings[fl_id],
            )
            if pt:
                landings.append(pt)
                used_landings[fl_id].append((pt["x"], pt["z"]))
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
        ("Baker East Lift", "baker_east", 106.0, -3.5, [("A", False), ("1", False), ("2", False), ("3", False), ("4", False)]),
        ("Central Spine Lift", "central", -8.0, -3.5, [("B", False), ("A", False), ("1", False), ("2", False), ("3", False), ("4", False)]),
        ("Porter West Lift (219 Suite)", "porter_west", orb_x + 22.0, orb_z, [("A", False), ("1", False), ("2", False), ("3", True)]),
    ]

    lifts = []
    for name, sid, tx, tz, fl_specs in shaft_defs:
        stops = []
        for fl_id, allow_fb in fl_specs:
            pt = nearest_landing(
                fl_id, tx, tz, max_dist=36.0,
                allow_lobby_fallback=allow_fb, exclude_pts=used_landings[fl_id],
            )
            if pt:
                stops.append(pt)
                used_landings[fl_id].append((pt["x"], pt["z"]))
        if len(stops) >= 2:
            lifts.append({"id": sid, "name": name, "stops": stops})
            print(f"  Lift '{name}': {len(stops)} stops -> {[s['floor'] + ':' + s['roomId'] + '@' + str((s['x'], s['z'])) for s in stops]}")

    for fl_obj in world_floors:
        fid = fl_obj["id"]
        sp = (spawn_point["x"], spawn_point["z"]) if (fid == "1" and spawn_point) else None
        ob = (orb_point["x"], orb_point["z"]) if (fid == "2" and orb_point) else None
        render_debug_png(fid, fl_obj["rooms"], spawn=sp, orb=ob, stairs=stairs, lifts=lifts)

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
