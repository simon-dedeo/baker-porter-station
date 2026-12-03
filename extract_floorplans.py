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
    sc = re.sub(r"\s+", "", s)
    if "publiccorridor" in sc or "corridor" in sc or "w06" in sc:
        return "corridor"
    if "stair" in sc or "w07" in sc:
        return "stairway"
    if "restroom" in sc or "publicrest" in sc or "x03" in sc:
        return "restroom"
    if "foodfacility" in sc or "food" in sc or "merchandis" in sc or "kitchenette" in sc or re.search(r"\b(630|635|660)\b", s):
        return "food"
    if "janitor" in sc or "custodial" in sc or "storage" in sc or "x01" in sc or "x02" in sc or re.search(r"\b(730|780)\b", s):
        return "utility"
    if "utility/mechanical" in sc or "mechanical" in sc or "mechroom" in sc or "shopservice" in sc or "y04" in sc or "725" in s:
        return "mechanical"
    if "telecommunications" in sc or "centralcomputer" in sc or re.search(r"\b(710|715)\b", s):
        return "telecom"
    if "laboratory" in sc or "testingroom" in sc or re.search(r"\b(210|215|225|250|255|860)\b", s):
        return "lab"
    if "classroom" in sc or re.search(r"\b(110|115)\b", s):
        return "classroom"
    if "conference" in sc or re.search(r"\b350\b", s):
        return "conference"
    if "meeting" in sc or re.search(r"\b680\b", s):
        return "meeting"
    if "lounge" in sc or re.search(r"\b(650|655)\b", s):
        return "lounge"
    if "study" in sc or "cluster" in sc or "openstack" in sc or re.search(r"\b(410|430|455)\b", s):
        return "study"
    if "office" in sc or "controlroom" in sc or "copy/print" in sc or re.search(r"\b(310|315)\b", s):
        return "office"
    return None


