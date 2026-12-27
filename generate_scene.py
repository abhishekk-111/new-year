#!/usr/bin/env python3
"""
Procedural Sakura Sanctuary & Luxury Bouquet Generator (Pure Python — zero external dependencies)
Generates BOTH:
  1. The enchanted weeping cherry blossom tree & zen landscape (desktop & mobile)
  2. A lush, layered luxury glowing flower bouquet (blush spiral roses, sakura sprigs,
     lavender sweet peas, eucalyptus leaves, baby's breath, frosted pleated wrapping paper,
     satin ribbon bow + flowing tails, and twinkling micro fairy lights)
into `scene_data.json` so the browser renders & animates EVERYTHING 100% live at 60fps —
with ZERO image files!

Run: python generate_scene.py
"""

from __future__ import annotations

import json
import math
import random
from pathlib import Path

OUT_FILE = Path(__file__).resolve().parent / "scene_data.json"


def r4(v: float) -> float:
    return round(v, 4)


def clamp(val: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, val))


def build_variant(
    seed: int,
    tree_x: float,
    tree_y: float,
    trunk_len: float,
    trunk_thick: float,
    initial_angle: float,
    x_min: float,
    x_max: float,
    y_min: float,
    horizon_y: float,
    max_depth: int = 5,
    blossom_scale: float = 1.0,
    is_mobile: bool = False,
) -> dict:
    rng = random.Random(seed)
    branches: list[dict] = []
    roots: list[dict] = []
    bark_lines: list[dict] = []
    blossoms: list[dict] = []
    clusters: list[dict] = []
    hanging: list[dict] = []
    fairy_lights: list[dict] = []
    garlands: list[dict] = []
    primary_boughs: list[dict] = []
    moss_pads: list[dict] = []

    # 1. Ancient wide-flared sculptural roots hugging the mossy hillside
    root_angles = (
        [-0.22, -0.02, 0.16, 0.36, 2.78, 2.98, 3.16, 3.36]
        if not is_mobile
        else [-0.16, 0.08, 0.28, 2.86, 3.06, 3.28]
    )
    for ang in root_angles:
        rlen = trunk_len * rng.uniform(0.32, 0.56)
        rx1 = tree_x + math.cos(ang) * rlen * 1.5
        ry1 = tree_y + math.sin(ang) * rlen * 0.24 + rng.uniform(0.004, 0.02)
        cpx = (tree_x + rx1) * 0.5 + rng.uniform(-0.012, 0.012)
        cpy = tree_y - rng.uniform(0.004, 0.016)
        roots.append({
            "x0": r4(tree_x + (rng.random() - 0.5) * trunk_thick * 0.72),
            "y0": r4(tree_y - trunk_thick * 0.22),
            "cpx": r4(cpx),
            "cpy": r4(cpy),
            "x1": r4(rx1),
            "y1": r4(ry1),
            "t0": r4(trunk_thick * rng.uniform(0.32, 0.48)),
            "t1": r4(trunk_thick * 0.045),
        })

    # Soft velvety moss pads around flared roots
    moss_count = 7 if not is_mobile else 5
    for _ in range(moss_count):
        moss_pads.append({
            "x": r4(tree_x + rng.uniform(-trunk_len * 0.38, trunk_len * 0.36)),
            "y": r4(tree_y + rng.uniform(-0.004, 0.022)),
            "rx": r4(rng.uniform(0.016, 0.036)),
            "ry": r4(rng.uniform(0.005, 0.012)),
            "a": r4(rng.uniform(0.28, 0.55)),
        })

    # 2. Recursive ancient weeping/sweeping sakura boughs with gnarled striations
    def add_branch(
        x0: float,
        y0: float,
        angle: float,
        length: float,
        thick: float,
        depth: int,
        t_start: float,
        dur: float,
        lean: float = 0.0,
    ) -> None:
        # Gentle organic arching bend + graceful outer canopy gravity droop
        gravity = 0.085 if (depth >= 3 and abs(math.cos(angle)) > 0.38) else 0.0
        curve = rng.uniform(-0.2, 0.2) + lean + (gravity if math.cos(angle) < 0 else -gravity)
        cpx = x0 + math.cos(angle + curve * 0.48) * length * 0.54
        cpy = y0 + math.sin(angle + curve * 0.48) * length * 0.54
        raw_x1 = x0 + math.cos(angle + curve * 0.94) * length
        raw_y1 = y0 + math.sin(angle + curve * 0.94) * length
        x1 = clamp(raw_x1, x_min, x_max)
        y1 = clamp(raw_y1, y_min, tree_y - 0.03)

        t1 = max(0.0018, thick * (0.6 if depth <= 1 else 0.64))
        bid = len(branches)
        br = {
            "id": bid,
            "x0": r4(x0), "y0": r4(y0),
            "cpx": r4(cpx), "cpy": r4(cpy),
            "x1": r4(x1), "y1": r4(y1),
            "t0": r4(thick), "t1": r4(t1),
            "d": depth,
            "ts": r4(t_start), "dur": r4(dur),
            "ph": r4(rng.uniform(0, math.tau)),
            "sf": r4(clamp(depth * 0.22, 0.0, 1.38)),
        }
        branches.append(br)
        if depth == 1:
            primary_boughs.append(br)

        # Gnarled bark contour ridges along trunk & primary boughs
        if depth <= 1:
            ridge_n = 7 if depth == 0 else 3
            for r_i in range(ridge_n):
                offset_frac = ((r_i / max(1, ridge_n - 1)) - 0.5) * 0.62
                u0 = rng.uniform(0.08, 0.34)
                u1 = min(0.95, u0 + rng.uniform(0.32, 0.55))
                bark_lines.append({
                    "b": bid,
                    "u0": r4(u0),
                    "u1": r4(u1),
                    "off": r4(offset_frac),
                    "a": r4(rng.uniform(0.22, 0.44)),
                    "lit": 1 if offset_frac < -0.1 else 0,
                })

        t_end = t_start + dur

        # Fairy lights woven organically along main & secondary boughs
        if 1 <= depth <= 3:
            count = 6 if depth == 1 else 4 if depth == 2 else 2
            for i in range(count):
                u = 0.16 + (i + rng.uniform(0.1, 0.7)) / count * 0.78
                inv = 1.0 - u
                lx = inv * inv * x0 + 2 * inv * u * cpx + u * u * x1
                ly = inv * inv * y0 + 2 * inv * u * cpy + u * u * y1
                fairy_lights.append({
                    "b": bid,
                    "x": r4(lx + rng.uniform(-0.005, 0.005)),
                    "y": r4(ly + rng.uniform(-0.005, 0.005)),
                    "ts": r4(min(8.2, t_end - 0.25 + rng.uniform(0, 0.9))),
                    "s": r4(rng.uniform(0.8, 1.4)),
                    "ph": r4(rng.uniform(0, math.tau)),
                    "sp": r4(rng.uniform(1.4, 3.3)),
                    "k": 0 if rng.random() < 0.66 else 1 if rng.random() < 0.65 else 2,
                })

        # Lush hanging wisteria-sakura flower curtains on arching outer boughs
        if depth >= 3 and rng.random() > (0.34 if depth == 3 else 0.72):
            num = 1 if is_mobile else (2 if depth == 3 else 1)
            for _ in range(num):
                u = rng.uniform(0.38, 0.96)
                inv = 1.0 - u
                sx = inv * inv * x0 + 2 * inv * u * cpx + u * u * x1
                sy = inv * inv * y0 + 2 * inv * u * cpy + u * u * y1
                hanging.append({
                    "b": bid,
                    "x": r4(sx),
                    "y": r4(sy),
                    "len": r4(rng.uniform(0.044, 0.095)),
                    "beads": rng.randint(6, 10),
                    "ph": r4(rng.uniform(0, math.tau)),
                    "ts": r4(min(8.4, t_end + rng.uniform(0.08, 0.95))),
                    "h": 0 if rng.random() < 0.56 else 1 if rng.random() < 0.72 else 2,
                })

        # Rich canopy aura clouds behind blossoms for magical Kyoto glow
        if depth >= 3:
            if depth >= 4 or rng.random() > 0.35:
                clusters.append({
                    "b": bid,
                    "x": r4(x1 + rng.uniform(-0.014, 0.014)),
                    "y": r4(y1 + rng.uniform(-0.012, 0.012)),
                    "r": r4(rng.uniform(0.052, 0.094) * blossom_scale),
                    "ts": r4(min(7.6, t_end - 0.35 + rng.uniform(0, 1.0))),
                    "a": r4(rng.uniform(0.22, 0.36)),
                    "h": 0 if rng.random() < 0.44 else 1 if rng.random() < 0.58 else 2,
                })

            along = (4 if not is_mobile else 2) if depth >= 4 else (2 if not is_mobile else 1)
            for _ in range(along):
                u = rng.uniform(0.2, 0.98) if depth >= 4 else rng.uniform(0.42, 0.98)
                inv = 1.0 - u
                bx = inv * inv * x0 + 2 * inv * u * cpx + u * u * x1
                by = inv * inv * y0 + 2 * inv * u * cpy + u * u * y1
                spread = 0.028 if depth >= 4 else 0.018
                blossoms.append({
                    "b": bid,
                    "x": r4(bx + rng.uniform(-spread * 1.45, spread * 1.45)),
                    "y": r4(by + rng.uniform(-spread * 1.05, spread * 1.05)),
                    "sp": rng.randint(0, 3),
                    "sz": r4(rng.uniform(0.95, 1.72) * blossom_scale),
                    "rot": r4(rng.uniform(0, math.tau)),
                    "ts": r4(min(7.8, t_end - 0.18 + rng.uniform(0, 1.4))),
                    "dur": r4(rng.uniform(0.75, 1.05)),
                    "ph": r4(rng.uniform(0, math.tau)),
                    "layer": 0 if rng.random() < 0.32 else 1 if rng.random() < 0.62 else 2,
                })

        if depth >= 4:
            tips = 6 if not is_mobile else 4
            for _ in range(tips):
                ang = rng.uniform(0, math.tau)
                dist = (rng.random() ** 0.62) * (0.042 if not is_mobile else 0.044)
                blossoms.append({
                    "b": bid,
                    "x": r4(x1 + math.cos(ang) * dist),
                    "y": r4(y1 + math.sin(ang) * dist * 0.74),
                    "sp": rng.randint(0, 3),
                    "sz": r4(rng.uniform(1.0, 1.85) * blossom_scale),
                    "rot": r4(rng.uniform(0, math.tau)),
                    "ts": r4(min(8.0, t_end - 0.08 + rng.uniform(0, 1.5))),
                    "dur": r4(rng.uniform(0.72, 1.15)),
                    "ph": r4(rng.uniform(0, math.tau)),
                    "layer": 0 if rng.random() < 0.24 else 1 if rng.random() < 0.56 else 2,
                })

        if depth >= max_depth:
            return

        if depth == 0:
            children = [
                (angle + curve * 0.9 - 0.82, 0.88, -0.22),
                (angle + curve * 0.9 - 0.26, 0.94, -0.06),
                (angle + curve * 0.9 + 0.32, 0.86, 0.08),
                (angle + curve * 0.9 + 0.74, 0.72, 0.16),
            ]
        elif depth == 1:
            sp = rng.uniform(0.46, 0.68)
            children = [
                (angle + curve * 0.9 - sp, rng.uniform(0.78, 0.88), -0.11),
                (angle + curve * 0.9 + rng.uniform(-0.08, 0.1), rng.uniform(0.82, 0.9), 0.0),
                (angle + curve * 0.9 + sp * 0.9, rng.uniform(0.74, 0.84), 0.11),
            ]
        else:
            n = 3 if rng.random() > (0.48 if is_mobile else 0.38) else 2
            children = []
            for i in range(n):
                off = (i - (n - 1) / 2) * rng.uniform(0.5, 0.78)
                children.append((angle + curve * 0.9 + off, rng.uniform(0.72, 0.88), off * 0.16))

        for idx, (cang, clen_f, clean) in enumerate(children):
            add_branch(
                x1,
                y1,
                cang,
                length * clen_f * rng.uniform(0.94, 1.08),
                t1 * 0.98,
                depth + 1,
                t_end - 0.14 + idx * 0.07,
                max(0.5, dur * 0.82),
                clean,
            )

    add_branch(tree_x, tree_y + 0.01, initial_angle, trunk_len, trunk_thick, 0, 0.85, 1.35, 0.06)

    blossoms.sort(key=lambda b: b["layer"])

    # 3. Draped golden fairy-light garlands connecting adjacent primary boughs
    for i in range(len(primary_boughs) - 1):
        garlands.append({
            "a": primary_boughs[i]["id"],
            "b": primary_boughs[i + 1]["id"],
            "sag": r4(0.042 + i * 0.012),
            "bulbs": 10,
            "ts": r4(3.8 + i * 0.32),
            "ph": r4(i * 1.35),
        })

    # 4. Distant pine / cedar silhouette ridge along the shoreline
    pines: list[dict] = []
    px = -0.02
    while px <= 1.03:
        py = horizon_y - 0.024 * math.sin(px * 11.2 + 1.8) - 0.012 * math.cos(px * 22.5) + 0.006
        ph = rng.uniform(0.026, 0.052) * (0.95 if not is_mobile else 0.72)
        pines.append({
            "x": r4(px),
            "y": r4(py),
            "h": r4(ph),
            "w": r4(ph * rng.uniform(0.32, 0.44)),
            "s": rng.randint(0, 1),
        })
        px += rng.uniform(0.014, 0.028) if not is_mobile else rng.uniform(0.028, 0.052)

    # 5. Glowing wildflowers nestled around the mossy hill & roots
    wildflowers: list[dict] = []
    wf_count = 24 if is_mobile else 46
    for _ in range(wf_count):
        spread = rng.uniform(-0.26, 0.24) if not is_mobile else rng.uniform(-0.44, 0.44)
        wx = clamp(tree_x + spread, 0.04, 0.96)
        wy = clamp(tree_y + rng.uniform(-0.026, 0.055), horizon_y + 0.05, 0.97)
        wildflowers.append({
            "x": r4(wx),
            "y": r4(wy),
            "h": r4(rng.uniform(0.018, 0.038)),
            "ph": r4(rng.uniform(0, math.tau)),
            "c": rng.randint(0, 3),
        })

    # 6. Decorative mossy foreground stones around tree base
    rocks: list[dict] = []
    for _ in range(8):
        rx = clamp(tree_x + rng.uniform(-0.24, 0.14), 0.05, 0.95)
        ry = clamp(tree_y + rng.uniform(0.01, 0.055), horizon_y + 0.06, 0.98)
        rocks.append({
            "x": r4(rx),
            "y": r4(ry),
            "rx": r4(rng.uniform(0.012, 0.028)),
            "ry": r4(rng.uniform(0.008, 0.016)),
        })

    return {
        "treeX": r4(tree_x),
        "treeY": r4(tree_y),
        "horizonY": r4(horizon_y),
        "roots": roots,
        "mossPads": moss_pads,
        "branches": branches,
        "barkLines": bark_lines,
        "clusters": clusters,
        "blossoms": blossoms,
        "hanging": hanging,
        "fairyLights": fairy_lights,
        "garlands": garlands,
        "pines": pines,
        "wildflowers": wildflowers,
        "rocks": rocks,
    }


