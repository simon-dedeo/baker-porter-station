"""
Deterministic Vector CAD Post-Processing & Circulation Alignment for Baker-Porter Station.
Invoked automatically by extract_floorplans.py so regenerating from the CMU ESIM PDFs
produces 100% of verified room splits, spaceType/dept fixes, paired CAD doors, genuine
open walls, walk-in elevator cabs, and blueprint stairwells across all 8 levels
(C, B, B.5, A, 1, 2, 3, 4) with zero drift.
"""

import math
import os
from collections import defaultdict, deque

import pdfplumber
from shapely.geometry import LineString, MultiPolygon, Point, Polygon

ALL_FLOOR_IDS = ("C", "B", "B.5", "A", "1", "2", "3", "4")


def make_edges_for_poly(pts, rooms, self_idx):
    poly = Polygon(pts)
    bboxes = [Polygon(r["polygon"]).bounds for r in rooms]
    edges = []
    n = len(pts)
    for k in range(n):
        x1, z1 = pts[k]
        x2, z2 = pts[(k + 1) % n]
        dx, dz = x2 - x1, z2 - z1
        L = math.hypot(dx, dz)
        if L < 0.08:
            continue
        nx, nz = dz / L, -dx / L
        mx, mz = 0.5 * (x1 + x2), 0.5 * (z1 + z2)
        if poly.contains(Point(mx + nx * 0.05, mz + nz * 0.05)) and not poly.contains(Point(mx - nx * 0.05, mz - nz * 0.05)):
            nx, nz = -nx, -nz
        nb = None
        for probe in (0.04, 0.22, 0.45, 0.85, 1.30):
            px, pz = mx + nx * probe, mz + nz * probe
            pt = Point(px, pz)
            for j, rj in enumerate(rooms):
                if j == self_idx:
                    continue
                b = bboxes[j]
                if px < b[0] - 0.2 or px > b[2] + 0.2 or pz < b[1] - 0.2 or pz > b[3] + 0.2:
                    continue
                if Polygon(rj["polygon"]).contains(pt):
                    nb = j
                    break
            if nb is not None:
                break
        edges.append({
            "x1": round(x1, 3), "z1": round(z1, 3),
            "x2": round(x2, 3), "z2": round(z2, 3),
            "nx": round(nx, 4), "nz": round(nz, 4),
            "len": round(L, 3),
            "exterior": nb is None,
            "neighbor": nb,
            "openings": [],
        })
    return edges


def refresh_neighbors_near(rooms, target_indices):
    polys = [Polygon(r["polygon"]) for r in rooms]
    bboxes = [p.bounds for p in polys]
    t_bounds = [bboxes[i] for i in target_indices]
    for i, r in enumerate(rooms):
        bi = bboxes[i]
        if not any(not (bi[2] + 2.5 < tb[0] or tb[2] + 2.5 < bi[0] or bi[3] + 2.5 < tb[1] or tb[3] + 2.5 < bi[1]) for tb in t_bounds):
            continue
        for e in r["edges"]:
            if e["exterior"]:
                continue
            mx, mz = 0.5 * (e["x1"] + e["x2"]), 0.5 * (e["z1"] + e["z2"])
            nx, nz = e["nx"], e["nz"]
            nb = None
            for probe in (0.04, 0.22, 0.45, 0.85, 1.30):
                px, pz = mx + nx * probe, mz + nz * probe
                pt = Point(px, pz)
                for j, p in enumerate(polys):
                    if j == i:
                        continue
                    b = bboxes[j]
                    if px < b[0] - 0.2 or px > b[2] + 0.2 or pz < b[1] - 0.2 or pz > b[3] + 0.2:
                        continue
                    if p.contains(pt):
                        nb = j
                        break
                if nb is not None:
                    break
            if nb is not None:
                e["neighbor"] = nb


def stamp_pair_opening(rooms, id_a, id_b, mx, mz, kind="door", width=1.40, replace_existing_near=True):
    ia = next((i for i, r in enumerate(rooms) if r["id"] == id_a), None)
    ib = next((i for i, r in enumerate(rooms) if r["id"] == id_b), None)
    if ia is None or ib is None:
        return False
    pt_m = Point(mx, mz)
    best = None
    best_sc = 999.0
    for ei in rooms[ia]["edges"]:
        if ei["len"] < 0.70:
            continue
        li = LineString([(ei["x1"], ei["z1"]), (ei["x2"], ei["z2"])])
        di = li.distance(pt_m)
        if di > 2.6:
            continue
        for ej in rooms[ib]["edges"]:
            if ej["len"] < 0.70:
                continue
            lj = LineString([(ej["x1"], ej["z1"]), (ej["x2"], ej["z2"])])
            dj = lj.distance(pt_m)
            if dj > 2.6:
                continue
            if ei["nx"] * ej["nx"] + ei["nz"] * ej["nz"] > -0.52:
                continue
            lij = li.distance(lj)
            if lij > 2.75:
                continue
            pi = li.interpolate(li.project(pt_m))
            pj = lj.interpolate(lj.project(pt_m))
            if (pj.x - pi.x) * ei["nx"] + (pj.y - pi.y) * ei["nz"] < -0.45:
                continue
            if (pi.x - pj.x) * ej["nx"] + (pi.y - pj.y) * ej["nz"] < -0.45:
                continue
            sc = di + dj + lij * 0.6 + (-0.3 if ei["neighbor"] == ib else 0.0) + (-0.3 if ej["neighbor"] == ia else 0.0)
            if sc < best_sc:
                best_sc = sc
                best = (ei, li, ej, lj)
    if best is None:
        return False
    ei, li, ej, lj = best
    is_seamless = kind == "seamless"
    cap_f = 0.50 if is_seamless else (0.485 if kind == "open_wall" else 0.46)
    end_pad = 0.0 if is_seamless else 0.04
    hw_i = min(width * 0.5, ei["len"] * cap_f)
    hw_j = min(width * 0.5, ej["len"] * cap_f)
    mi = min(ei["len"] * 0.5, hw_i + end_pad)
    mj = min(ej["len"] * 0.5, hw_j + end_pad)
    pi = li.interpolate(max(mi, min(ei["len"] - mi, li.project(pt_m))))
    pj = lj.interpolate(max(mj, min(ej["len"] - mj, lj.project(pi))))
    pi = li.interpolate(max(mi, min(ei["len"] - mi, li.project(pj))))
    cpt = Point(0.5 * (pi.x + pj.x), 0.5 * (pi.y + pj.y))

    for e, line, other_idx in ((ei, li, ib), (ej, lj, ia)):
        e["exterior"] = False
        if e["neighbor"] is None:
            e["neighbor"] = other_idx
        eff_w = round(max(0.75, min(width, e["len"] - (0.0 if is_seamless else (0.06 if kind == "open_wall" else 0.08)))), 3)
        hw = min(eff_w * 0.5, e["len"] * cap_f)
        margin = min(e["len"] * 0.5, hw + end_pad)
        t = 0.5 if e["len"] < 0.88 else round(max(margin, min(e["len"] - margin, line.project(cpt))) / e["len"], 4)
        if replace_existing_near:
            e["openings"] = [o for o in e["openings"] if abs(o["t"] - t) * e["len"] > max(1.05, 0.5 * eff_w)]
        e["openings"].append({"t": t, "width": eff_w, "kind": kind})
    return True


def remove_pair_doors(rooms, id_a, id_b, near_xy=None):
    ia = next((i for i, r in enumerate(rooms) if r["id"] == id_a), None)
    ib = next((i for i, r in enumerate(rooms) if r["id"] == id_b), None)
    if ia is None or ib is None:
        return 0
    removed = 0
    for src, dst in ((ia, ib), (ib, ia)):
        for e in rooms[src]["edges"]:
            if e["neighbor"] != dst and near_xy is None:
                continue
            L = e["len"]
            edx, edz = (e["x2"] - e["x1"]) / max(1e-6, L), (e["z2"] - e["z1"]) / max(1e-6, L)
            kept = []
            for o in e["openings"]:
                ox = e["x1"] + edx * (o["t"] * L)
                oz = e["z1"] + edz * (o["t"] * L)
                if near_xy is not None:
                    if math.hypot(ox - near_xy[0], oz - near_xy[1]) <= 1.35:
                        removed += 1
                        continue
                elif e["neighbor"] == dst:
                    removed += 1
                    continue
                kept.append(o)
            e["openings"] = kept
    return removed