DEPT_CODE_MAP = {
    "100000": "Office of the Provost",
    "100027": "Vice Provost for Enrollment Management",
    "112200": "Network Operations",
    "112300": "Telecommunications",
    "112500": "Communications Cabling Infrastructure",
    "113000": "Cluster Support Services",
    "210100": "Architecture",
    "210300": "School of Design",
    "220310": "Civil & Environmental Engineering",
    "220410": "Electrical & Computer Engineering",
    "220700": "Mechanical Engineering",
    "240000": "Dietrich College Dean's Office",
    "240300": "CMU Press",
    "240400": "Neuroscience Institute",
    "240500": "English",
    "240600": "History",
    "240700": "Languages, Cultures & Applied Linguistics",
    "240800": "Philosophy",
    "240900": "Psychology",
    "241000": "Social & Decision Sciences",
    "241100": "Statistics & Data Science",
    "530300": "FMS Operations – Maintenance",
    "530320": "FMS Operations – Custodial",
    "740200": "University Registrar's Office",
    "750400": "Independent Vendors",
    "910525": "Business Administration",
}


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

        # Determine column X boundaries so multi-column TypeChart rows never bleed across columns!
        col_xs = sorted({round(s[2] / 35.0) * 35.0 for s in dedup})
        for top, bot, x0, x1, col in dedup:
            yc = (top + bot) * 0.5
            next_cols = [cx for cx in col_xs if cx > x1 + 20.0]
            max_w_x = (min(next_cols) - 6.0) if next_cols else (x1 + 155.0)
            row_w = [
                w for w in words
                if abs((w["top"] + w["bottom"]) * 0.5 - yc) < 8.5
                and 0.0 <= (w["x0"] - x1) and w["x0"] < max_w_x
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
    """
    Parse right-side Department legend from Dept.pdf WITHOUT clobbering shared swatch colors.
    Returns:
      - color_to_depts: dict[color_tuple, list[(dept_code_or_none, dept_name, qty)]]
      - code_to_dept: dict[6_digit_str, dept_name]
      - plan_max_x: float X cutoff before legend
    """
    words = page.extract_words(x_tolerance=4.2, y_tolerance=2.5)
    dept_header = [w for w in words if "DEPARTMENT" in w["text"].replace(" ", "").upper() and w["x0"] > 650]
    if not dept_header:
        return {}, dict(DEPT_CODE_MAP), 950.0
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
    color_to_depts = defaultdict(list)
    code_to_dept = dict(DEPT_CODE_MAP)
    for i, (top, bot, x1, col) in enumerate(merged):
        y_lo = top - 5.0
        y_hi = (merged[i + 1][0] - 2.0) if i + 1 < len(merged) else bot + 18.0
        full_row_words = [
            w for w in leg_words
            if y_lo <= (w["top"] + w["bottom"]) / 2.0 <= y_hi
        ]
        full_row_words.sort(key=lambda w: (round(w["top"] / 6.0), w["x0"]))
        full_txt = " ".join(w["text"] for w in full_row_words)
        code_matches = re.findall(r"\(\s*(\d[\d\s]{4,10}\d)\s*\)", full_txt)
        dept_code = None
        for cm in code_matches:
            digits = re.sub(r"\s+", "", cm)
            if len(digits) == 6:
                dept_code = digits
                break

        # Extract trailing room count (QTY) for tie-breaking
        tail_txt = re.sub(r"\([^)]*\)", " ", full_txt)
        nums = [int(n.replace(",", "")) for n in re.findall(r"\b[\d,]+\b", tail_txt) if int(n.replace(",", "")) < 500]
        qty = nums[-1] if nums else 1

        row_words = [
            w for w in full_row_words
            if w["x0"] < leg_x + 205
            and not re.match(r"^[\d,]+$", w["text"])
            and w["text"].upper() not in ("AREA", "QTY", "TOTAL:", "GROSS:")
        ]
        txt = " ".join(w["text"] for w in row_words)
        clean = DEPT_CODE_MAP.get(dept_code) if dept_code in DEPT_CODE_MAP else canonicalize_dept(txt)
        if clean and len(clean) > 2:
            if dept_code:
                code_to_dept[dept_code] = clean
            color_to_depts[col].append((dept_code, clean, qty))
    return dict(color_to_depts), code_to_dept, leg_x - 10.0


def extract_dept_tokens_and_stacks(dept_path, max_x, fl, fl_pat, code_to_dept):
    """
    Extract exact room->department mappings and positioned 6-digit CMU Orgn code tokens
    directly from BP-<fl>-ESIM-Dept.pdf (including leader-line snapped labels).
    """
    exact_id_to_dept = {}
    with pdfplumber.open(dept_path) as pdf:
        p = pdf.pages[0]
        eff_max_x = min(max_x, detect_plan_max_x(p, max_x))
        raw_toks = split_touching_room_ids(extract_clean_tokens(p, max_x=eff_max_x, gap_factor=0.60), fl)
        id_toks = [t for t in raw_toks if re.match(fl_pat, t["text"]) and not t["text"].endswith("sf")]
        code_toks = [t for t in raw_toks if re.match(r"^\d{6}$", t["text"]) and t["text"] in code_to_dept]

        # 1. Match vertically-stacked (RoomID -> sf -> SpaceType -> 6-digit DeptCode) BEFORE leader snapping!
        for tid in id_toks:
            cands = []
            for tc in code_toks:
                dy = tc["y"] - tid["y"]
                dx = abs(tc["x"] - tid["x"])
                if 1.5 <= dy <= 23.0 and dx <= 10.5:
                    # Reject if another room ID sits directly between tid and tc in this column
                    blocked = any(
                        o is not tid
                        and tid["y"] + 1.0 < o["y"] < tc["y"] - 0.5
                        and abs(o["x"] - tid["x"]) <= 8.5
                        for o in id_toks
                    )
                    if not blocked:
                        cands.append((dx * 1.5 + dy * 0.25, tc["text"]))
            if cands:
                cands.sort(key=lambda item: item[0])
                exact_id_to_dept[tid["text"]] = code_to_dept[cands[0][1]]

        # 2. Build leaf polygons on Dept.pdf to snap leader-line 6-digit codes into small rooms/closets
        d_polys = []
        for c in p.curves:
            sc = norm_color(c.get("stroking_color"))
            if sc == (0.0, 0.0, 0.0) and not c.get("fill") and c["top"] < 690 and len(c["pts"]) >= 4:
                p0, p1 = c["pts"][0], c["pts"][-1]
                if math.hypot(p0[0] - p1[0], p0[1] - p1[1]) <= 2.5:
                    poly = Polygon(c["pts"]).buffer(0)
                    if poly.area > 8.0:
                        if isinstance(poly, MultiPolygon):
                            d_polys.extend(g for g in poly.geoms if g.area > 8.0)
                        else:
                            d_polys.append(poly)
        if d_polys:
            snap_tokens_via_leaders(p, d_polys, id_toks, code_toks)

    return exact_id_to_dept, code_toks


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

        # 3. Extract exact CAD doorway throats (hinge -> latch on wall), grey wall lines, and plumbing ovals from Base.pdf
        s_ft_floor = FLOOR_TO_F1_FEET[fl][0]
        door_throats_pt, grey_walls_pt = extract_cad_doors_and_grey_walls(p, s_ft_floor)
        door_arcs = door_throats_pt

        # Collect small 4-Bezier oval plumbing fixtures (toilets/sinks/urinals) for uncolored restroom fallback
        plumbing_pts = []
        for c in p.curves:
            if c["top"] < 690 and tuple(op for op, *_ in c.get("path", [])) == ("m", "c", "c", "c", "c"):
                dw_ft = max(c["width"], c["height"]) * s_ft_floor
                dh_ft = min(c["width"], c["height"]) * s_ft_floor
                if 0.85 <= dw_ft <= 3.2 and 0.65 <= dh_ft <= 2.8:
                    plumbing_pts.append(Point(0.5 * (c["x0"] + c["x1"]), 0.5 * (c["top"] + c["bottom"])))

        # 4. Reconstruct exact room IDs, sf labels, and annotations from page.chars + snap leader-line labels!
        raw_tokens = split_touching_room_ids(extract_clean_tokens(p, gap_factor=0.48), fl)
        sf_words = [t for t in raw_tokens if re.match(r"^[\d,]+sf$", t["text"])]
        fl_pat = {
            "1": r"^1\d{2}[A-Z0-9]*(?:\.\d+)?$",
            "2": r"^2\d{2}[A-Z0-9]*(?:\.\d+)?$",
            "3": r"^3\d{2}[A-Z0-9]*(?:\.\d+)?$",
            "4": r"^4\d{2}[A-Z0-9]*(?:\.\d+)?$",
            "A": r"^A\d+[A-Z0-9.]*$",
            "B": r"^B\d+[A-Z0-9.]*$",
        }.get(fl, r"^[ABC]?\d+[A-Z0-9.]*$")
        id_words = [t for t in raw_tokens if re.match(fl_pat, t["text"]) and not t["text"].endswith("sf")]
        note_words = [t for t in raw_tokens if not re.match(r"^[\d,]+sf$", t["text"]) and not re.match(fl_pat, t["text"])]

        # Snap outside room IDs & sf labels along black CAD leader lines directly into their target room polygons!
        snap_tokens_via_leaders(p, leaf_polys, id_words, sf_words)

        ratios = []
        for poly in leaf_polys:
            in_sf = [t for t in sf_words if poly.contains(Point(t.get("lx", t["x"]), t.get("ly", t["y"])))]
            if len(in_sf) == 1:
                sf = int(in_sf[0]["text"][:-2].replace(",", ""))
                if 35 <= sf <= 8000:
                    ratios.append(math.sqrt(sf / poly.area))
        ft_per_pt = float(np.median(ratios)) if ratios else 0.6667
        m_per_pt = ft_per_pt * 0.3048
        print(f"  leaf_polys={len(leaf_polys)}, id_words={len(id_words)}, sf_words={len(sf_words)}, door_arcs={len(door_arcs)}, ft/pt={ft_per_pt:.5f} (m/pt={m_per_pt:.5f})")

    # 5. Extract Type.pdf & Dept.pdf + per-floor Space Type legend + exact ID->Type & ID->Dept stacks + RANSAC registration!
    floor_type_legend = parse_type_legend(fl)
    type_union, type_by_color, type_id_toks, type_phrase_toks = extract_filled_polygons(type_path)
    exact_id_to_type = extract_type_id_stacks(type_id_toks, type_phrase_toks, fl, fl_pat)
    with pdfplumber.open(dept_path) as dpdf:
        dept_color_to_depts, code_to_dept, dept_max_x = parse_dept_legend(dpdf.pages[0])
    dept_union, dept_by_color, dept_id_toks, _ = extract_filled_polygons(dept_path, max_x=dept_max_x)
    exact_id_to_dept, dept_code_toks = extract_dept_tokens_and_stacks(dept_path, dept_max_x, fl, fl_pat, code_to_dept)

    base_union_raw = unary_union(leaf_polys) if leaf_polys else Polygon()
    bb = base_union_raw.bounds
    tb = type_union.bounds if not type_union.is_empty else bb
    db = dept_union.bounds if not dept_union.is_empty else bb

    base_id_map = {t["text"]: (t["x"], t["y"]) for t in id_words}
    t_s, t_ox, t_oy, t_inl, t_err = fit_isotropic_transform(base_id_map, type_id_toks, bb, tb)
    d_s, d_ox, d_oy, d_inl, d_err = fit_isotropic_transform(base_id_map, dept_id_toks, bb, db)
    total_leg_depts = sum(len(v) for v in dept_color_to_depts.values())
    print(f"  Isotropic Type->Base: s={t_s:.5f}, off=({t_ox:.2f},{t_oy:.2f}) [{t_inl} inliers, max_err={t_err:.2f}pt], legend_cols={len(floor_type_legend)}")
    print(f"  Isotropic Dept->Base: s={d_s:.5f}, off=({d_ox:.2f},{d_oy:.2f}) [{d_inl} inliers, max_err={d_err:.2f}pt], depts={total_leg_depts} ({len(exact_id_to_dept)} exact room stacks)")

    mapped_dept_codes = [
        (tc.get("lx", tc["x"]) * d_s + d_ox, tc.get("ly", tc["y"]) * d_s + d_oy, tc["text"], code_to_dept[tc["text"]])
        for tc in dept_code_toks
    ]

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

    # 6. Keep every genuine room/corridor/stair/restroom/food polygon while rejecting unlabeled empty legend/roof boxes,
    #    and recover missing corridors 1:1 from Type.pdf with crisp mitered walls!
    door_seg_geoms = [LineString([(x0, y0), (x1, y1)]) for x0, y0, x1, y1, _ in door_arcs]
    recovered = []
    if not type_union.is_empty:
        t_geoms = list(type_union.geoms) if isinstance(type_union, MultiPolygon) else [type_union]
        mapped_t = unary_union([map_type_poly_to_base(g) for g in t_geoms if g.area > 2.0])
        mapped_t_buf = mapped_t.buffer(1.8)
        cleaned_leaves = []
        for lp in leaf_polys:
            has_id = any(lp.contains(Point(t.get("lx", t["x"]), t.get("ly", t["y"]))) for t in id_words)
            has_sf = any(lp.contains(Point(t.get("lx", t["x"]), t.get("ly", t["y"]))) for t in sf_words)
            has_updn = any(t["text"] in ("UP", "DN", "LIFT") and lp.contains(Point(t["x"], t["y"])) for t in note_words)
            has_door = lp.area * (ft_per_pt ** 2) < 1800.0 and any(lp.exterior.distance(dg) < 1.5 / s_ft_floor for dg in door_seg_geoms)
            inter_area = lp.intersection(mapped_t_buf).area
            if inter_area >= 0.34 * lp.area or has_id or has_sf or has_door or (has_updn and lp.area * (ft_per_pt ** 2) < 950.0):
                cleaned_leaves.append(lp)
        print(f"  Filtered leaf_polys (preserving labeled/door-linked spaces): {len(leaf_polys)} -> {len(cleaned_leaves)}")
        leaf_polys = cleaned_leaves
        base_union = unary_union(leaf_polys) if leaf_polys else Polygon()

        existing = base_union.buffer(0.82, join_style=2)
        missing = mapped_t.difference(existing)
        m_geoms = list(missing.geoms) if isinstance(missing, MultiPolygon) else ([missing] if not missing.is_empty else [])
        erode_pt = max(0.85, 1.32 / ft_per_pt)
        for g in m_geoms:
            g_clean = g.buffer(-erode_pt, join_style=2).buffer(erode_pt * 0.98, join_style=2)
            sub_g = list(g_clean.geoms) if isinstance(g_clean, MultiPolygon) else ([g_clean] if not g_clean.is_empty else [])
            for sg in sub_g:
                if sg.area * (ft_per_pt ** 2) >= 28.0:
                    recovered.append(sg)
        print(f"  Recovered {len(recovered)} missing corridor/interior spaces 1:1 from Type.pdf")
    else:
        base_union = base_union_raw

    all_room_polys = leaf_polys + recovered

    # 7. Build room records with exact IDs, Space Types, and Departments
    rooms = []
    used_ids = set()
    for idx, poly in enumerate(all_room_polys):
        poly = poly.simplify(0.22, preserve_topology=True)
        if isinstance(poly, MultiPolygon):
            poly = max(poly.geoms, key=lambda g: g.area)
        if poly.area * (ft_per_pt ** 2) < 12.0:
            continue

        rp = poly.representative_point()
        area_sf = max(14, round(poly.area * (ft_per_pt ** 2)))
        in_ids = [t for t in id_words if poly.contains(Point(t.get("lx", t["x"]), t.get("ly", t["y"])))]
        room_id = None
        if in_ids:
            unused_in = [t for t in in_ids if t["text"] not in used_ids]
            pool = unused_in if unused_in else in_ids
            pool.sort(key=lambda t: (0 if t.get("snapped") else 1, math.hypot(t.get("lx", t["x"]) - rp.x, t.get("ly", t["y"]) - rp.y)))
            cand_pt = Point(pool[0].get("lx", pool[0]["x"]), pool[0].get("ly", pool[0]["y"]))
            if area_sf < 3000 or poly.buffer(-0.45).contains(cand_pt):
                room_id = pool[0]["text"]
        elif area_sf < 550:
            near_ids = [
                (math.hypot(t.get("lx", t["x"]) - rp.x, t.get("ly", t["y"]) - rp.y), t["text"])
                for t in id_words
                if t["text"] not in used_ids
            ]
            near_ids.sort()
            if near_ids and near_ids[0][0] < 8.5:
                room_id = near_ids[0][1]

        # Classify spaceType:
        # Priority 1: Exact 3-row (ID -> sf -> SpaceType) label stack parsed directly from Type.pdf!
        best_type = exact_id_to_type.get(room_id) if room_id else None

        # Swatch lookup from Type.pdf
        tp = base_to_type_pt(rp.x, rp.y)
        swatch_type = None
        for col, u in type_by_color.items():
            if u.contains(tp):
                swatch_type = classify_color_with_legend(col, floor_type_legend)
                break
        if swatch_type is None:
            best_d = 3.0
            for col, u in type_by_color.items():
                d = u.distance(tp)
                if d < best_d:
                    best_d = d
                    swatch_type = classify_color_with_legend(col, floor_type_legend)

        # Priority 2: Direct SpaceType text inside polygon on Type.pdf (never overridden by shared swatch colors!)
        in_tlabels = [st for lx, ly, st, _ in mapped_type_labels if poly.contains(Point(lx, ly))]
        if best_type is None:
            if in_tlabels:
                counts = defaultdict(int)
                for st in in_tlabels:
                    counts[st] += 1
                best_type = max(counts.items(), key=lambda kv: kv[1])[0]
            else:
                best_type = swatch_type

        # Priority 3: Base.pdf room notes & CAD toilet/sink plumbing fixture clusters for uncolored restrooms!
        in_notes = [t["text"] for t in note_words if poly.contains(Point(t["x"], t["y"]))]
        if best_type is None:
            for nt in in_notes:
                st = canonicalize_space_type_label(nt)
                if st:
                    best_type = st
                    break

        if best_type is None:
            fixtures_in_room = sum(1 for fp in plumbing_pts if poly.contains(fp))
            if fixtures_in_room >= 3 and area_sf < 650:
                best_type = "restroom"
            elif any(nt in ("UP", "DN") for nt in in_notes) and area_sf < 600:
                best_type = "stairway"
            elif room_id and room_id.endswith("C") and area_sf >= 180:
                best_type = "corridor"
            else:
                best_type = "corridor" if area_sf > 750 else "office"

        # Grand auditoria & main spine corridor overrides (never overriding restrooms, food facilities, or Type.pdf corridors!)
        if room_id in ("100", "A51", "A53", "A35", "201") or (best_type == "classroom" and area_sf >= 1650):
            best_type = "auditorium"
        elif room_id in ("176", "275", "278", "A50", "A56", "434C", "436", "446", "455") or (
            area_sf > 3200 and best_type not in ("auditorium", "lab")
        ):
            best_type = "corridor"

        base_room_id = room_id
        if not room_id:
            prefix = "Hall" if best_type == "corridor" else ("Stair" if best_type == "stairway" else "Room")
            room_id = f"{fl}-{prefix}{idx}"
        elif room_id in used_ids:
            room_id = f"{room_id}_{idx}"
        used_ids.add(room_id)

        # Classify department from Dept.pdf:
        # Priority 1: Exact 4-row (RoomID -> sf -> SpaceType -> 6-digit Orgn Code) stack from Dept.pdf
        dept_name = exact_id_to_dept.get(base_room_id) if base_room_id else None

        # Priority 2: Direct or leader-snapped 6-digit Orgn Code inside the room polygon
        if dept_name is None:
            in_dcodes = [
                (math.hypot(cx_b - rp.x, cy_b - rp.y), dcode, dlabel)
                for cx_b, cy_b, dcode, dlabel in mapped_dept_codes
                if not (dcode == "750400" and area_sf > 100) and poly.contains(Point(cx_b, cy_b))
            ]
            if in_dcodes:
                if area_sf >= 2800 and best_type == "corridor" and any(dc == "530300" for _, dc, _ in in_dcodes):
                    dept_name = "FMS Operations – Maintenance"
                elif area_sf < 2800 or len({dl for _, _, dl in in_dcodes}) == 1:
                    in_dcodes.sort(key=lambda item: item[0])
                    dept_name = in_dcodes[0][2]
                else:
                    counts = defaultdict(int)
                    for _, _, dl in in_dcodes:
                        counts[dl] += 1
                    dept_name = max(counts.items(), key=lambda kv: kv[1])[0]

        # Priority 3: Color swatch in Dept.pdf, disambiguating shared palette colors via spaceType & nearest matching 6-digit code
        if dept_name is None:
            dp = base_to_dept_pt(rp.x, rp.y)
            matched_cands = None
            best_col_d = 1.8
            for col, u in dept_by_color.items():
                d_u = 0.0 if u.contains(dp) else u.distance(dp)
                if d_u < best_col_d:
                    cands = dept_color_to_depts.get(col)
                    if not cands and dept_color_to_depts:
                        near_c = min(dept_color_to_depts.keys(), key=lambda rc: sum((a - b) ** 2 for a, b in zip(col, rc)))
                        if sum((a - b) ** 2 for a, b in zip(col, near_c)) < 0.03:
                            cands = dept_color_to_depts[near_c]
                    if cands:
                        best_col_d = d_u
                        matched_cands = cands
                        if d_u == 0.0:
                            break

            if matched_cands:
                if len(matched_cands) == 1:
                    dept_name = matched_cands[0][1]
                else:
                    cand_by_code = {c[0]: c[1] for c in matched_cands if c[0]}
                    if "530300" in cand_by_code and best_type in ("corridor", "stairway", "mechanical"):
                        dept_name = cand_by_code["530300"]
                    elif "530320" in cand_by_code and best_type in ("restroom", "utility"):
                        dept_name = cand_by_code["530320"]
                    else:
                        near_same_col = [
                            (math.hypot(cx_b - rp.x, cy_b - rp.y), dlabel)
                            for cx_b, cy_b, dcode, dlabel in mapped_dept_codes
                            if dcode in cand_by_code
                        ]
                        near_same_col.sort(key=lambda item: item[0])
                        if near_same_col and near_same_col[0][0] < 110.0:
                            dept_name = near_same_col[0][1]
                        else:
                            dept_name = max(matched_cands, key=lambda c: c[2])[1]

        if dept_name is None:
            if best_type in ("corridor", "stairway", "mechanical"):
                dept_name = "FMS Operations – Maintenance"
            elif best_type in ("restroom", "utility"):
                dept_name = "FMS Operations – Custodial"
            else:
                dept_name = "Baker–Porter Common"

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
        "grey_walls_pt": grey_walls_pt,
        "ft_per_pt": ft_per_pt,
        "m_per_pt": m_per_pt,
        "bounds_pt": base_union.bounds if not base_union.is_empty else bb,
    }