def build_bouquet(seed: int = 20271227) -> dict:
    """
    Pure-Python procedural luxury flower bouquet generator (normalized 0..1 coordinates).
    Generates layered frosted pleated wrapping paper, eucalyptus sprigs, spiral blush roses,
    sakura cherry blossom sprigs, lavender sweet peas, baby's breath, satin ribbon bow +
    flowing curved tails, and twinkling micro fairy lights!
    """
    rng = random.Random(seed)
    cx, cy = 0.50, 0.36

    # 1. Back pleated translucent wrapping paper sheets
    back_papers = [
        {"pts": [[0.50, 0.88], [0.14, 0.36], [0.28, 0.14], [0.50, 0.24]], "tone": 0},
        {"pts": [[0.50, 0.88], [0.86, 0.34], [0.72, 0.13], [0.50, 0.24]], "tone": 1},
        {"pts": [[0.50, 0.88], [0.24, 0.20], [0.50, 0.08], [0.76, 0.20]], "tone": 2},
        {"pts": [[0.50, 0.86], [0.18, 0.44], [0.34, 0.24], [0.50, 0.38]], "tone": 3},
        {"pts": [[0.50, 0.86], [0.82, 0.44], [0.66, 0.24], [0.50, 0.38]], "tone": 3},
    ]

    # 2. Radiating Eucalyptus & sage foliage sprigs
    eucalyptus = []
    euc_specs = [
        (0.50, 0.50, -2.35, 0.34, 7),
        (0.50, 0.48, -1.96, 0.37, 8),
        (0.50, 0.46, -1.56, 0.36, 7),
        (0.50, 0.48, -1.16, 0.36, 8),
        (0.50, 0.50, -0.78, 0.34, 7),
        (0.48, 0.50, -2.62, 0.26, 6),
        (0.52, 0.50, -0.52, 0.26, 6),
    ]
    for sx, sy, ang, length, n_leaves in euc_specs:
        bend = rng.uniform(-0.18, 0.18)
        cpx = sx + math.cos(ang + bend * 0.5) * length * 0.52
        cpy = sy + math.sin(ang + bend * 0.5) * length * 0.52
        ex = sx + math.cos(ang + bend) * length
        ey = sy + math.sin(ang + bend) * length
        leaves = []
        for i in range(1, n_leaves + 1):
            u = i / (n_leaves + 0.6)
            inv = 1.0 - u
            px = inv * inv * sx + 2 * inv * u * cpx + u * u * ex
            py = inv * inv * sy + 2 * inv * u * cpy + u * u * ey
            side = -1 if i % 2 == 0 else 1
            lang = ang + bend * u + side * rng.uniform(0.68, 1.05)
            leaves.append({
                "x": r4(px),
                "y": r4(py),
                "ang": r4(lang),
                "rx": r4(rng.uniform(0.024, 0.036) * (1.15 - u * 0.35)),
                "ry": r4(rng.uniform(0.014, 0.021) * (1.15 - u * 0.35)),
                "tone": rng.randint(0, 2),
            })
        eucalyptus.append({
            "x0": r4(sx), "y0": r4(sy),
            "cpx": r4(cpx), "cpy": r4(cpy),
            "x1": r4(ex), "y1": r4(ey),
            "leaves": leaves,
        })

    # 3. Delicate Sakura Cherry Blossom sprigs arching gracefully out
    sakura_sprigs = []
    sprig_specs = [
        (0.46, 0.44, 0.25, 0.22, 0.16, 0.12),
        (0.54, 0.44, 0.72, 0.21, 0.85, 0.14),
        (0.50, 0.42, 0.46, 0.22, 0.42, 0.08),
        (0.48, 0.46, 0.22, 0.38, 0.14, 0.34),
        (0.52, 0.46, 0.76, 0.38, 0.87, 0.35),
    ]
    sakura_blossoms = []
    for x0, y0, cpx, cpy, x1, y1 in sprig_specs:
        sakura_sprigs.append({
            "x0": r4(x0), "y0": r4(y0),
            "cpx": r4(cpx), "cpy": r4(cpy),
            "x1": r4(x1), "y1": r4(y1),
        })
        for u in [0.42, 0.62, 0.80, 0.96]:
            inv = 1.0 - u
            bx = inv * inv * x0 + 2 * inv * u * cpx + u * u * x1 + rng.uniform(-0.025, 0.025)
            by = inv * inv * y0 + 2 * inv * u * cpy + u * u * y1 + rng.uniform(-0.022, 0.022)
            sakura_blossoms.append({
                "x": r4(bx),
                "y": r4(by),
                "r": r4(rng.uniform(0.032, 0.048)),
                "rot": r4(rng.uniform(0, math.tau)),
                "sp": rng.randint(0, 3),
                "ph": r4(rng.uniform(0, math.tau)),
            })

    # 4. Lavender sweet pea accents tucked around roses
    lavender = []
    lav_positions = [
        (0.32, 0.28), (0.68, 0.27), (0.37, 0.43), (0.64, 0.42),
        (0.46, 0.22), (0.58, 0.23), (0.28, 0.39), (0.72, 0.40),
    ]
    for lx, ly in lav_positions:
        for _ in range(3):
            lavender.append({
                "x": r4(lx + rng.uniform(-0.032, 0.032)),
                "y": r4(ly + rng.uniform(-0.028, 0.028)),
                "r": r4(rng.uniform(0.02, 0.032)),
                "rot": r4(rng.uniform(0, math.tau)),
                "tone": rng.randint(0, 2),
            })

    # 5. Seven lush multi-petal spiral blush & pearl roses (generated via golden angle!)
    golden_angle = math.pi * (3.0 - math.sqrt(5.0))
    rose_specs = [
        (0.50, 0.34, 0.088, 0),  # Hero center blush rose
        (0.37, 0.34, 0.074, 1),  # Left pearl-pink rose
        (0.63, 0.33, 0.074, 2),  # Right velvety rose
        (0.44, 0.24, 0.068, 2),  # Upper left rose
        (0.58, 0.24, 0.066, 1),  # Upper right rose
        (0.42, 0.44, 0.072, 0),  # Lower left blush rose
        (0.58, 0.44, 0.070, 2),  # Lower right deep rose
    ]
    roses = []
    for rx, ry, rr, palette_id in rose_specs:
        petals = []
        n_petals = 22
        for k in range(n_petals):
            frac = k / (n_petals - 1)  # 0 = inner bud, 1 = outer blooming petal
            ang = k * golden_angle + rng.uniform(-0.08, 0.08)
            dist = rr * (0.06 + frac * 0.46)
            pw = rr * (0.24 + frac * 0.36)
            ph = rr * (0.20 + frac * 0.30)
            petals.append({
                "ang": r4(ang),
                "d": r4(dist),
                "w": r4(pw),
                "h": r4(ph),
                "f": r4(frac),
            })
        roses.append({
            "x": r4(rx),
            "y": r4(ry),
            "r": r4(rr),
            "pal": palette_id,
            "rot": r4(rng.uniform(0, math.tau)),
            "petals": petals,
        })

    # 6. Delicate Gypsophila (Baby's Breath) white micro-blossom sprays
    babys_breath = []
    for _ in range(38):
        ang = rng.uniform(0, math.tau)
        dist = (rng.random() ** 0.58) * 0.29
        bx = cx + math.cos(ang) * dist * 1.15
        by = cy + math.sin(ang) * dist * 0.78
        babys_breath.append({
            "x": r4(bx),
            "y": r4(by),
            "r": r4(rng.uniform(0.008, 0.015)),
            "ph": r4(rng.uniform(0, math.tau)),
        })

    # 7. Front frosted wrapping cone folds + delicate rim pleats
    front_papers = [
        {"pts": [[0.23, 0.46], [0.50, 0.54], [0.54, 0.89], [0.43, 0.89]], "tone": 0},
        {"pts": [[0.77, 0.46], [0.50, 0.54], [0.46, 0.89], [0.57, 0.89]], "tone": 1},
        {"pts": [[0.30, 0.43], [0.50, 0.57], [0.70, 0.43], [0.50, 0.64]], "tone": 2},
    ]

    # 8. Satin ribbon waist, double bow loops & flowing S-curve tails
    ribbon = {
        "knotX": 0.50,
        "knotY": 0.615,
        "waistY": 0.61,
        "loops": [
            {"cx": 0.37, "cy": 0.585, "rx": 0.115, "ry": 0.048, "rot": -0.22},
            {"cx": 0.63, "cy": 0.585, "rx": 0.115, "ry": 0.048, "rot": 0.22},
            {"cx": 0.39, "cy": 0.645, "rx": 0.095, "ry": 0.036, "rot": 0.32},
            {"cx": 0.61, "cy": 0.645, "rx": 0.095, "ry": 0.036, "rot": -0.32},
        ],
        "tails": [
            [[0.485, 0.63], [0.41, 0.72], [0.35, 0.82], [0.30, 0.94]],
            [[0.515, 0.63], [0.58, 0.73], [0.65, 0.83], [0.71, 0.94]],
        ],
    }

    # 9. Micro fairy lights twinkling across the bouquet & translucent wrap
    fairy_lights = []
    for _ in range(28):
        ang = rng.uniform(0, math.tau)
        dist = (rng.random() ** 0.62) * 0.28
        fx = cx + math.cos(ang) * dist * 1.15
        fy = cy + math.sin(ang) * dist * 0.82
        fairy_lights.append({
            "x": r4(fx),
            "y": r4(fy),
            "s": r4(rng.uniform(0.75, 1.38)),
            "ph": r4(rng.uniform(0, math.tau)),
            "sp": r4(rng.uniform(1.6, 3.6)),
            "k": 0 if rng.random() < 0.62 else 1 if rng.random() < 0.65 else 2,
        })
    # A few fairy lights glowing inside the lower wrap
    for _ in range(6):
        fairy_lights.append({
            "x": r4(rng.uniform(0.42, 0.58)),
            "y": r4(rng.uniform(0.55, 0.76)),
            "s": r4(rng.uniform(0.7, 1.15)),
            "ph": r4(rng.uniform(0, math.tau)),
            "sp": r4(rng.uniform(1.4, 2.9)),
            "k": 0,
        })

    return {
        "backPapers": back_papers,
        "eucalyptus": eucalyptus,
        "sakuraSprigs": sakura_sprigs,
        "sakuraBlossoms": sakura_blossoms,
        "lavender": lavender,
        "roses": roses,
        "babysBreath": babys_breath,
        "frontPapers": front_papers,
        "ribbon": ribbon,
        "fairyLights": fairy_lights,
    }