def simulate_building_js_adj(rooms):
    """Exact replica of BuildingEngine's Step 1 + Step 1b + Step 2 + Step 2b 1-to-1 pairing."""
    n = len(rooms)
    synced = [[dict(o) for o in e.get("openings", [])] for r in rooms for e in r["edges"]]
    offsets = []
    cur = 0
    for r in rooms:
        offsets.append(cur)
        cur += len(r["edges"])

    def s_ops(ri, ei):
        return synced[offsets[ri] + ei]

    for ri, r in enumerate(rooms):
        for ei, e in enumerate(r["edges"]):
            if e["exterior"] or not e.get("openings") or e["len"] < 0.68:
                continue
            L = e["len"]
            edx, edz = (e["x2"] - e["x1"]) / L, (e["z2"] - e["z1"]) / L
            for op in e["openings"]:
                is_sm = op["kind"] == "seamless"
                halfW = min(op["width"] * 0.5, L * (0.50 if is_sm else 0.46))
                pad0 = 0.0 if is_sm else 0.02
                oStart = max(pad0, op["t"] * L - halfW)
                oEnd = min(L - pad0, op["t"] * L + halfW)
                ow = oEnd - oStart
                if ow < 0.62:
                    continue
                mx = e["x1"] + edx * ((oStart + oEnd) * 0.5)
                mz = e["z1"] + edz * ((oStart + oEnd) * 0.5)
                best, best_sc = None, 999.0
                for rj, r2 in enumerate(rooms):
                    if rj == ri:
                        continue
                    for ej, e2 in enumerate(r2["edges"]):
                        if e2["exterior"] or e2["len"] < 0.68:
                            continue
                        if e["nx"] * e2["nx"] + e["nz"] * e2["nz"] > -0.60:
                            continue
                        L2 = e2["len"]
                        dx2, dz2 = (e2["x2"] - e2["x1"]) / L2, (e2["z2"] - e2["z1"]) / L2
                        proj = (mx - e2["x1"]) * dx2 + (mz - e2["z1"]) * dz2
                        if proj < -0.08 or proj > L2 + 0.08:
                            continue
                        clProj = max(0.05, min(L2 - 0.05, proj))
                        px, pz = e2["x1"] + dx2 * clProj, e2["z1"] + dz2 * clProj
                        perp = (px - mx) * e["nx"] + (pz - mz) * e["nz"]
                        if perp < -0.48 or perp > 2.45:
                            continue
                        sc = abs(perp) + abs((px - mx) * edx + (pz - mz) * edz)
                        if sc < best_sc:
                            best_sc = sc
                            best = (rj, ej, L2, clProj / L2, ow, op["kind"])
                if best:
                    rj, ej, L2, t2, ow_b, kind_b = best
                    dst = s_ops(rj, ej)
                    maxW = L2 if kind_b == "seamless" else (max(0.8, L2 - 0.10) if kind_b == "open_wall" else (3.85 if kind_b in ("arch", "orb_arch") else 2.30))
                    merged = False
                    pad_m = 0.0 if kind_b == "seamless" else 0.03
                    for exOp in dst:
                        if abs(exOp["t"] - t2) * L2 < 0.95:
                            a0 = max(pad_m, min(exOp["t"] * L2 - exOp["width"] * 0.5, t2 * L2 - ow_b * 0.5))
                            a1 = min(L2 - pad_m, max(exOp["t"] * L2 + exOp["width"] * 0.5, t2 * L2 + ow_b * 0.5))
                            exOp["t"] = ((a0 + a1) * 0.5) / L2
                            exOp["width"] = min(maxW, a1 - a0)
                            if kind_b == "seamless":
                                exOp["kind"] = "seamless"
                            merged = True
                            break
                    if not merged:
                        dst.append({"t": t2, "width": min(ow_b, L2 - (0.0 if kind_b == "seamless" else 0.06)), "kind": kind_b})

    for ri, r1 in enumerate(rooms):
        if r1["spaceType"] != "corridor":
            continue
        for ei, e1 in enumerate(r1["edges"]):
            if e1["exterior"] or e1["len"] < 1.15:
                continue
            L1 = e1["len"]
            dx1, dz1 = (e1["x2"] - e1["x1"]) / L1, (e1["z2"] - e1["z1"]) / L1
            for rj in range(ri + 1, n):
                r2 = rooms[rj]
                if r2["spaceType"] != "corridor":
                    continue
                for ej, e2 in enumerate(r2["edges"]):
                    if e2["exterior"] or e2["len"] < 1.15:
                        continue
                    if e1["nx"] * e2["nx"] + e1["nz"] * e2["nz"] > -0.65:
                        continue
                    p0 = (e2["x1"] - e1["x1"]) * dx1 + (e2["z1"] - e1["z1"]) * dz1
                    p1 = (e2["x2"] - e1["x1"]) * dx1 + (e2["z2"] - e1["z1"]) * dz1
                    ov0, ov1 = max(0.06, min(p0, p1)), min(L1 - 0.06, max(p0, p1))
                    if ov1 - ov0 < 1.00:
                        continue
                    mid1 = 0.5 * (ov0 + ov1)
                    mx1, mz1 = e1["x1"] + dx1 * mid1, e1["z1"] + dz1 * mid1
                    L2 = e2["len"]
                    dx2, dz2 = (e2["x2"] - e2["x1"]) / L2, (e2["z2"] - e2["z1"]) / L2
                    mid2 = max(0.06, min(L2 - 0.06, (mx1 - e2["x1"]) * dx2 + (mz1 - e2["z1"]) * dz2))
                    mx2, mz2 = e2["x1"] + dx2 * mid2, e2["z1"] + dz2 * mid2
                    perp = (mx2 - mx1) * e1["nx"] + (mz2 - mz1) * e1["nz"]
                    if perp < -0.20 or perp > 0.78:
                        continue
                    already = any(r1["edges"][idx]["neighbor"] == rj and len(s_ops(ri, idx)) > 0 for idx in range(len(r1["edges"]))) or \
                              any(r2["edges"][idx]["neighbor"] == ri and len(s_ops(rj, idx)) > 0 for idx in range(len(r2["edges"])))
                    if already:
                        continue
                    archW = min(3.85, (ov1 - ov0) - 0.04)
                    s_ops(ri, ei).append({"t": mid1 / L1, "width": archW, "kind": "arch"})
                    s_ops(rj, ej).append({"t": mid2 / L2, "width": archW, "kind": "arch"})

    all_ops = []
    for ri, r in enumerate(rooms):
        for ei, e in enumerate(r["edges"]):
            if e["exterior"] or e["len"] < 0.01:
                continue
            L = e["len"]
            edx, edz = (e["x2"] - e["x1"]) / L, (e["z2"] - e["z1"]) / L
            iv = []
            for op in s_ops(ri, ei):
                is_sm = op["kind"] == "seamless"
                capF = 0.50 if is_sm else (0.49 if op["kind"] == "open_wall" else 0.47)
                hw = min(op["width"] * 0.5, L * capF)
                pad0 = 0.0 if is_sm else 0.02
                s0 = max(pad0, op["t"] * L - hw)
                s1 = min(L - pad0, op["t"] * L + hw)
                if s1 - s0 >= 0.62:
                    iv.append([s0, s1, op["kind"]])
            iv.sort(key=lambda x: x[0])
            merged = []
            for it in iv:
                if merged and it[0] <= merged[-1][1] + 0.12:
                    merged[-1][1] = max(merged[-1][1], it[1])
                    if it[2] == "seamless":
                        merged[-1][2] = "seamless"
                    elif it[2] == "open_wall" and merged[-1][2] != "seamless":
                        merged[-1][2] = "open_wall"
                else:
                    merged.append(it)
            for s0, s1, knd in merged:
                ms = 0.5 * (s0 + s1)
                all_ops.append({
                    "id": len(all_ops), "ri": ri, "ei": ei, "e": e, "edx": edx, "edz": edz,
                    "s0": s0, "s1": s1, "x": e["x1"] + edx * ms, "z": e["z1"] + edz * ms,
                    "w": s1 - s0, "nx": e["nx"], "nz": e["nz"], "kind": knd
                })

    cands = []
    for i in range(len(all_ops)):
        oa = all_ops[i]
        ea = oa["e"]
        for j in range(i + 1, len(all_ops)):
            ob = all_ops[j]
            if ob["ri"] == oa["ri"]:
                continue
            if oa["nx"] * ob["nx"] + oa["nz"] * ob["nz"] > -0.58:
                continue
            perpA = (ob["x"] - oa["x"]) * oa["nx"] + (ob["z"] - oa["z"]) * oa["nz"]
            if perpA < -0.48 or perpA > 2.90:
                continue
            perpB = (oa["x"] - ob["x"]) * ob["nx"] + (oa["z"] - ob["z"]) * ob["nz"]
            if perpB < -0.48 or perpB > 2.90:
                continue
            pmA = (ob["x"] - ea["x1"]) * oa["edx"] + (ob["z"] - ea["z1"]) * oa["edz"]
            if min(oa["s1"], pmA + ob["w"] * 0.5) - max(oa["s0"], pmA - ob["w"] * 0.5) < 0.58:
                continue
            eb = ob["e"]
            pmB = (oa["x"] - eb["x1"]) * ob["edx"] + (oa["z"] - eb["z1"]) * ob["edz"]
            if min(ob["s1"], pmB + oa["w"] * 0.5) - max(ob["s0"], pmB - oa["w"] * 0.5) < 0.58:
                continue
            both_corr = rooms[oa["ri"]]["spaceType"] == "corridor" and rooms[ob["ri"]]["spaceType"] == "corridor"
            eff = "seamless" if (oa["kind"] == "seamless" or ob["kind"] == "seamless") else (
                "open_wall" if (oa["kind"] == "open_wall" or ob["kind"] == "open_wall") else (
                    "elevator_door" if (oa["kind"] == "elevator_door" or ob["kind"] == "elevator_door") else (
                        "arch" if both_corr else ("door" if (oa["kind"] == "door" or ob["kind"] == "door") else "arch")
                    )
                )
            )
            perp = max(0.0, 0.5 * (perpA + perpB))
            dist = math.hypot(ob["x"] - oa["x"], ob["z"] - oa["z"])
            cands.append((perp + dist * 0.35, oa, ob, eff))

    cands.sort(key=lambda x: x[0])
    paired = set()
    pair_doors = defaultdict(list)
    adj = defaultdict(set)
    for ri, r in enumerate(rooms):
        if r.get("is219Suite"):
            for e in r["edges"]:
                nb = e["neighbor"]
                if nb is not None and rooms[nb].get("is219Suite"):
                    adj[ri].add(nb)
                    adj[nb].add(ri)
    for _, oa, ob, eff in cands:
        if oa["id"] in paired or ob["id"] in paired:
            continue
        tx, tz = 0.5 * (oa["x"] + ob["x"]), 0.5 * (oa["z"] + ob["z"])
        if eff == "door":
            pk = (min(oa["ri"], ob["ri"]), max(oa["ri"], ob["ri"]))
            if any(math.hypot(tx - kx, tz - kz) < 1.45 for kx, kz in pair_doors[pk]):
                continue
            pair_doors[pk].append((tx, tz))
        paired.add(oa["id"])
        paired.add(ob["id"])
        adj[oa["ri"]].add(ob["ri"])
        adj[ob["ri"]].add(oa["ri"])
    return adj