def snap_tokens_via_leaders(page, leaf_polys, id_words, sf_words):
    """
    Follow black CAD leader polylines from horizontal room-label divider bars into small
    polygons (e.g. 208M Food Facility, 279 Public Rest Room, 275B/279B Public Corridor, 176A/176B).
    """
    dividers = []
    leaders = []
    for l in page.lines:
        sc = norm_color(l.get("stroking_color"))
        pts = l.get("pts", [])
        if sc == (0.0, 0.0, 0.0) and len(pts) == 2:
            (x0, y0), (x1, y1) = pts
            if abs(y1 - y0) < 0.45 and 5.5 <= abs(x1 - x0) <= 32.0:
                dividers.append((min(x0, x1), max(x0, x1), 0.5 * (y0 + y1)))
            elif math.hypot(x1 - x0, y1 - y0) > 2.2:
                leaders.append([pts[0], pts[1]])

    for c in page.curves:
        sc = norm_color(c.get("stroking_color"))
        pts = c.get("pts", [])
        if sc == (0.0, 0.0, 0.0) and not c.get("fill") and 2 <= len(pts) <= 6:
            p0, p1 = pts[0], pts[-1]
            if math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 2.2:
                if len(pts) == 2 and abs(p1[1] - p0[1]) < 0.45 and 5.5 <= abs(p1[0] - p0[0]) <= 32.0:
                    dividers.append((min(p0[0], p1[0]), max(p0[0], p1[0]), 0.5 * (p0[1] + p1[1])))
                else:
                    leaders.append(pts)

    # Pre-link each divider bar to its leader-line target polygon ONCE (O(D * L) instead of O(T * D * L * P)!)
    poly_bboxes = [lp.bounds for lp in leaf_polys]
    linked_dividers = []
    for bx0, bx1, by in dividers:
        bmid = 0.5 * (bx0 + bx1)
        best_target = None
        best_d = 1.8
        best_area = 1e12
        for pts in leaders:
            for bar_end, room_end in ((pts[0], pts[-1]), (pts[-1], pts[0])):
                d_bar = min(math.hypot(bar_end[0] - bx0, bar_end[1] - by), math.hypot(bar_end[0] - bx1, bar_end[1] - by))
                if d_bar <= best_d:
                    rx, ry = room_end
                    rpt = Point(rx, ry)
                    hit_polys = [
                        lp for lp, bb in zip(leaf_polys, poly_bboxes)
                        if bb[0] <= rx <= bb[2] and bb[1] <= ry <= bb[3] and lp.contains(rpt)
                    ]
                    if hit_polys:
                        smallest = min(hit_polys, key=lambda g: g.area)
                        best_d = d_bar
                        best_target = (rx, ry)
                        best_area = smallest.area
        if best_target is not None:
            linked_dividers.append((bmid, by, best_target, best_area))

    for tok_list in (id_words, sf_words):
        for t in tok_list:
            tx, ty = t["x"], t["y"]
            pt_orig = Point(tx, ty)
            containing_small = [
                lp.area for lp, bb in zip(leaf_polys, poly_bboxes)
                if bb[0] <= tx <= bb[2] and bb[1] <= ty <= bb[3] and lp.area < 450.0 and lp.contains(pt_orig)
            ]
            best_tok_target = None
            best_tok_d = 999.0
            for bmid, by, target_xy, target_area in linked_dividers:
                if abs(tx - bmid) <= 10.5 and abs(ty - by) <= 6.5:
                    if not containing_small or target_area < min(containing_small) * 0.65:
                        d_tok = abs(tx - bmid) + abs(ty - by)
                        if d_tok < best_tok_d:
                            best_tok_d = d_tok
                            best_tok_target = target_xy
            if best_tok_target is not None:
                t["lx"], t["ly"] = best_tok_target
                t["snapped"] = True