def main() -> None:
    # Desktop 16:9: sweeping ancient glowing sakura tree on the right; starry aurora sky on the left
    desktop = build_variant(
        seed=20270821,
        tree_x=0.81,
        tree_y=0.85,
        trunk_len=0.235,
        trunk_thick=0.036,
        initial_angle=-math.pi / 2 - 0.16,
        x_min=0.44,
        x_max=0.98,
        y_min=0.045,
        horizon_y=0.65,
        max_depth=5,
        blossom_scale=1.08,
        is_mobile=False,
    )

    # Mobile 9:16: luminous sakura tree centered lower; calm aurora sky in upper third
    mobile = build_variant(
        seed=20270914,
        tree_x=0.52,
        tree_y=0.85,
        trunk_len=0.148,
        trunk_thick=0.044,
        initial_angle=-math.pi / 2 - 0.04,
        x_min=0.04,
        x_max=0.96,
        y_min=0.31,
        horizon_y=0.69,
        max_depth=5,
        blossom_scale=0.86,
        is_mobile=True,
    )

    bouquet = build_bouquet()

    payload = {
        "generator": "generate_scene.py",
        "version": 2,
        "desktop": desktop,
        "mobile": mobile,
        "bouquet": bouquet,
    }

    OUT_FILE.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    size_kb = OUT_FILE.stat().st_size / 1024
    print(
        f"Generated {OUT_FILE.name} ({size_kb:.1f} KB) — "
        f"desktop: {len(desktop['branches'])} branches, {len(desktop['blossoms'])} blossoms, {len(desktop['barkLines'])} bark lines | "
        f"mobile: {len(mobile['branches'])} branches, {len(mobile['blossoms'])} blossoms | "
        f"bouquet: {len(bouquet['roses'])} roses, {len(bouquet['sakuraBlossoms'])} sakura, {len(bouquet['eucalyptus'])} sprigs, {len(bouquet['fairyLights'])} fairy lights"
    )


if __name__ == "__main__":
    main()