def compute_wings(rooms):
    polys = [Polygon(r["polygon"]) for r in rooms]
    bboxes = [p.bounds for p in polys]
    phys = defaultdict(set)
    for i in range(len(rooms)):
        bi = bboxes[i]
        for j in range(i + 1, len(rooms)):
            bj = bboxes[j]
            if bi[2] + 2.85 < bj[0] or bj[2] + 2.85 < bi[0] or bi[3] + 2.85 < bj[1] or bj[3] + 2.85 < bi[1]:
                continue
            d = polys[i].distance(polys[j])
            if d < 2.35 or (d < 2.85 and (rooms[i]["id"] == "213" or rooms[j]["id"] == "213")):
                phys[i].add(j)
                phys[j].add(i)
    wings, seen = [], set()
    for s in range(len(rooms)):
        if s in seen:
            continue
        comp, q = {s}, deque([s])
        seen.add(s)
        while q:
            u = q.popleft()
            for v in phys[u]:
                if v not in seen:
                    seen.add(v)
                    comp.add(v)
                    q.append(v)
        wings.append(sorted(comp))
    return wings


def all_wings_connected(rooms, wings):
    adj = simulate_building_js_adj(rooms)
    for w in wings:
        ws = set(w)
        vis, q = {w[0]}, deque([w[0]])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if v in ws and v not in vis:
                    vis.add(v)
                    q.append(v)
        if len(vis) != len(w):
            return False, [rooms[i]["id"] for i in w if i not in vis]
    return True, []


def _get_room(fl_obj, rid):
    for i, r in enumerate(fl_obj["rooms"]):
        if r["id"] == rid:
            return i, r
    raise KeyError(f"Room {rid} not found on floor {fl_obj['id']}")


def _clear_all_ops_involving(fl_obj, cab_idx):
    cab = fl_obj["rooms"][cab_idx]
    xs = [p[0] for p in cab["polygon"]]
    zs = [p[1] for p in cab["polygon"]]
    x0, x1, z0, z1 = min(xs) - 0.85, max(xs) + 0.85, min(zs) - 0.85, max(zs) + 0.85
    for e in cab["edges"]:
        e["openings"] = []
    for ri, r in enumerate(fl_obj["rooms"]):
        if ri == cab_idx:
            continue
        for e in r["edges"]:
            if not e.get("openings"):
                continue
            kept = []
            for o in e["openings"]:
                ox = e["x1"] + (e["x2"] - e["x1"]) * o["t"]
                oz = e["z1"] + (e["z2"] - e["z1"]) * o["t"]
                if not (x0 <= ox <= x1 and z0 <= oz <= z1):
                    kept.append(o)
            e["openings"] = kept


def _set_paired_opening(fl_obj, r1_id, r2_id, target_x, target_z, width, kind):
    i1, r1 = _get_room(fl_obj, r1_id)
    i2, r2 = _get_room(fl_obj, r2_id)

    def best_edge(room):
        best = None
        best_d = 1e9
        for ei, e in enumerate(room["edges"]):
            if e["len"] < 0.68:
                continue
            L = e["len"]
            dx, dz = (e["x2"] - e["x1"]) / L, (e["z2"] - e["z1"]) / L
            proj = max(0.08, min(L - 0.08, (target_x - e["x1"]) * dx + (target_z - e["z1"]) * dz))
            px, pz = e["x1"] + dx * proj, e["z1"] + dz * proj
            d = math.hypot(px - target_x, pz - target_z)
            # Strongly prefer interior edges; only consider an edge flagged exterior if right at target (<1.55m)
            score = d + (0.45 if e.get("exterior") else 0.0)
            if d < 1.65 and score < best_d:
                best_d = score
                best = (ei, e, proj / L, L)
        return best

    b1 = best_edge(r1)
    b2 = best_edge(r2)
    assert b1 and b2, f"No matching edges for {r1_id} <-> {r2_id} on Floor {fl_obj['id']}"
    _, e1, t1, L1 = b1
    _, e2, t2, L2 = b2
    e1["exterior"] = False
    e2["exterior"] = False
    e1["neighbor"] = i2
    e2["neighbor"] = i1
    w1 = round(min(width, L1 * 0.90), 3)
    w2 = round(min(width, L2 * 0.90), 3)
    e1["openings"] = [o for o in e1.get("openings", []) if abs(o["t"] - t1) * L1 > 1.1]
    e2["openings"] = [o for o in e2.get("openings", []) if abs(o["t"] - t2) * L2 > 1.1]
    e1["openings"].append({"t": round(t1, 4), "width": w1, "kind": kind})
    e2["openings"].append({"t": round(t2, 4), "width": w2, "kind": kind})