def extract_type_id_stacks(raw_id_toks, ph_toks, fl, fl_pat):
    """
    Parse atomic 3-row room label stacks (RoomID / AreaSqFt / SpaceType) from Type.pdf tokens.
    Returns exact dict: room_id -> canonical spaceType.
    """
    exact = {}
    toks = split_touching_room_ids(raw_id_toks, fl)
    id_toks = [t for t in toks if re.match(fl_pat, t["text"]) and not t["text"].endswith("sf")]
    sf_toks = [t for t in toks if re.match(r"^[\d,]+sf$", t["text"])]

    for tid in id_toks:
        sfs = [s for s in sf_toks if 0.5 <= (s["y"] - tid["y"]) <= 9.5 and abs(s["x"] - tid["x"]) < 10.0]
        if not sfs:
            continue
        sfs.sort(key=lambda s: abs(s["y"] - tid["y"]) + abs(s["x"] - tid["x"]))
        sf = sfs[0]
        sts = [
            ph for ph in ph_toks
            if 0.4 <= (ph["y"] - sf["y"]) <= 12.5
            and abs(ph["x"] - sf["x"]) < 13.5
            and not re.match(r"^[\d,]+sf$", ph["text"])
            and not re.match(fl_pat, ph["text"])
        ]
        sts.sort(key=lambda ph: ph["y"] - sf["y"])
        if sts:
            st = canonicalize_space_type_label(" ".join(x["text"] for x in sts[:2]))
            if st:
                exact[tid["text"]] = st
    return exact


def extract_cad_doors_and_grey_walls(p, ft_per_pt):
    """
    Extract exact CAD doorway throats (hinge_x, hinge_y, latch_x, latch_y, kind_hint)
    by matching Bezier and circular-polyline door swing arcs to their attached radial
    door-leaf segments (from p.lines, thin p.rects, and p.curves), merging meeting
    double-door leaves, and collecting grey architectural wall segments for open-arch detection.
    """
    leaf_segs = []
    grey_walls = []

    for l in p.lines:
        if "pts" in l and len(l["pts"]) == 2:
            (x0, y0), (x1, y1) = l["pts"]
            ln_pt = math.hypot(x1 - x0, y1 - y0)
            ln_ft = ln_pt * ft_per_pt
            if 1.20 <= ln_ft <= 7.4:
                leaf_segs.append((x0, y0, x1, y1, ln_ft))
            sc = norm_color(l.get("stroking_color"))
            if sc and sc != (0.0, 0.0, 0.0) and ln_ft >= 0.45:
                grey_walls.append((x0, y0, x1, y1))

    for r in p.rects:
        x0, y0, x1, y1 = r["x0"], r["top"], r["x1"], r["bottom"]
        w_ft = (x1 - x0) * ft_per_pt
        h_ft = (y1 - y0) * ft_per_pt
        if w_ft <= 0.50 and 1.20 <= h_ft <= 7.4:
            xm = 0.5 * (x0 + x1)
            leaf_segs.append((xm, y0, xm, y1, h_ft))
        elif h_ft <= 0.50 and 1.20 <= w_ft <= 7.4:
            ym = 0.5 * (y0 + y1)
            leaf_segs.append((x0, ym, x1, ym, w_ft))

    for c in p.curves:
        pts = c.get("pts", [])
        ops = tuple(op for op, *_ in c.get("path", []))
        sc = norm_color(c.get("stroking_color"))
        is_grey = bool(sc and sc != (0.0, 0.0, 0.0))
        for k in range(len(pts) - 1):
            (x0, y0), (x1, y1) = pts[k], pts[k + 1]
            ln_ft = math.hypot(x1 - x0, y1 - y0) * ft_per_pt
            if 1.20 <= ln_ft <= 7.4:
                leaf_segs.append((x0, y0, x1, y1, ln_ft))
            if is_grey and 'c' not in ops and ln_ft >= 0.45:
                grey_walls.append((x0, y0, x1, y1))

    # Spatial grid on leaf_segs endpoints for fast matching
    cell_sz = max(2.0, 3.0 / ft_per_pt)
    seg_grid = defaultdict(list)
    for idx, (sx0, sy0, sx1, sy1, sln_ft) in enumerate(leaf_segs):
        for px, py in ((sx0, sy0), (sx1, sy1)):
            seg_grid[(int(math.floor(px / cell_sz)), int(math.floor(py / cell_sz)))].append(idx)

    raw_doors = []
    tol_pt = 0.80 / ft_per_pt
    dedup_pt = 0.45 / ft_per_pt

    for c in p.curves:
        if c.get("fill") or c["top"] >= 690 or is_in_gross_area_box(c["x0"], c["top"], c["x1"], c["bottom"]):
            continue
        ops = tuple(op for op, *_ in c.get("path", []))
        pts = c.get("pts", [])
        if ops in (("m", "c"), ("m", "c", "c"), ("m", "c", "c", "c")):
            p0, p1 = pts[0], pts[-1]
            if math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * ft_per_pt < 0.72:
                continue
            path = c["path"]
            if ops == ("m", "c"):
                _, (bx0, by0) = path[0]
                _, (bx1, by1), (bx2, by2), (bx3, by3) = path[1]
                mx = 0.125 * bx0 + 0.375 * bx1 + 0.375 * bx2 + 0.125 * bx3
                my = 0.125 * by0 + 0.375 * by1 + 0.375 * by2 + 0.125 * by3
            else:
                mx, my = path[1][-1]
        elif "c" not in ops and len(pts) >= 5:
            p0, p1 = pts[0], pts[-1]
            if math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * ft_per_pt < 0.72:
                continue
            mx, my = pts[len(pts) // 2]
        else:
            continue

        ax, ay = p0
        bx, by = mx, my
        cx_, cy_ = p1
        D = 2.0 * (ax * (by - cy_) + bx * (cy_ - ay) + cx_ * (ay - by))
        if abs(D) < 1e-5:
            continue
        ux = ((ax * ax + ay * ay) * (by - cy_) + (bx * bx + by * by) * (cy_ - ay) + (cx_ * cx_ + cy_ * cy_) * (ay - by)) / D
        uy = ((ax * ax + ay * ay) * (cx_ - bx) + (bx * bx + by * by) * (ax - cx_) + (cx_ * cx_ + cy_ * cy_) * (bx - ax)) / D
        R_pt = math.hypot(ax - ux, ay - uy)
        R_ft = R_pt * ft_per_pt
        if not (1.50 <= R_ft <= 6.20):
            continue
        if "c" not in ops and not all(abs(math.hypot(px - ux, py - uy) - R_pt) < 0.12 * R_pt for px, py in pts):
            continue
        ang0 = math.atan2(ay - uy, ax - ux)
        ang1 = math.atan2(cy_ - uy, cx_ - ux)
        sweep = abs((ang1 - ang0 + math.pi) % (2 * math.pi) - math.pi) * 180.0 / math.pi
        if not (20.0 <= sweep <= 135.0):
            continue

        gx, gy = int(math.floor(ux / cell_sz)), int(math.floor(uy / cell_sz))
        cand_indices = set()
        for dx_g in (-1, 0, 1):
            for dy_g in (-1, 0, 1):
                cand_indices.update(seg_grid.get((gx + dx_g, gy + dy_g), ()))

        best_leaf = None
        best_err = 1e9
        for s_idx in cand_indices:
            sx0, sy0, sx1, sy1, sln_ft = leaf_segs[s_idx]
            if abs(sln_ft - R_ft) > max(0.58, 0.24 * R_ft):
                continue
            for tip, latch in ((p0, p1), (p1, p0)):
                d_a = math.hypot(sx0 - ux, sy0 - uy) + math.hypot(sx1 - tip[0], sy1 - tip[1])
                d_b = math.hypot(sx1 - ux, sy1 - uy) + math.hypot(sx0 - tip[0], sy0 - tip[1])
                if (math.hypot(sx0 - ux, sy0 - uy) < tol_pt and math.hypot(sx1 - tip[0], sy1 - tip[1]) < tol_pt) or (
                    math.hypot(sx1 - ux, sy1 - uy) < tol_pt and math.hypot(sx0 - tip[0], sy0 - tip[1]) < tol_pt
                ):
                    tw_pt = math.hypot(latch[0] - ux, latch[1] - uy)
                    if abs(tw_pt - R_pt) < 0.24 * R_pt and tw_pt > 1e-3:
                        err = min(d_a, d_b)
                        if err < best_err:
                            best_err = err
                            best_leaf = (ux, uy, latch[0], latch[1], tw_pt)
        if best_leaf is not None:
            if not any(
                (math.hypot(best_leaf[0] - d[0], best_leaf[1] - d[1]) < dedup_pt and math.hypot(best_leaf[2] - d[2], best_leaf[3] - d[3]) < dedup_pt)
                or (math.hypot(best_leaf[0] - d[2], best_leaf[1] - d[3]) < dedup_pt and math.hypot(best_leaf[2] - d[0], best_leaf[3] - d[1]) < dedup_pt)
                for d in raw_doors
            ):
                raw_doors.append(best_leaf)

    # Merge meeting double-door leaves (two leaves whose latch points touch and wall vectors oppose)
    used = [False] * len(raw_doors)
    merged_doors = []
    meet_tol = 0.90 / ft_per_pt
    for i in range(len(raw_doors)):
        if used[i]:
            continue
        hx1, hy1, lx1, ly1, w1 = raw_doors[i]
        dx1, dy1 = (lx1 - hx1) / w1, (ly1 - hy1) / w1
        partner = None
        best_md = meet_tol
        for j in range(i + 1, len(raw_doors)):
            if used[j]:
                continue
            hx2, hy2, lx2, ly2, w2 = raw_doors[j]
            md = math.hypot(lx1 - lx2, ly1 - ly2)
            if md < best_md:
                dx2, dy2 = (lx2 - hx2) / w2, (ly2 - hy2) / w2
                if dx1 * dx2 + dy1 * dy2 < -0.88:
                    best_md = md
                    partner = j
        if partner is not None:
            used[i] = True
            used[partner] = True
            hx2, hy2, lx2, ly2, w2 = raw_doors[partner]
            merged_doors.append((hx1, hy1, hx2, hy2, "double"))
        else:
            used[i] = True
            merged_doors.append((hx1, hy1, lx1, ly1, "single"))

    return merged_doors, grey_walls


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

        m_doors = []
        for x0_pt, y0_pt, x1_pt, y1_pt, dkind in fr["door_arcs_pt"]:
            p0_m = to_m(x0_pt, y0_pt)
            p1_m = to_m(x1_pt, y1_pt)
            dw = math.hypot(p1_m[0] - p0_m[0], p1_m[1] - p0_m[1])
            if dw >= 0.45:
                m_doors.append((p0_m[0], p0_m[1], p1_m[0], p1_m[1], round(dw, 3), dkind))
        m_grey = [(*to_m(x0, y0), *to_m(x1, y1)) for x0, y0, x1, y1 in fr.get("grey_walls_pt", [])]
        xs = [p[0] for r in m_rooms for p in r["poly"].exterior.coords]
        zs = [p[1] for r in m_rooms for p in r["poly"].exterior.coords]
        print(f"  Aligned Floor {fl}: {len(m_rooms)} rooms, {len(m_doors)} CAD doorways, X=[{min(xs):.1f}, {max(xs):.1f}]m, Z=[{min(zs):.1f}, {max(zs):.1f}]m")
        aligned.append({
            "fl_def": fr["fl_def"],
            "rooms": m_rooms,
            "door_arcs": m_doors,
            "grey_walls": m_grey,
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

    u_raw = unary_union([r["poly"].buffer(1.45) for r in rooms]).buffer(-0.95)
    u_geoms = list(u_raw.geoms) if isinstance(u_raw, MultiPolygon) else ([u_raw] if not u_raw.is_empty else [])
    building_hull = unary_union([
        Polygon(g.exterior, [ring for ring in g.interiors if Polygon(ring).area >= 15.0])
        for g in u_geoms
    ]) if u_geoms else Polygon()
    room_bboxes = [r["poly"].bounds for r in rooms]

    # Build fast spatial grid of grey CAD architectural wall lines upfront (used for BOTH marked exterior windows AND open cased gaps!)
    grey_grid = defaultdict(list)
    grey_list = []
    for gx0, gz0, gx1, gz1 in fl_data.get("grey_walls", []):
        gl = math.hypot(gx1 - gx0, gz1 - gz0)
        if gl < 0.16:
            continue
        idx_g = len(grey_list)
        grey_list.append((gx0, gz0, gx1, gz1, (gx1 - gx0) / gl, (gz1 - gz0) / gl, gl))
        ix0, ix1 = int(math.floor(min(gx0, gx1) / 4.0)), int(math.floor(max(gx0, gx1) / 4.0))
        iz0, iz1 = int(math.floor(min(gz0, gz1) / 4.0)), int(math.floor(max(gz0, gz1) / 4.0))
        for ix in range(ix0, ix1 + 1):
            for iz in range(iz0, iz1 + 1):
                grey_grid[(ix, iz)].append(idx_g)

    def has_marked_cad_window(x1, z1, x2, z2, length, nx, nz):
        """
        True if Base.pdf draws an explicit multi-line Hornbostel exterior window bay along this edge
        (>= 3 distinct parallel grey glazing/sill lines across >= 0.48m masonry thickness, e.g. 208C east wall!).
        """
        if length < 2.1:
            return False
        edx, edz = (x2 - x1) / length, (z2 - z1) / length
        for dx0, dz0, dx1, dz1, cw, _ in door_arcs:
            dmx, dmz = 0.5 * (dx0 + dx1), 0.5 * (dz0 + dz1)
            proj_d = (dmx - x1) * edx + (dmz - z1) * edz
            perp_d = abs((dmx - x1) * nx + (dmz - z1) * nz)
            if -0.1 <= proj_d <= length + 0.1 and perp_d < 0.95:
                return False
        ix0 = int(math.floor((min(x1, x2) - 1.0) / 4.0))
        ix1 = int(math.floor((max(x1, x2) + 1.0) / 4.0))
        iz0 = int(math.floor((min(z1, z2) - 1.0) / 4.0))
        iz1 = int(math.floor((max(z1, z2) + 1.0) / 4.0))
        seen_g = set()
        perps = []
        for ix in range(ix0, ix1 + 1):
            for iz in range(iz0, iz1 + 1):
                for gi in grey_grid.get((ix, iz), ()):
                    if gi in seen_g:
                        continue
                    seen_g.add(gi)
                    gx0, gz0, gx1, gz1, gdx, gdz, gl = grey_list[gi]
                    if gl < 1.65 or abs(gdx * edx + gdz * edz) < 0.92:
                        continue
                    s0 = (gx0 - x1) * edx + (gz0 - z1) * edz
                    s1 = (gx1 - x1) * edx + (gz1 - z1) * edz
                    ov = min(length, max(s0, s1)) - max(0.0, min(s0, s1))
                    if ov < 1.55:
                        continue
                    perp = (0.5 * (gx0 + gx1) - x1) * nx + (0.5 * (gz0 + gz1) - z1) * nz
                    if -0.18 <= perp <= 1.05:
                        perps.append(perp)
        if len(perps) < 3:
            return False
        perps.sort()
        clusters = [perps[0]]
        for p_val in perps[1:]:
            if p_val - clusters[-1] >= 0.085:
                clusters.append(p_val)
        return len(clusters) >= 3 and (clusters[-1] - clusters[0]) >= 0.48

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

                q_far = Point(mx + nx * 1.45, mz + nz * 1.45)
                neighbor = find_room_across_wall(mx, mz, nx, nz, i)
                is_baker_portal = (fl == "1" and mx > 151.0 and abs(mz - (-2.3)) < 6.0)
                if is_baker_portal:
                    is_ext = True
                elif neighbor is not None:
                    nb_type = rooms[neighbor]["spaceType"]
                    if (
                        r["spaceType"] in ("office", "classroom", "lab", "study", "lounge", "conference", "meeting")
                        and nb_type in ("mechanical", "utility")
                        and r["poly"].distance(rooms[neighbor]["poly"]) >= 0.48
                        and has_marked_cad_window(x1, z1, x2, z2, length, nx, nz)
                    ):
                        is_ext = True
                        neighbor = None
                    else:
                        is_ext = False
                elif has_marked_cad_window(x1, z1, x2, z2, length, nx, nz):
                    # Explicit CAD exterior/lightwell window bay (e.g. 208A, 208B courtyard windows)!
                    is_ext = True
                elif building_hull.contains(q_far):
                    is_ext = False
                else:
                    ray = LineString([(mx + nx * 0.16, mz + nz * 0.16), (mx + nx * 1.85, mz + nz * 1.85)])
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

                edges.append({
                    "x1": round(x1, 3), "z1": round(z1, 3),
                    "x2": round(x2, 3), "z2": round(z2, 3),
                    "nx": round(nx, 4), "nz": round(nz, 4),
                    "len": round(length, 3),
                    "exterior": is_ext,
                    "neighbor": neighbor,
                    "openings": openings,
                })
                if neighbor is not None and length >= 0.80:
                    key = (min(i, neighbor), max(i, neighbor))
                    pair_shared_edges[key].append((i, len(edges) - 1, length, mx, mz))
        room_edges.append(edges)

    def longest_grey_wall_gap(e):
        """Return (gap_len, gap_mx, gap_mz) of the largest unblocked span along edge e in Base.pdf grey walls."""
        L = e["len"]
        if L < 0.78:
            return (0.0, 0.0, 0.0)
        edx = (e["x2"] - e["x1"]) / L
        edz = (e["z2"] - e["z1"]) / L
        nx, nz = e["nx"], e["nz"]
        ix0 = int(math.floor((min(e["x1"], e["x2"]) - 1.0) / 4.0))
        ix1 = int(math.floor((max(e["x1"], e["x2"]) + 1.0) / 4.0))
        iz0 = int(math.floor((min(e["z1"], e["z2"]) - 1.0) / 4.0))
        iz1 = int(math.floor((max(e["z1"], e["z2"]) + 1.0) / 4.0))
        seen_g = set()
        blocked = []
        for ix in range(ix0, ix1 + 1):
            for iz in range(iz0, iz1 + 1):
                for gi in grey_grid.get((ix, iz), ()):
                    if gi in seen_g:
                        continue
                    seen_g.add(gi)
                    gx0, gz0, gx1, gz1, gdx, gdz, _ = grey_list[gi]
                    if abs(gdx * edx + gdz * edz) < 0.80:
                        continue
                    gm_x, gm_z = 0.5 * (gx0 + gx1), 0.5 * (gz0 + gz1)
                    perp = (gm_x - e["x1"]) * nx + (gm_z - e["z1"]) * nz
                    if perp < -0.30 or perp > 0.98:
                        continue
                    s0 = (gx0 - e["x1"]) * edx + (gz0 - e["z1"]) * edz
                    s1 = (gx1 - e["x1"]) * edx + (gz1 - e["z1"]) * edz
                    lo, hi = max(0.0, min(s0, s1) - 0.06), min(L, max(s0, s1) + 0.06)
                    if hi > lo:
                        blocked.append((lo, hi))
        blocked.sort()
        merged = []
        for lo, hi in blocked:
            if merged and lo <= merged[-1][1] + 0.08:
                merged[-1] = (merged[-1][0], max(merged[-1][1], hi))
            else:
                merged.append((lo, hi))
        best_gap = (0.0, 0.0, 0.0)
        cur = 0.04
        for lo, hi in merged:
            if lo - cur > best_gap[0]:
                mid = 0.5 * (cur + lo)
                best_gap = (lo - cur, e["x1"] + edx * mid, e["z1"] + edz * mid)
            cur = max(cur, hi)
        if (L - 0.04) - cur > best_gap[0]:
            mid = 0.5 * (cur + (L - 0.04))
            best_gap = ((L - 0.04) - cur, e["x1"] + edx * mid, e["z1"] + edz * mid)
        return best_gap

    def apply_pair_opening_on_edges(i, ei, li, j, ej, lj, mx, mz, kind="door", width=1.42):
        """Stamp mutually aligned openings onto a specific opposing edge pair using fixed physical meter margins."""
        pt_m = Point(mx, mz)
        hw_i = min(width * 0.5, ei["len"] * 0.46)
        hw_j = min(width * 0.5, ej["len"] * 0.46)
        mi = min(ei["len"] * 0.5, hw_i + 0.05)
        mj = min(ej["len"] * 0.5, hw_j + 0.05)
        pi = li.interpolate(max(mi, min(ei["len"] - mi, li.project(pt_m))))
        pj = lj.interpolate(max(mj, min(ej["len"] - mj, lj.project(pi))))
        pi = li.interpolate(max(mi, min(ei["len"] - mi, li.project(pj))))
        cpt = Point((pi.x + pj.x) * 0.5, (pi.y + pj.y) * 0.5)

        for best_e, line, other_idx in ((ei, li, j), (ej, lj, i)):
            best_e["exterior"] = False
            if best_e["neighbor"] is None:
                best_e["neighbor"] = other_idx
            eff_w = round(max(0.75, min(width, best_e["len"] - 0.08)), 2)
            hw = min(eff_w * 0.5, best_e["len"] * 0.46)
            margin = min(best_e["len"] * 0.5, hw + 0.05)
            t = 0.5 if best_e["len"] < 0.90 else max(margin, min(best_e["len"] - margin, line.project(cpt))) / best_e["len"]
            near_ops = [o for o in best_e["openings"] if abs(t - o["t"]) * best_e["len"] <= 0.95]
            if near_ops:
                # Merge close overlapping openings cleanly
                o0 = near_ops[0]
                s_a = min(o0["t"] * best_e["len"] - o0["width"] * 0.5, t * best_e["len"] - eff_w * 0.5)
                s_b = max(o0["t"] * best_e["len"] + o0["width"] * 0.5, t * best_e["len"] + eff_w * 0.5)
                s_a = max(0.04, s_a)
                s_b = min(best_e["len"] - 0.04, s_b)
                max_w = 3.20 if (o0["kind"] != "door" or kind != "door") else 2.30
                new_w = round(min(max_w, max(eff_w, o0["width"], s_b - s_a)), 2)
                new_mid = max(margin, min(best_e["len"] - margin, 0.5 * (s_a + s_b)))
                o0["t"] = round(new_mid / best_e["len"], 4)
                o0["width"] = new_w
            else:
                best_e["openings"].append({
                    "t": round(t, 4),
                    "width": eff_w,
                    "kind": kind,
                })
        return True

    def punch_pair_opening(i, j, mx, mz, kind="door", width=1.45, dir_vec=None):
        """Punch mutually-aligned, building.js-compatible openings on the closest opposing edges of room i and j."""
        pt_m = Point(mx, mz)
        best_pair = None
        best_score = 999.0
        for ei in room_edges[i]:
            if ei["len"] < 0.72:
                continue
            if dir_vec is not None:
                edx_i = (ei["x2"] - ei["x1"]) / ei["len"]
                edz_i = (ei["z2"] - ei["z1"]) / ei["len"]
                if abs(edx_i * dir_vec[0] + edz_i * dir_vec[1]) < 0.78:
                    continue
            li = LineString([(ei["x1"], ei["z1"]), (ei["x2"], ei["z2"])])
            di = li.distance(pt_m)
            if di > 2.85:
                continue
            for ej in room_edges[j]:
                if ej["len"] < 0.72:
                    continue
                if dir_vec is not None:
                    edx_j = (ej["x2"] - ej["x1"]) / ej["len"]
                    edz_j = (ej["z2"] - ej["z1"]) / ej["len"]
                    if abs(edx_j * dir_vec[0] + edz_j * dir_vec[1]) < 0.78:
                        continue
                lj = LineString([(ej["x1"], ej["z1"]), (ej["x2"], ej["z2"])])
                dj = lj.distance(pt_m)
                if dj > 2.85:
                    continue
                lij_d = li.distance(lj)
                if lij_d > 2.88:
                    continue
                ndot = ei["nx"] * ej["nx"] + ei["nz"] * ej["nz"]
                if ndot > -0.45:
                    continue
                if (ei["exterior"] or ej["exterior"]) and lij_d > 1.35 and rooms[i]["id"] != "213" and rooms[j]["id"] != "213":
                    continue
                pi_c = li.interpolate(li.project(pt_m))
                pj_c = lj.interpolate(lj.project(pt_m))
                if (pj_c.x - pi_c.x) * ei["nx"] + (pj_c.y - pi_c.y) * ei["nz"] < -0.50:
                    continue
                if (pi_c.x - pj_c.x) * ej["nx"] + (pi_c.y - pj_c.y) * ej["nz"] < -0.50:
                    continue
                nb_bonus = (-0.35 if ei["neighbor"] == j else 0.0) + (-0.35 if ej["neighbor"] == i else 0.0)
                score = di + dj + lij_d + nb_bonus
                if score < best_score:
                    best_score = score
                    best_pair = (ei, li, ej, lj)

        if best_pair is None:
            return False
        ei, li, ej, lj = best_pair
        return apply_pair_opening_on_edges(i, ei, li, j, ej, lj, mx, mz, kind=kind, width=width)

    # Synchronize initial corridor-to-corridor & 219-Suite archways across wall pairs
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

    # Build fast spatial index of all candidate room edges for 1-to-1 CAD doorway throat matching
    edge_records = []
    edge_grid = defaultdict(list)
    for ri, edges in enumerate(room_edges):
        for ei_idx, e in enumerate(edges):
            if e["len"] < 0.65:
                continue
            edx = (e["x2"] - e["x1"]) / e["len"]
            edz = (e["z2"] - e["z1"]) / e["len"]
            line = LineString([(e["x1"], e["z1"]), (e["x2"], e["z2"])])
            rec_id = len(edge_records)
            edge_records.append((ri, ei_idx, e, line, edx, edz))
            ix0 = int(math.floor((min(e["x1"], e["x2"]) - 1.8) / 4.0))
            ix1 = int(math.floor((max(e["x1"], e["x2"]) + 1.8) / 4.0))
            iz0 = int(math.floor((min(e["z1"], e["z2"]) - 1.8) / 4.0))
            iz1 = int(math.floor((max(e["z1"], e["z2"]) + 1.8) / 4.0))
            for ix in range(ix0, ix1 + 1):
                for iz in range(iz0, iz1 + 1):
                    edge_grid[(ix, iz)].append(rec_id)

    matched_cad_doors = 0
    for dx0, dz0, dx1, dz1, cad_w, dkind in door_arcs:
        mx, mz = 0.5 * (dx0 + dx1), 0.5 * (dz0 + dz1)
        tdx, tdz = (dx1 - dx0) / cad_w, (dz1 - dz0) / cad_w
        pt_m = Point(mx, mz)
        cands = []
        for rec_id in set(edge_grid.get((int(math.floor(mx / 4.0)), int(math.floor(mz / 4.0))), ())):
            ri, ei_idx, e, line, edx, edz = edge_records[rec_id]
            if abs(edx * tdx + edz * tdz) < 0.78:
                continue
            d_perp = line.distance(pt_m)
            if d_perp > 1.55:
                continue
            proj = (mx - e["x1"]) * edx + (mz - e["z1"]) * edz
            if proj < -0.32 or proj > e["len"] + 0.32:
                continue
            end_pen = 0.0 if (0.10 <= proj <= e["len"] - 0.10) else 0.25
            cands.append((ri, e, line, d_perp, proj, end_pen))

        best_match = None
        best_sc = 999.0
        for idx_a in range(len(cands)):
            ri, ea, la, da, proja, pena = cands[idx_a]
            for idx_b in range(idx_a + 1, len(cands)):
                rj, eb, lb, db, projb, penb = cands[idx_b]
                if ri == rj:
                    continue
                if ea["nx"] * eb["nx"] + ea["nz"] * eb["nz"] > -0.50:
                    continue
                lab_d = la.distance(lb)
                if lab_d > 2.60:
                    continue
                if (ea["exterior"] or eb["exterior"]) and lab_d > 1.45:
                    continue
                pa = la.interpolate(max(0.02, min(ea["len"] - 0.02, proja)))
                pb = lb.interpolate(max(0.02, min(eb["len"] - 0.02, projb)))
                if math.hypot(pb.x - pa.x, pb.y - pa.y) > 2.68:
                    continue
                if (pb.x - pa.x) * ea["nx"] + (pb.y - pa.y) * ea["nz"] < -0.48:
                    continue
                if (pa.x - pb.x) * eb["nx"] + (pa.y - pb.y) * eb["nz"] < -0.48:
                    continue
                nb_bonus = (-0.25 if ea["neighbor"] == rj else 0.0) + (-0.25 if eb["neighbor"] == ri else 0.0)
                sc = da + db + lab_d * 0.5 + pena + penb + nb_bonus
                if sc < best_sc:
                    best_sc = sc
                    best_match = (ri, ea, la, rj, eb, lb)

        if best_match is not None:
            ri, ea, la, rj, eb, lb = best_match
            both_corr = rooms[ri]["spaceType"] == "corridor" and rooms[rj]["spaceType"] == "corridor"
            op_kind = "arch" if both_corr else "door"
            target_w = min(2.25, max(1.90, cad_w * 1.02)) if dkind == "double" else min(1.75, max(1.26, cad_w * 1.06))
            apply_pair_opening_on_edges(ri, ea, la, rj, eb, lb, mx, mz, kind=op_kind, width=target_w)
            matched_cad_doors += 1

    # Exact simulation of building.js's strict 1-to-1 mutual pairedMatchByOpId so ZERO rooms get sealed in 3D!
    def build_runtime_3d_adj():
        all_ops = []
        for ri, edges in enumerate(room_edges):
            for ei_idx, e in enumerate(edges):
                if e["exterior"] or e["len"] < 0.01:
                    continue
                L = e["len"]
                edx = (e["x2"] - e["x1"]) / L
                edz = (e["z2"] - e["z1"]) / L
                iv = []
                for op in e["openings"]:
                    hw = min(op["width"] * 0.5, L * 0.47)
                    s0 = max(0.02, op["t"] * L - hw)
                    s1 = min(L - 0.02, op["t"] * L + hw)
                    if s1 - s0 >= 0.62:
                        iv.append([s0, s1, op["kind"]])
                iv.sort(key=lambda x: x[0])
                merged = []
                for item in iv:
                    if merged and item[0] <= merged[-1][1] + 0.12:
                        merged[-1][1] = max(merged[-1][1], item[1])
                    else:
                        merged.append(item)
                for s0, s1, kind in merged:
                    ms = 0.5 * (s0 + s1)
                    all_ops.append({
                        "id": len(all_ops),
                        "ri": ri,
                        "e": e,
                        "edx": edx,
                        "edz": edz,
                        "s0": s0,
                        "s1": s1,
                        "x": e["x1"] + edx * ms,
                        "z": e["z1"] + edz * ms,
                        "w": s1 - s0,
                        "nx": e["nx"],
                        "nz": e["nz"],
                        "kind": kind,
                    })

        cands = []
        for ia in range(len(all_ops)):
            oa = all_ops[ia]
            ea = oa["e"]
            for ib in range(ia + 1, len(all_ops)):
                ob = all_ops[ib]
                if ob["ri"] == oa["ri"]:
                    continue
                if oa["nx"] * ob["nx"] + oa["nz"] * ob["nz"] > -0.58:
                    continue
                perp_a = (ob["x"] - oa["x"]) * oa["nx"] + (ob["z"] - oa["z"]) * oa["nz"]
                if perp_a < -0.48 or perp_a > 2.90:
                    continue
                perp_b = (oa["x"] - ob["x"]) * ob["nx"] + (oa["z"] - ob["z"]) * ob["nz"]
                if perp_b < -0.48 or perp_b > 2.90:
                    continue
                pm_a = (ob["x"] - ea["x1"]) * oa["edx"] + (ob["z"] - ea["z1"]) * oa["edz"]
                if min(oa["s1"], pm_a + ob["w"] * 0.5) - max(oa["s0"], pm_a - ob["w"] * 0.5) < 0.58:
                    continue
                eb = ob["e"]
                pm_b = (oa["x"] - eb["x1"]) * ob["edx"] + (oa["z"] - eb["z1"]) * ob["edz"]
                if min(ob["s1"], pm_b + oa["w"] * 0.5) - max(ob["s0"], pm_b - oa["w"] * 0.5) < 0.58:
                    continue
                both_corr = rooms[oa["ri"]]["spaceType"] == "corridor" and rooms[ob["ri"]]["spaceType"] == "corridor"
                eff_kind = "arch" if both_corr else ("door" if (oa["kind"] == "door" or ob["kind"] == "door") else "arch")
                perp = max(0.0, 0.5 * (perp_a + perp_b))
                dist = math.hypot(ob["x"] - oa["x"], ob["z"] - oa["z"])
                cands.append((perp + dist * 0.35, oa, ob, eff_kind))

        cands.sort(key=lambda x: x[0])
        paired_ids = set()
        pair_doors = defaultdict(list)
        adj = defaultdict(set)
        for ri, r in enumerate(rooms):
            for e in room_edges[ri]:
                nb = e["neighbor"]
                if nb is not None and (
                    (r["is219Suite"] and rooms[nb]["is219Suite"])
                    or (r["spaceType"] == "corridor" and rooms[nb]["spaceType"] == "corridor" and e["len"] >= 1.15)
                ):
                    adj[ri].add(nb)
                    adj[nb].add(ri)

        for _, oa, ob, eff_kind in cands:
            if oa["id"] in paired_ids or ob["id"] in paired_ids:
                continue
            tx, tz = 0.5 * (oa["x"] + ob["x"]), 0.5 * (oa["z"] + ob["z"])
            if eff_kind == "door":
                pk = (min(oa["ri"], ob["ri"]), max(oa["ri"], ob["ri"]))
                if any(math.hypot(tx - kx, tz - kz) < 1.45 for kx, kz in pair_doors[pk]):
                    continue
                pair_doors[pk].append((tx, tz))
            paired_ids.add(oa["id"])
            paired_ids.add(ob["id"])
            adj[oa["ri"]].add(ob["ri"])
            adj[ob["ri"]].add(oa["ri"])
        return adj

    # Group rooms into physical contiguous building wings (distance < 2.35m) so separate rooftop
    # pavilions (Floor 3 Porter West 319 wing; Floor 4 West & East Attics) never bridge empty air,
    # while EVERY room inside each physical wing is 100% 3D-walkable!
    phys_adj = defaultdict(set)
    for i in range(len(rooms)):
        bi = room_bboxes[i]
        for j in range(i + 1, len(rooms)):
            bj = room_bboxes[j]
            if bi[2] + 2.85 < bj[0] or bj[2] + 2.85 < bi[0] or bi[3] + 2.85 < bj[1] or bj[3] + 2.85 < bi[1]:
                continue
            d_ij = rooms[i]["poly"].distance(rooms[j]["poly"])
            if d_ij < 2.35 or (d_ij < 2.85 and (rooms[i]["id"] == "213" or rooms[j]["id"] == "213")):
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
    grey_gap_links = 0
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
                # Check if Base.pdf has an actual open wall gap (cased opening / open archway) on any shared edge!
                best_gap_item = None
                for r_owner, e_idx, elen, emx, emz in elist:
                    g_len, g_mx, g_mz = longest_grey_wall_gap(room_edges[r_owner][e_idx])
                    if g_len >= 0.72 and (best_gap_item is None or g_len > best_gap_item[0]):
                        best_gap_item = (g_len, g_mx, g_mz)
                if best_gap_item is not None:
                    g_len, g_mx, g_mz = best_gap_item
                    score = 1000.0 + is_corr * 60.0 + g_len
                    cand = (score, a, b, g_mx, g_mz, True, g_len)
                else:
                    best_e = max(elist, key=lambda item: item[2])
                    score = is_corr * 100.0 + best_e[2]
                    cand = (score, a, b, best_e[3], best_e[4], False, 1.45)
                if best_cand is None or cand[0] > best_cand[0]:
                    best_cand = cand

            if best_cand is not None:
                _, a, b, mx, mz, is_gap, g_len = best_cand
                tried_pairs.add((min(a, b), max(a, b)))
                both_corr = rooms[a]["spaceType"] == "corridor" and rooms[b]["spaceType"] == "corridor"
                kind = "arch" if (both_corr or (is_gap and g_len >= 2.25)) else "door"
                w_open = min(2.35, max(1.35, g_len - 0.10)) if is_gap else 1.45
                if punch_pair_opening(a, b, mx, mz, kind=kind, width=w_open):
                    added_links += 1
                    if is_gap:
                        grey_gap_links += 1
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
                        if d < 2.85:
                            corr_bonus = -0.6 if rooms[v]["spaceType"] == "corridor" else 0.0
                            sc = d + corr_bonus
                            if best_near is None or sc < best_near[0]:
                                best_near = (sc, u, v)
                if best_near is None:
                    break
                _, u, v = best_near
                tried_pairs.add((min(u, v), max(u, v)))
                pu = rooms[u]["poly"].exterior.interpolate(rooms[u]["poly"].exterior.project(rooms[v]["poly"].representative_point()))
                pv = rooms[v]["poly"].exterior.interpolate(rooms[v]["poly"].exterior.project(pu))
                mx, mz = (pu.x + pv.x) * 0.5, (pu.y + pv.y) * 0.5
                kind = "arch" if (rooms[u]["spaceType"] == "corridor" and rooms[v]["spaceType"] == "corridor") else "door"
                if punch_pair_opening(u, v, mx, mz, kind=kind, width=1.45):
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
    print(
        f"  Floor {fl}: {len(rooms)} rooms across {len(wings)} wing(s) [{', '.join(wing_stats)} 3D-walkable] "
        f"(CAD doors={matched_cad_doors}, open wall-gaps={grey_gap_links}, fallback={added_links - grey_gap_links}), "
        f"{ext_count} ext edges, {open_count // 2} doorways"
    )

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
                cand_x = best_pt[0] - 2.65
                chosen = None
                for cand_z in [-2.30, -2.80, -1.80, -3.50, -4.08, -1.20]:
                    for dx in [0.0, -0.5, -1.0, -1.5]:
                        pt = Point(cand_x + dx, cand_z)
                        if poly.contains(pt) and poly.exterior.distance(pt) >= 0.85:
                            chosen = (round(cand_x + dx, 2), round(cand_z, 2))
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
                r["dept"] = "FMS Operations – Maintenance"
                existing_ids.add("176")
            elif fl_id == "2" and r["spaceType"] == "corridor" and r["areaSqFt"] > 5000 and "275" not in existing_ids:
                r["id"] = "275"
                r["dept"] = "FMS Operations – Maintenance"
                existing_ids.add("275")

    def room_door_points(fl_obj, r):
        """Collect all doorway/archway centers affecting room r (both on r's edges and neighbor openings)."""
        pts = []
        b = Polygon(r["polygon"]).bounds
        for rm in fl_obj["rooms"]:
            for e in rm["edges"]:
                if e.get("exterior") or not e.get("openings"):
                    continue
                for op in e["openings"]:
                    ox = e["x1"] + (e["x2"] - e["x1"]) * op["t"]
                    oz = e["z1"] + (e["z2"] - e["z1"]) * op["t"]
                    if b[0] - 1.5 <= ox <= b[2] + 1.5 and b[1] - 1.5 <= oz <= b[3] + 1.5:
                        pts.append((ox, oz))
        return pts

    def safe_interior_point(poly, target_x, target_z, min_wall_clear=0.56, door_pts=None):
        """
        Return (x, z) guaranteed strictly INSIDE poly with >= min_wall_clear clearance from walls,
        doorway clearance (>= 1.45m wherever possible for compact 0.68m ladders), AND tight proximity
        to (target_x, target_z) so corridor landings never drift to the opposite side of a hallway!
        """
        door_pts = door_pts or []

        def min_door_d(px, pz):
            return min((math.hypot(px - dx, pz - dz) for dx, dz in door_pts), default=99.0)

        tpt = Point(target_x, target_z)
        for max_drift in (2.6, 4.8, 9.0, 999.0):
            for min_dd in (1.48, 1.15, 0.88, 0.0):
                for inset in (0.85, 0.62, 0.46):
                    eroded = poly.buffer(-inset)
                    if eroded.is_empty or eroded.area <= 0.04:
                        continue
                    geoms = list(eroded.geoms) if isinstance(eroded, MultiPolygon) else [eroded]
                    best_pt = None
                    best_sc = 1e9
                    for g in geoms:
                        gb = g.bounds
                        if max_drift < 100.0 and (
                            gb[2] < target_x - max_drift or gb[0] > target_x + max_drift
                            or gb[3] < target_z - max_drift or gb[1] > target_z + max_drift
                        ):
                            continue
                        cands = [tpt if g.contains(tpt) else g.exterior.interpolate(g.exterior.project(tpt)), g.representative_point()]
                        lo_x = max(gb[0], target_x - min(max_drift, 10.0))
                        hi_x = min(gb[2], target_x + min(max_drift, 10.0))
                        lo_z = max(gb[1], target_z - min(max_drift, 10.0))
                        hi_z = min(gb[3], target_z + min(max_drift, 10.0))
                        step = 0.55
                        gx = lo_x
                        while gx <= hi_x + 1e-6:
                            gz = lo_z
                            while gz <= hi_z + 1e-6:
                                gp = Point(gx, gz)
                                if g.contains(gp):
                                    cands.append(gp)
                                gz += step
                            gx += step
                        for cand in cands:
                            rx, rz = round(cand.x, 2), round(cand.y, 2)
                            drift = math.hypot(rx - target_x, rz - target_z)
                            if drift > max_drift:
                                continue
                            rpt = Point(rx, rz)
                            if not poly.contains(rpt):
                                continue
                            if poly.exterior.distance(rpt) < min(min_wall_clear, inset * 0.85):
                                continue
                            dd = min_door_d(rx, rz)
                            if dd < min_dd:
                                continue
                            sc = drift - min(dd, 2.2) * 0.18
                            if sc < best_sc:
                                best_sc = sc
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
                if r and r["spaceType"] not in ("restroom", "food"):
                    poly = Polygon(r["polygon"])
                    dpts = room_door_points(fl_obj, r)
                    pt = safe_interior_point(poly, target_x, target_z, min_wall_clear=0.48, door_pts=dpts)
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
                if poly.distance(Point(target_x, target_z)) > max_dist:
                    continue
                dpts = room_door_points(fl_obj, r)
                pt = safe_interior_point(poly, target_x, target_z, door_pts=dpts)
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
            "name": "Baker Grand Stairwell (South · Room 188)",
            "style": "curved",
            "yaw": 0.0,
            "floors": [
                ("A", 130.0, 4.2, ["A70"], False),
                ("1", 130.0, 5.2, ["188"], False),
                ("2", 130.0, 5.2, ["275"], False),
                ("3", 130.0, 4.8, ["389"], False),
            ],
        },
        {
            "id": "baker_north_stair",
            "name": "Baker East Attic Stairwell (North · 186A / 488)",
            "style": "straight",
            "yaw": 0.0,
            "floors": [
                ("1", 98.5, -8.8, ["186A"], False),
                ("2", 98.5, -8.8, ["284"], False),
                ("3", 99.5, -8.8, ["388A"], False),
                ("4", 100.0, -8.8, ["488", "446"], False),
            ],
        },
        {
            "id": "psych_wing_stair",
            "name": "Baker Central Stairwell (North · 180A / 282 / 436)",
            "style": "straight",
            "yaw": 0.0,
            "floors": [
                ("1", 41.5, -8.8, ["180A"], False),
                ("2", 41.5, -8.8, ["282"], False),
                ("3", 43.5, -8.8, ["382A"], False),
                ("4", 37.5, -6.2, ["436", "485"], False),
            ],
        },
        {
            "id": "adamson_south_stair",
            "name": "Adamson Wing Stairwell (South · A36N / 136D)",
            "style": "straight",
            "yaw": 0.0,
            "floors": [
                ("A", 39.8, 4.6, ["A36N"], False),
                ("1", 39.8, 4.6, ["136D"], False),
            ],
        },
        {
            "id": "spine_north_stair",
            "name": "Central Spine North Stairwell (B46 / 177C / 280)",
            "style": "straight",
            "yaw": 0.0,
            "floors": [
                ("B", -13.5, -4.6, ["B46"], False),
                ("A", -13.5, -3.8, ["A80"], False),
                ("1", -14.8, -8.8, ["177C"], False),
                ("2", -13.5, -8.8, ["280"], False),
                ("3", -11.0, -8.8, ["382A"], False),
            ],
        },
        {
            "id": "central_stair",
            "name": "South Administration Stairwell (132T / 232R / 434C)",
            "style": "straight",
            "yaw": 0.0,
            "floors": [
                ("1", 2.2, 11.4, ["132T"], False),
                ("2", 2.2, 11.2, ["232R"], False),
                ("3", 3.5, 4.3, ["384C", "384D"], False),
                ("4", 5.0, 2.7, ["434C", "4-Hall4"], False),
            ],
        },
        {
            "id": "porter_west_stair",
            "name": "Porter West Stairwell (South · A43 / 110B / 277)",
            "style": "straight",
            "yaw": math.pi * 0.5,
            "floors": [
                ("A", -77.5, 3.8, ["A43"], False),
                ("1", -77.5, 3.8, ["110B"], False),
                ("2", -77.5, 3.8, ["277"], False),
            ],
        },
        {
            "id": "suite219_stair",
            "name": "Porter Far-West Stairwell (North · 219 & 319 Suites)",
            "style": "straight",
            "yaw": math.pi * 0.5,
            "floors": [
                ("A", -98.5, -7.2, ["A46"], False),
                ("1", -98.5, -5.8, ["176"], False),
                ("2", -98.5, -6.5, ["275"], False),
                ("3", -98.6, -7.2, ["380C"], False),
            ],
        },
        {
            "id": "porter_south_stair",
            "name": "Porter South Stairwell (107L / 200)",
            "style": "straight",
            "yaw": 0.0,
            "floors": [
                ("1", -130.4, 25.8, ["107L"], False),
                ("2", -130.6, 25.8, ["200", "202", "203"], True),
            ],
        },
    ]

    used_landings = defaultdict(list)
    stairs = []
    for sd in stair_defs:
        landings = []
        for fl_id, tx, tz, prefs, allow_fb in sd["floors"]:
            pt = nearest_landing(
                fl_id, tx, tz, prefer_room_ids=prefs, max_dist=14.0,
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
        ("Central Spine Lift", "central", -8.0, -3.2, [("B", False), ("A", False), ("1", False), ("2", False), ("3", False)]),
        ("Porter West Lift (219 Suite)", "porter_west", -103.6, -7.4, [("A", False), ("1", False), ("2", False), ("3", False)]),
    ]

    lifts = []
    for name, sid, tx, tz, fl_specs in shaft_defs:
        stops = []
        for fl_id, allow_fb in fl_specs:
            pt = nearest_landing(
                fl_id, tx, tz, max_dist=16.0,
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