def _fix_229d_corridor_notches(f2_rooms):
    """
    In BP-2-ESIM-Type.pdf, 0.15m doorway threshold boxes on both sides of 229D left tiny notches
    in 275's polygon at x=-26.924 and x=-20.687 (z=-22.805..-23.267), splitting 275's opposing walls
    into <0.74m stubs that could not pair with 229D's two CAD single doors. Straighten those 4 notch
    vertices on 275 while preserving all openings on unaffected edges of 275.
    """
    idx_275 = next((i for i, r in enumerate(f2_rooms) if r["id"] == "275"), None)
    if idx_275 is None:
        return
    r275 = f2_rooms[idx_275]
    old_edges = r275["edges"]
    new_poly = []
    for x, z in r275["polygon"]:
        if -23.35 < z < -22.72 and (abs(x + 26.924) < 0.08 or abs(x + 20.687) < 0.08):
            continue
        if new_poly and math.hypot(x - new_poly[-1][0], z - new_poly[-1][1]) < 0.02:
            continue
        new_poly.append([x, z])
    # Remove collinear middle vertices created by removing the notches
    cleaned = []
    m = len(new_poly)
    for k in range(m):
        p_prev = new_poly[(k - 1) % m]
        p_cur = new_poly[k]
        p_next = new_poly[(k + 1) % m]
        v1x, v1z = p_cur[0] - p_prev[0], p_cur[1] - p_prev[1]
        v2x, v2z = p_next[0] - p_cur[0], p_next[1] - p_cur[1]
        l1, l2 = math.hypot(v1x, v1z), math.hypot(v2x, v2z)
        if l1 > 1e-4 and l2 > 1e-4:
            cross = abs(v1x * v2z - v1z * v2x) / (l1 * l2)
            dot = (v1x * v2x + v1z * v2z) / (l1 * l2)
            if cross < 0.035 and dot > 0.98 and -24.2 < p_cur[1] < -21.8 and (-27.0 < p_cur[0] < -20.5):
                continue
        cleaned.append(p_cur)

    r275["polygon"] = cleaned
    rebuilt = make_edges_for_poly(cleaned, f2_rooms, idx_275)
    # Copy back exact exterior/neighbor flags and openings onto all unchanged edges of 275!
    for ne in rebuilt:
        matched_exact = False
        for oe in old_edges:
            if math.hypot(ne["x1"] - oe["x1"], ne["z1"] - oe["z1"]) < 0.06 and math.hypot(ne["x2"] - oe["x2"], ne["z2"] - oe["z2"]) < 0.06:
                ne["exterior"] = oe["exterior"]
                ne["neighbor"] = oe["neighbor"]
                ne["openings"] = [dict(o) for o in oe.get("openings", [])]
                matched_exact = True
                break
        if matched_exact:
            continue
        # For the two straightened edges beside 229D, they are strictly interior corridor walls:
        if -27.2 < min(ne["x1"], ne["x2"]) and max(ne["x1"], ne["x2"]) < -20.5 and -24.2 < min(ne["z1"], ne["z2"]):
            ne["exterior"] = False
        for oe in old_edges:
            if not oe.get("openings"):
                continue
            # Preserve openings on the northern half of merged (-26.77,-23.861)->(-26.685,-17.493) edge!
            if -27.0 < ne["x1"] < -26.5 and -27.0 < oe["x1"] < -26.5 and ne["len"] > oe["len"] + 0.5 and oe["len"] > 4.0:
                L_new = ne["len"]
                dx, dz = (ne["x2"] - ne["x1"]) / L_new, (ne["z2"] - ne["z1"]) / L_new
                for o in oe["openings"]:
                    ox = oe["x1"] + (oe["x2"] - oe["x1"]) * o["t"]
                    oz = oe["z1"] + (oe["z2"] - oe["z1"]) * o["t"]
                    proj = (ox - ne["x1"]) * dx + (oz - ne["z1"]) * dz
                    if 0.2 < proj < L_new - 0.2:
                        ne["openings"].append({"t": round(proj / L_new, 4), "width": o["width"], "kind": o["kind"]})
                        ne["exterior"] = False
    r275["edges"] = rebuilt
    refresh_neighbors_near(f2_rooms, [idx_275])


def _fix_384_and_384c_separation(f3_rooms):
    """
    On Floor 3, 382A's south wall edge (7.553,-0.017)->(3.225,-0.051) faces both restroom 384
    (x=6.22..7.31) and stairwell landing 384C (x=3.23..5.94). Trim 384C's archway width so it
    stays strictly west of x=5.92 and never merges with 384's single door at x=6.77.
    """
    r382 = next((r for r in f3_rooms if r["id"] == "382A"), None)
    r384c = next((r for r in f3_rooms if r["id"] == "384C"), None)
    if r382:
        for e in r382["edges"]:
            if abs(e["x1"] - 7.553) < 0.25 and abs(e["x2"] - 3.225) < 0.25 and abs(e["z1"]) < 0.35:
                e["openings"] = [
                    {"t": 0.1815, "width": 1.05, "kind": "door"},   # x ≈ 6.77 -> pairs 1:1 with 384!
                    {"t": 0.6850, "width": 2.20, "kind": "arch"},   # x ≈ 4.59 (3.49..5.69) -> pairs 1:1 with 384C!
                ]
    if r384c:
        for e in r384c["edges"]:
            if abs(e["z1"] - 0.231) < 0.35 and abs(e["z2"] - 0.231) < 0.35 and e["len"] > 2.0:
                L = e["len"]
                dx = (e["x2"] - e["x1"]) / L
                proj = (4.59 - e["x1"]) * dx
                if 0.4 < proj < L - 0.4:
                    e["openings"] = [{"t": round(proj / L, 4), "width": min(2.20, round(L - 0.16, 2)), "kind": "arch"}]


def apply_blueprint_refinements(world_floors, base_dir, floor_to_f1_feet, f1_origin_x_ft, f1_origin_y_ft, expand_xz):
    floor_objs = {fl["id"]: fl for fl in world_floors}

    # 1. Exact blueprint room renames (matching leader-line tokens)
    RENAMES = {
        "A": {"A-Room109": "A11A", "A-Room141": "A81", "A-Hall140": "A71"},
        "1": {"132M2132M1": "132M2", "1-Room48": "132M1", "1-Room252": "160C"},
    }
    for fl, rmap in RENAMES.items():
        if fl in floor_objs:
            for r in floor_objs[fl]["rooms"]:
                if r["id"] in rmap:
                    r["id"] = rmap[r["id"]]

    # 2. Exact spaceType & department corrections verified against BP-*-ESIM-Type.pdf & Dept.pdf
    #    - Floor 1 Room 136 is a Lounge (650), and 140D is an Office (310), NOT classrooms!
    #    - Floor 1 Room 125D is the eastern half of the 125C/125D combined Classroom!
    #    - Floor 1 Room 160 is Dietrich College Dean's Office (Advising storefront), NOT mechanical!
    #    - Floor 3 Room 380 is a utility closet (Porter West elevator stops at Floor 2), and 380A is mechanical!
    EXACT_ROOM_OVERRIDES = {
        "1": {
            "136": ("lounge", "Vice Provost for Enrollment Management"),
            "140D": ("office", "Vice Provost for Enrollment Management"),
            "125D": ("classroom", "Vice Provost for Enrollment Management"),
            "160": ("office", "Dietrich College Dean's Office"),
            "160C": ("office", "Dietrich College Dean's Office"),
            "160F": ("office", "Dietrich College Dean's Office"),
        },
        "3": {
            "380": ("utility", "FMS Operations – Maintenance"),
            "380A": ("mechanical", "FMS Operations – Maintenance"),
        },
        "C": {
            "C1": ("mechanical", "FMS Operations – Maintenance"),
            "C2": ("office", "Network Operations"),
            "C3": ("corridor", "FMS Operations – Maintenance"),
            "C4": ("corridor", "FMS Operations – Maintenance"),
            "C5": ("corridor", "FMS Operations – Maintenance"),
            "C6": ("mechanical", "FMS Operations – Maintenance"),
        },
        "B.5": {
            "B48": ("office", "FMS Operations – Maintenance"),
            "B50": ("mechanical", "FMS Operations – Maintenance"),
            "B52": ("mechanical", "FMS Operations – Maintenance"),
            "B54": ("stairway", "FMS Operations – Maintenance"),
            "B5S": ("stairway", "FMS Operations – Maintenance"),
        },
    }
    for fl, omap in EXACT_ROOM_OVERRIDES.items():
        if fl in floor_objs:
            for r in floor_objs[fl]["rooms"]:
                if r["id"] in omap:
                    st, dp = omap[r["id"]]
                    r["spaceType"] = st
                    r["dept"] = dp

    # 2b. Baker Hall East Entrance Portico & Foyer wall boundaries (Floors 1 & 2):
    #     - On Floor 1, 161G's south wall (z = -7.063, x = 159.082 -> 152.520) spans across the East Entrance
    #       portal pier (x = 155.60, mirroring 160D on the south side): west of x = 155.60 backs onto indoor
    #       foyer 176 (solid interior wall), while east of x = 155.60 faces the outdoor East Portico recess.
    #     - On Floor 2, BP-2-ESIM-Base.pdf shows 260A's north wall (z = 1.831) and 267's south wall (z = -7.223)
    #       have zero windows (backing onto the indoor double-height Guastavino barrel vault & monumental entrance arch).
    if "1" in floor_objs:
        f1_rooms = floor_objs["1"]["rooms"]
        idx_176 = next((i for i, r in enumerate(f1_rooms) if r["id"] == "176"), None)
        r161g = next((r for r in f1_rooms if r["id"] == "161G"), None)
        if r161g and idx_176 is not None:
            new_poly = []
            poly_pts = r161g["polygon"]
            for k in range(len(poly_pts)):
                p0 = poly_pts[k]
                p1 = poly_pts[(k + 1) % len(poly_pts)]
                new_poly.append(p0)
                if abs(p0[1] + 7.063) < 0.08 and abs(p1[1] + 7.063) < 0.08 and p0[0] > 158.0 and p1[0] < 153.5:
                    new_poly.append([155.600, round(p0[1], 3)])
            r161g["polygon"] = new_poly
            new_edges = []
            for e in r161g["edges"]:
                if abs(e["z1"] + 7.063) < 0.08 and abs(e["z2"] + 7.063) < 0.08 and e["x1"] > 158.0 and e["x2"] < 153.5:
                    x_split = 155.600
                    z_split = round(e["z1"], 3)
                    new_edges.append({
                        "x1": e["x1"], "z1": e["z1"], "x2": x_split, "z2": z_split,
                        "nx": 0.0, "nz": 1.0, "len": round(abs(e["x1"] - x_split), 3),
                        "exterior": True, "neighbor": None, "openings": [],
                    })
                    new_edges.append({
                        "x1": x_split, "z1": z_split, "x2": e["x2"], "z2": e["z2"],
                        "nx": 0.0, "nz": 1.0, "len": round(abs(x_split - e["x2"]), 3),
                        "exterior": False, "neighbor": idx_176, "openings": [],
                    })
                else:
                    new_edges.append(e)
            r161g["edges"] = new_edges

    if "2" in floor_objs:
        for r in floor_objs["2"]["rooms"]:
            if r["id"] == "260A":
                for e in r["edges"]:
                    if abs(e["z1"] - 1.831) < 0.12 and abs(e["z2"] - 1.831) < 0.12:
                        e["exterior"] = False
            elif r["id"] == "267":
                for e in r["edges"]:
                    if abs(e["z1"] + 7.223) < 0.12 and abs(e["z2"] + 7.223) < 0.12:
                        e["exterior"] = False

    # 3. Floor 2 sub-room splits (222A -> 222H + 222A, and 224F) + 229D corridor wall notch straightening
    if "2" in floor_objs:
        f2_rooms = floor_objs["2"]["rooms"]
        idx_222A = next((i for i, r in enumerate(f2_rooms) if r["id"] == "222A"), None)
        if idx_222A is not None and not any(r["id"] == "222H" for r in f2_rooms):
            poly_222A_new = [
                [-71.305, 25.059], [-67.846, 25.059], [-67.761, 28.094], [-67.846, 28.094],
                [-67.846, 28.349], [-68.134, 28.349], [-68.219, 29.180], [-71.385, 29.180],
                [-71.385, 26.501], [-71.305, 26.501],
            ]
            poly_222H_new = [
                [-75.222, 23.856], [-73.865, 23.856], [-71.474, 25.059], [-71.474, 26.501],
                [-71.395, 26.501], [-71.395, 29.180], [-75.137, 29.180], [-75.137, 24.008],
                [-75.222, 24.008],
            ]
            rp_a = Polygon(poly_222A_new).representative_point()
            rp_h = Polygon(poly_222H_new).representative_point()
            f2_rooms[idx_222A]["polygon"] = poly_222A_new
            f2_rooms[idx_222A]["areaSqFt"] = 75
            f2_rooms[idx_222A]["center"] = [round(rp_a.x, 2), round(rp_a.y, 2)]

            idx_222H = len(f2_rooms)
            f2_rooms.append({
                "id": "222H",
                "spaceType": "office",
                "dept": "Social & Decision Sciences",
                "areaSqFt": 97,
                "center": [round(rp_h.x, 2), round(rp_h.y, 2)],
                "is219Suite": False,
                "polygon": poly_222H_new,
                "edges": [],
            })
            f2_rooms[idx_222A]["edges"] = make_edges_for_poly(poly_222A_new, f2_rooms, idx_222A)
            f2_rooms[idx_222H]["edges"] = make_edges_for_poly(poly_222H_new, f2_rooms, idx_222H)
            refresh_neighbors_near(f2_rooms, [idx_222A, idx_222H])
            stamp_pair_opening(f2_rooms, "222A", "222B", -67.80, 27.50, kind="door", width=1.37)
            stamp_pair_opening(f2_rooms, "222H", "222A", -71.39, 27.84, kind="open_wall", width=2.58)

        if not any(r["id"] == "224F" for r in f2_rooms):
            poly_224F = [[-59.335, 33.980], [-56.842, 33.980], [-56.842, 36.572], [-59.335, 36.572]]
            rp_f = Polygon(poly_224F).representative_point()
            idx_224F = len(f2_rooms)
            f2_rooms.append({
                "id": "224F",
                "spaceType": "office",
                "dept": "Social & Decision Sciences",
                "areaSqFt": 35,
                "center": [round(rp_f.x, 2), round(rp_f.y, 2)],
                "is219Suite": False,
                "polygon": poly_224F,
                "edges": [],
            })
            f2_rooms[idx_224F]["edges"] = make_edges_for_poly(poly_224F, f2_rooms, idx_224F)
            refresh_neighbors_near(f2_rooms, [idx_224F])
            stamp_pair_opening(f2_rooms, "224F", "224", -56.75, 35.45, kind="open_wall", width=1.85)

        _fix_229d_corridor_notches(f2_rooms)

    # 4. Remove known spurious fallback doors and stamp all missed CAD doors & genuine open walls
    if "1" in floor_objs:
        f1_rooms = floor_objs["1"]["rooms"]
        # In Suite 160 (Dietrich Advising), Type.pdf confirms no physical wall exists along:
        #   - 160 <-> 160N (west gap between 160L & 160M, and east gap between 160F & 160E)
        #   - 160 <-> 160D (east advising area)
        #   - 160 <-> 160C (both south and east edges of the 55sf Office Service zone)
        #   - 160F <-> 160N (south and lower-east edges of 69sf Office alcove 160F)
        remove_pair_doors(f1_rooms, "160", "160F")
        remove_pair_doors(f1_rooms, "160F", "160N")
        remove_pair_doors(f1_rooms, "160C", "176")
        remove_pair_doors(f1_rooms, "160J", "160I")
        remove_pair_doors(f1_rooms, "160I", "160H")
        stamp_pair_opening(f1_rooms, "160", "160N", 142.159, 6.467, kind="seamless", width=1.72)
        stamp_pair_opening(f1_rooms, "160", "160N", 151.862, 6.441, kind="seamless", width=1.77)
        stamp_pair_opening(f1_rooms, "160D", "160", 152.78, 4.22, kind="seamless", width=4.42, replace_existing_near=True)
        stamp_pair_opening(f1_rooms, "160C", "160", 142.03, 5.00, kind="seamless", width=3.04, replace_existing_near=True)
        stamp_pair_opening(f1_rooms, "160C", "160", 143.67, 3.91, kind="seamless", width=3.10, replace_existing_near=True)
        stamp_pair_opening(f1_rooms, "160F", "160N", 148.45, 9.76, kind="seamless", width=2.84, replace_existing_near=True)
        stamp_pair_opening(f1_rooms, "160F", "160N", 150.75, 8.45, kind="seamless", width=2.00, replace_existing_near=True)
    if "A" in floor_objs:
        # Between A11 and A15, Type.pdf shows two outer grey wall stubs with a 1.65m center open doorway gap
        remove_pair_doors(floor_objs["A"]["rooms"], "A11", "A15")
        stamp_pair_opening(floor_objs["A"]["rooms"], "A11", "A15", -92.60, 15.27, kind="open_wall", width=1.65)
    if "2" in floor_objs:
        remove_pair_doors(floor_objs["2"]["rooms"], "222E", "222B")
        remove_pair_doors(floor_objs["2"]["rooms"], "221B", "275")
        remove_pair_doors(floor_objs["2"]["rooms"], "232Q", "232")
        remove_pair_doors(floor_objs["2"]["rooms"], "232S", "232")
    if "3" in floor_objs:
        remove_pair_doors(floor_objs["3"]["rooms"], "382A", "336E")

    # Note: Level B coordinates shifted (-92.356m X, -7.204m Z) from legacy Wing-2 offset to true Porter West offset!
    BX_SHIFT = -92.356
    BZ_SHIFT = -7.204

    MISSED_CAD_DOORS = [
        ("B", "B2", "B3", round(-10.52 + BX_SHIFT, 2), round(34.96 + BZ_SHIFT, 2), "door", 1.30),
        ("1", "135B", "135", 22.47, -9.29, "door", 1.48),
        ("1", "135A", "135", 23.94, -9.29, "door", 1.48),
        ("2", "222B", "222C", -63.55, 29.88, "door", 2.25),
        ("2", "224", "222B", -55.76, 28.22, "door", 1.28),
        ("2", "223G", "223", -83.23, -24.84, "door", 1.28),
        ("2", "223A", "223B", -88.70, -17.83, "door", 1.30),
        ("2", "225D", "275", -41.78, -6.57, "door", 1.30),
        ("2", "229D", "275", -21.00, -22.97, "door", 1.22),
        ("2", "229D", "275", -26.65, -22.97, "door", 1.22),
        ("3", "386", "382A", 50.08, 3.26, "door", 1.30),
        ("3", "336", "336E", 34.65, -4.62, "door", 1.30),
        ("3", "319H", "380", -104.07, -4.54, "door", 1.55),
        ("3", "380A", "319H", -105.70, -5.53, "door", 0.92),
    ]
    for fl, a, b, mx, mz, knd, w in MISSED_CAD_DOORS:
        if fl in floor_objs:
            stamp_pair_opening(floor_objs[fl]["rooms"], a, b, mx, mz, kind=knd, width=w)

    if "3" in floor_objs:
        _fix_384_and_384c_separation(floor_objs["3"]["rooms"])

    GENUINE_OPEN_WALLS = [
        ("B", "B55", "B46", round(-14.37 + BX_SHIFT, 2), round(-22.10 + BZ_SHIFT, 2), 1.20),
        ("B", "B34", "B33", round(-17.59 + BX_SHIFT, 2), round(10.44 + BZ_SHIFT, 2), 1.60),
        ("B", "B34", "B33", round(-25.76 + BX_SHIFT, 2), round(10.44 + BZ_SHIFT, 2), 1.60),
        ("B", "B11", "B11_s1", round(-51.32 + BX_SHIFT, 2), round(22.79 + BZ_SHIFT, 2), 8.80),
        ("B", "B11", "B11_s1", round(-57.98 + BX_SHIFT, 2), round(22.79 + BZ_SHIFT, 2), 2.90),
        ("B", "B33", "B32", round(-18.23 + BX_SHIFT, 2), round(0.10 + BZ_SHIFT, 2), 6.00),
        ("B", "B33", "B32", round(-25.65 + BX_SHIFT, 2), round(0.10 + BZ_SHIFT, 2), 5.40),
        ("A", "A55M", "A55", 97.56, 29.14, 1.40),
        ("A", "A43", "A14", -83.31, 3.58, 5.70),
        ("A", "A17", "A47", -92.40, 0.13, 1.36),
        ("A", "A27", "A27B", -70.53, -8.24, 3.20),
        ("A", "A47", "A14", -88.51, -2.62, 4.90),
        ("1", "161H", "161", 151.67, -9.52, 1.16),
        ("1", "161J", "161", 145.82, -13.80, 1.22),
        ("1", "119A", "119", -110.05, -0.71, 1.16),
        ("1", "136E", "136", 27.70, 4.20, 2.78),
        ("1", "118R", "118", -110.61, 9.15, 2.34),
        ("1", "118A", "118", -112.47, 16.06, 10.60),
        ("1", "110B", "102", -82.93, 3.65, 4.65),
        ("1", "125C", "125D", -51.91, -11.37, 9.80),
        ("2", "222", "222B", -67.91, 23.41, 1.40),
        ("2", "221B", "221", -96.62, 6.84 * -1, 1.22),
        ("2", "260F", "260D", 146.30, 8.52, 1.16),
        ("2", "260F", "260", 141.54, 8.52, 1.16),
        ("2", "232Q", "232", 5.20, 21.53, 4.75),
        ("2", "232S", "232", 5.20, 26.18, 2.65),
        ("3", "360L", "360A", 142.85, 3.24, 7.40),
        ("3", "352A", "388A", 99.10, -0.29, 1.36),
        ("3", "381C", "327A", -25.64, -17.67, 1.32),
        ("3", "360", "360A", 150.68, -3.07, 4.55),
        ("3", "360A", "360A_s1", 139.47, -5.47, 6.40),
    ]
    for fl, a, b, mx, mz, w in GENUINE_OPEN_WALLS:
        if fl in floor_objs:
            stamp_pair_opening(floor_objs[fl]["rooms"], a, b, mx, mz, kind="open_wall", width=w)

    # Also ensure Level C open stairs/vestibules (C4<->C1, C5<->C1, C6<->C3) are cleanly connected
    if "C" in floor_objs:
        c_rooms = floor_objs["C"]["rooms"]
        for r_small, r_big, knd, w in [("C4", "C1", "open_wall", 1.80), ("C5", "C1", "open_wall", 1.60), ("C6", "C3", "door", 1.10)]:
            ia = next((i for i, r in enumerate(c_rooms) if r["id"] == r_small), None)
            ib = next((i for i, r in enumerate(c_rooms) if r["id"] == r_big), None)
            if ia is not None and ib is not None:
                pa, pb = Polygon(c_rooms[ia]["polygon"]), Polygon(c_rooms[ib]["polygon"])
                # Find closest boundary point between pa and pb
                best_pt, best_d = None, 999.0
                for e in c_rooms[ia]["edges"]:
                    mx, mz = 0.5 * (e["x1"] + e["x2"]), 0.5 * (e["z1"] + e["z2"])
                    d = pb.exterior.distance(Point(mx, mz))
                    if d < best_d and e["len"] >= 0.72:
                        best_d = d
                        best_pt = (mx, mz)
                if best_pt:
                    stamp_pair_opening(c_rooms, r_small, r_big, best_pt[0], best_pt[1], kind=knd, width=w)

    # 5. Greedy pruning of redundant spurious fallback doors not backed by Base.pdf CAD arcs
    import extract_floorplans as ef
    for fl in ALL_FLOOR_IDS:
        if fl not in floor_objs:
            continue
        pdf_path = os.path.join(base_dir, f"BP-{fl}-ESIM-Base.pdf")
        if not os.path.exists(pdf_path):
            continue
        rooms = floor_objs[fl]["rooms"]
        wings = compute_wings(rooms)
        ok0, _ = all_wings_connected(rooms, wings)
        if not ok0:
            continue

        s_ft, ox_ft, oy_ft = floor_to_f1_feet[fl]

        def to_m(xp, yp):
            xf = xp * s_ft + ox_ft
            zf = yp * s_ft + oy_ft
            return round((xf - f1_origin_x_ft) * 0.3048 * expand_xz, 3), round((zf - f1_origin_y_ft) * 0.3048 * expand_xz, 3)

        with pdfplumber.open(pdf_path) as bpdf:
            doors_pt, _ = ef.extract_cad_doors_and_grey_walls(bpdf.pages[0], s_ft)
        doors_m = []
        for hx, hy, lx, ly, _ in doors_pt:
            p0, p1 = to_m(hx, hy), to_m(lx, ly)
            if math.hypot(p1[0] - p0[0], p1[1] - p0[1]) >= 0.45:
                doors_m.append((0.5 * (p0[0] + p1[0]), 0.5 * (p0[1] + p1[1])))

        seen_pk = set()
        for ri, r in enumerate(rooms):
            for e in list(r["edges"]):
                nb = e["neighbor"]
                if e["exterior"] or nb is None:
                    continue
                L = e["len"]
                edx, edz = (e["x2"] - e["x1"]) / L, (e["z2"] - e["z1"]) / L
                for op in list(e["openings"]):
                    if op["kind"] != "door":
                        continue
                    ox, oz = e["x1"] + edx * (op["t"] * L), e["z1"] + edz * (op["t"] * L)
                    if any(math.hypot(ox - dx, oz - dz) <= 1.40 for dx, dz in doors_m):
                        continue
                    pk = (min(ri, nb), max(ri, nb), round(ox, 1), round(oz, 1))
                    if pk in seen_pk:
                        continue
                    seen_pk.add(pk)
                    snap_i = [dict(ed, openings=[dict(o) for o in ed["openings"]]) for ed in rooms[ri]["edges"]]
                    snap_j = [dict(ed, openings=[dict(o) for o in ed["openings"]]) for ed in rooms[nb]["edges"]]
                    remove_pair_doors(rooms, rooms[ri]["id"], rooms[nb]["id"], near_xy=(ox, oz))
                    still_ok, _ = all_wings_connected(rooms, wings)
                    if not still_ok:
                        rooms[ri]["edges"] = snap_i
                        rooms[nb]["edges"] = snap_j

    # 6. Align all 9 Recessed Walk-In Wall Elevator Cabs (Baker East A..3, Porter West A..2, Adamson A..1)
    fA, f1, f2, f3 = floor_objs["A"], floor_objs["1"], floor_objs["2"], floor_objs["3"]

    ia71, ra71 = _get_room(fA, "A71")
    ra71["spaceType"], ra71["dept"] = "elevator", "FMS Operations – Maintenance"
    _clear_all_ops_involving(fA, ia71)
    _set_paired_opening(fA, "A71", "A70", 126.55, -7.88, 1.28, "elevator_door")

    i187a, r187a = _get_room(f1, "187A")
    r187a["spaceType"], r187a["dept"] = "elevator", "FMS Operations – Maintenance"
    _clear_all_ops_involving(f1, i187a)
    _set_paired_opening(f1, "187A", "176", 126.27, -7.42, 1.22, "elevator_door")
    _set_paired_opening(f1, "189", "187", 129.08, -11.02, 0.90, "door")

    i288a, r288a = _get_room(f2, "288A")
    r288a["spaceType"], r288a["dept"] = "elevator", "FMS Operations – Maintenance"
    _clear_all_ops_involving(f2, i288a)
    _set_paired_opening(f2, "288A", "275", 126.27, -7.50, 1.20, "elevator_door")
    _set_paired_opening(f2, "288B", "275", 129.12, -7.72, 0.84, "door")

    i389a, r389a = _get_room(f3, "389A")
    r389a["spaceType"], r389a["dept"] = "elevator", "FMS Operations – Maintenance"
    _clear_all_ops_involving(f3, i389a)
    _set_paired_opening(f3, "389A", "389", 126.26, -7.50, 1.20, "elevator_door")

    ia49, ra49 = _get_room(fA, "A49")
    ra49["spaceType"], ra49["dept"] = "elevator", "FMS Operations – Maintenance"
    _clear_all_ops_involving(fA, ia49)
    _set_paired_opening(fA, "A49", "A47", -103.66, -5.33, 1.34, "elevator_door")

    i175, r175 = _get_room(f1, "175")
    r175["spaceType"], r175["dept"] = "elevator", "FMS Operations – Maintenance"
    _clear_all_ops_involving(f1, i175)
    _set_paired_opening(f1, "175", "176", -103.56, -5.30, 1.34, "elevator_door")
    _set_paired_opening(f1, "175A", "119", -106.51, -7.60, 0.90, "door")
    _set_paired_opening(f1, "175B", "121", -100.99, -7.70, 0.90, "door")

    i279, r279 = _get_room(f2, "279")
    r279["spaceType"], r279["dept"] = "elevator", "FMS Operations – Maintenance"
    _clear_all_ops_involving(f2, i279)
    _set_paired_opening(f2, "279", "275", -103.71, -5.33, 1.34, "elevator_door")

    ia36b, ra36b = _get_room(fA, "A36B")
    ra36b["spaceType"], ra36b["dept"] = "elevator", "FMS Operations – Maintenance"
    _clear_all_ops_involving(fA, ia36b)
    _set_paired_opening(fA, "A36B", "A36A", 36.56, 5.54, 1.18, "elevator_door")

    i136b, r136b = _get_room(f1, "136B")
    r136b["spaceType"], r136b["dept"] = "elevator", "FMS Operations – Maintenance"
    _clear_all_ops_involving(f1, i136b)
    _set_paired_opening(f1, "136B", "136", 36.24, 5.60, 1.24, "elevator_door")

    lifts = [
        {
            "id": "baker_east",
            "name": "Baker Hall East Lift",
            "stops": [
                {"floor": "A", "roomId": "A71",  "x": 126.65, "z": -8.88, "doorX": 126.550, "doorZ": -8.003, "outNx": 0, "outNz": 1, "cab": [125.715, 128.769, -9.759, -8.003]},
                {"floor": "1", "roomId": "187A", "x": 126.35, "z": -8.98, "doorX": 126.266, "doorZ": -7.548, "outNx": 0, "outNz": 1, "cab": [125.253, 128.352, -10.248, -7.790]},
                {"floor": "2", "roomId": "288A", "x": 126.35, "z": -9.02, "doorX": 126.272, "doorZ": -7.613, "outNx": 0, "outNz": 1, "cab": [125.254, 128.357, -10.292, -7.833]},
                {"floor": "3", "roomId": "389A", "x": 126.35, "z": -9.04, "doorX": 126.260, "doorZ": -7.611, "outNx": 0, "outNz": 1, "cab": [125.256, 128.355, -10.303, -7.845]},
            ],
        },
        {
            "id": "porter_west",
            "name": "Porter Hall West Lift",
            "stops": [
                {"floor": "A", "roomId": "A49", "x": -103.66, "z": -7.35, "doorX": -103.658, "doorZ": -5.447, "outNx": 0, "outNz": 1, "cab": [-105.134, -102.182, -9.107, -5.683]},
                {"floor": "1", "roomId": "175", "x": -103.56, "z": -7.30, "doorX": -103.560, "doorZ": -5.384, "outNx": 0, "outNz": 1, "cab": [-105.040, -102.079, -9.054, -5.626]},
                {"floor": "2", "roomId": "279", "x": -103.71, "z": -7.35, "doorX": -103.714, "doorZ": -5.443, "outNx": 0, "outNz": 1, "cab": [-105.198, -102.231, -9.105, -5.680]},
            ],
        },
        {
            "id": "adamson_lift",
            "name": "Adamson Wing Lift",
            "stops": [
                {"floor": "A", "roomId": "A36B", "x": 37.85, "z": 5.54, "doorX": 36.736, "doorZ": 5.537, "outNx": -1, "outNz": 0, "cab": [36.902, 38.763, 3.803, 6.258]},
                {"floor": "1", "roomId": "136B", "x": 37.75, "z": 5.60, "doorX": 36.451, "doorZ": 5.600, "outNx": -1, "outNz": 0, "cab": [36.451, 38.918, 4.428, 6.764]},
            ],
        },
    ]

    # 7. Build All 17 Blueprint Stairwells across C, B, B.5, A, 1, 2, 3, 4
    def room_door_pts(fl_id, r):
        pts = []
        b = Polygon(r["polygon"]).bounds
        for rm in floor_objs[fl_id]["rooms"]:
            for e in rm["edges"]:
                if e.get("exterior") or not e.get("openings"):
                    continue
                for op in e["openings"]:
                    ox = e["x1"] + (e["x2"] - e["x1"]) * op["t"]
                    oz = e["z1"] + (e["z2"] - e["z1"]) * op["t"]
                    if b[0] - 1.5 <= ox <= b[2] + 1.5 and b[1] - 1.5 <= oz <= b[3] + 1.5:
                        pts.append((ox, oz))
        return pts

    def pick_safe_pt(fl_id, room_ids, tx=None, tz=None, min_wall=0.52, min_door=1.15, used_pts=()):
        rooms = floor_objs[fl_id]["rooms"]
        for rid in room_ids:
            r = next((rm for rm in rooms if rm["id"] == rid), None)
            if not r:
                continue
            poly = Polygon(r["polygon"])
            rx_def, rz_def = r["center"]
            cx_t = rx_def if tx is None else tx
            cz_t = rz_def if tz is None else tz
            dpts = room_door_pts(fl_id, r)
            tpt = Point(cx_t, cz_t)
            for mw in (min_wall, 0.42, 0.30, 0.20):
                for md in (min_door, 0.85, 0.50, 0.0):
                    eroded = poly.buffer(-mw)
                    if eroded.is_empty:
                        continue
                    geoms = list(eroded.geoms) if isinstance(eroded, MultiPolygon) else [eroded]
                    best = None
                    best_sc = 1e9
                    for g in geoms:
                        gb = g.bounds
                        cands = [tpt if g.contains(tpt) else g.exterior.interpolate(g.exterior.project(tpt)), g.representative_point()]
                        gx = gb[0]
                        while gx <= gb[2] + 1e-6:
                            gz = gb[1]
                            while gz <= gb[3] + 1e-6:
                                gp = Point(gx, gz)
                                if g.contains(gp):
                                    cands.append(gp)
                                gz += 0.42
                            gx += 0.42
                        for c in cands:
                            rx, rz = round(c.x, 2), round(c.y, 2)
                            if not poly.contains(Point(rx, rz)):
                                continue
                            if any(math.hypot(rx - ux, rz - uz) < 1.8 for ux, uz in used_pts):
                                continue
                            dd = min((math.hypot(rx - dx, rz - dz) for dx, dz in dpts), default=99.0)
                            if dd < md:
                                continue
                            sc = math.hypot(rx - cx_t, rz - cz_t) - min(dd, 2.2) * 0.15
                            if sc < best_sc:
                                best_sc = sc
                                best = (rx, rz, r["id"])
                    if best is not None:
                        return {"floor": fl_id, "x": best[0], "z": best[1], "roomId": best[2]}
        raise RuntimeError(f"Could not place stairwell landing on Floor {fl_id} in {room_ids}")

    used_by_fl = defaultdict(list)
    for lf in lifts:
        for s in lf["stops"]:
            used_by_fl[s["floor"]].append((s["x"], s["z"]))

    STAIR_SPECS = [
        ("baker_guastavino", "Baker Grand Stairwell (South · Room 188)", "curved", 0.0, [
            ("A", ["A70"], 131.0, 5.1),
            ("1", ["188"], 130.0, 5.2),
            ("2", ["275"], 130.0, 5.2),
            ("3", ["389"], 130.0, 4.8),
        ]),
        ("baker_east_attic_stair", "Baker East Attic Stairwell (388B / 455)", "straight", 0.0, [
            ("3", ["388B", "389"], 122.4, 3.4),
            ("4", ["455"], 122.5, 1.8),
        ]),
        ("baker_south_stair", "Baker South Wing Stairwell (A-Hall145 / 154S)", "straight", 0.0, [
            ("A", ["A-Hall145", "A56"], 116.5, 12.24),
            ("1", ["154S", "154N"], 115.6, 12.0),
        ]),
        ("baker_north_stair", "Baker North Stairwell (186A / 284 / 388A / 488)", "straight", 0.0, [
            ("1", ["186A"], 98.5, -8.8),
            ("2", ["284"], 98.5, -8.8),
            ("3", ["388A"], 99.5, -8.8),
            ("4", ["488"], 100.0, -8.8),
        ]),
        ("baker_446_attic_stair", "Baker North Pavilion Attic Stairwell (387B / 446)", "straight", 0.0, [
            ("3", ["387B"], 87.0, -7.8),
            ("4", ["446"], 87.0, -9.2),
        ]),
        ("psych_wing_stair", "Baker Central Stairwell (North · 180A / 282 / 382A)", "straight", 0.0, [
            ("1", ["180A"], 41.5, -8.8),
            ("2", ["282"], 41.5, -8.8),
            ("3", ["382A"], 43.5, -8.8),
        ]),
        ("psych_attic_stair", "Psychology Attic Stairwell (385B / 485)", "straight", 0.0, [
            ("3", ["385B"], 27.5, -4.55),
            ("4", ["485"], 23.35, -6.07),
        ]),
        ("adamson_south_stair", "Adamson Wing Stairwell (South · A36N / 136D)", "straight", 0.0, [
            ("A", ["A36N"], 40.61, 2.44),
            ("1", ["136D"], 40.17, 5.01),
        ]),
        ("spine_north_stair", "Central Spine North Stairwell (177C / 280 / 382A)", "straight", 0.0, [
            ("1", ["177C"], -14.8, -8.8),
            ("2", ["280"], -13.35, -9.49),
            ("3", ["382A"], -11.0, -8.8),
        ]),
        ("central_stair", "South Administration Stairwell (132T / 232R / 332)", "straight", 0.0, [
            ("1", ["132T"], 2.2, 11.4),
            ("2", ["232R"], 2.2, 11.2),
            ("3", ["332"], 2.2, 9.2),
        ]),
        ("central_attic_stair", "Central West Attic Stairwell (384C / 434C)", "straight", 0.0, [
            ("3", ["384C"], 5.07, 2.8),
            ("4", ["434C"], 5.0, 2.7),
        ]),
        ("porter_west_stair", "Porter West Stairwell (South · A43 / 110B / 277)", "straight", math.pi * 0.5, [
            ("A", ["A43"], -77.5, 3.8),
            ("1", ["110B"], -77.5, 3.8),
            ("2", ["277"], -77.5, 3.8),
        ]),
        ("suite219_stair", "Porter 219 Alcove Attic Stairwell (275 -> 380C)", "straight", math.pi * 0.5, [
            ("2", ["275"], -99.45, -8.0),
            ("3", ["380C"], -98.6, -7.2),
        ]),
        ("porter_south_stair", "Porter South Stairwell (107L / 200)", "straight", 0.0, [
            ("1", ["107L"], -130.4, 25.8),
            ("2", ["200"], -130.6, 25.8),
        ]),
        ("porter_farwest_stair", "Porter Far-West Stairwell (A44 / 172C)", "straight", 0.0, [
            ("A", ["A44"], -150.0, 11.55),
            ("1", ["172C"], -150.0, 11.55),
        ]),
        # True Blueprint Porter Subterranean Stairwells (connecting C <-> B <-> B.5 <-> A):
        ("porter_mezzanine_stair", "Porter Mezzanine & Basement Stairwell (B57A / B5S / A46)", "straight", 0.0, [
            ("B", ["B57A", "B46"], None, None),
            ("B.5", ["B5S", "B50"], None, None),
            ("A", ["A46"], -100.0, -7.2),
        ]),
        ("porter_subbasement_stair", "Steam-Tunnel Sub-Basement Stairwell (C3 / B55 / B54)", "straight", 0.0, [
            ("C", ["C3"], None, None),
            ("B", ["B55", "B32"], None, None),
            ("B.5", ["B54", "B50"], None, None),
        ]),
        ("porter_ansys_stair", "Porter West Courtyard Basement Stairwell (B60 / A7C)", "straight", 0.0, [
            ("B", ["B60"], -158.0, 21.0),
            ("A", ["A41", "A7C"], -158.0, 21.0),
        ]),
    ]

    stairs = []
    for sid, sname, style, yaw, fl_list in STAIR_SPECS:
        landings = []
        for fl_id, rids, tx, tz in fl_list:
            if fl_id not in floor_objs:
                continue
            pt = pick_safe_pt(fl_id, rids, tx, tz, used_pts=used_by_fl[fl_id])
            used_by_fl[fl_id].append((pt["x"], pt["z"]))
            landings.append(pt)
        if len(landings) >= 2:
            stairs.append({"id": sid, "name": sname, "style": style, "yaw": yaw, "landings": landings})

    return stairs, lifts
