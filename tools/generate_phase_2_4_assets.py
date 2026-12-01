#!/usr/bin/env python3
"""DOMOLUX Phase 2.4 - Complete Asset Generator & Specification Synthesizer.
Strict boundary checking:
- x in [-0.5, 0.5]
- z in [-0.5, 0.5]
- y in [0.0, 1.0]
- w in (0, 1]
- d in (0, 1]
- h in (0, 1]
- y + h <= 1.0001
"""

import json
import os

OUT_DIR = "domolux/source/phase_2_4"
SPEC_DOC = "docs/audits/phase_2_4/PHASE_2_4_SIGNATURE_ASSET_SPECIFICATION.md"
os.makedirs(OUT_DIR, exist_ok=True)

def create_box(x, z, w, d, y, h, color, finish=None, material=None, edges=None, glow=None, screen=None, fix=None):
    part = {
        "shape": "box",
        "x": round(x, 4),
        "z": round(z, 4),
        "w": round(w, 4),
        "d": round(d, 4),
        "y": round(y, 4),
        "h": round(h, 4),
        "color": color
    }
    if finish: part["finish"] = finish
    if material: part["material"] = material
    if edges: part["edges"] = edges
    if glow: part["glow"] = glow
    if screen: part["screen"] = screen
    if fix: part["fix"] = fix
    return part

def create_cyl(x, z, w, d, y, h, color, axis="y", finish=None, material=None, edges=None, glow=None, rot=None):
    part = {
        "shape": "cyl",
        "x": round(x, 4),
        "z": round(z, 4),
        "w": round(w, 4),
        "d": round(d, 4),
        "y": round(y, 4),
        "h": round(h, 4),
        "color": color,
        "axis": axis
    }
    if finish: part["finish"] = finish
    if material: part["material"] = material
    if edges: part["edges"] = edges
    if glow: part["glow"] = glow
    if rot: part["rot"] = rot
    return part

def create_loft(x, z, w, d, y, h, tx, tz, tw, td, color, finish=None, material=None, edges=None):
    part = {
        "shape": "loft",
        "x": round(x, 4),
        "z": round(z, 4),
        "w": round(w, 4),
        "d": round(d, 4),
        "y": round(y, 4),
        "h": round(h, 4),
        "tx": round(tx, 4),
        "tz": round(tz, 4),
        "tw": round(tw, 4),
        "td": round(td, 4),
        "color": color
    }
    if finish: part["finish"] = finish
    if material: part["material"] = material
    if edges: part["edges"] = edges
    return part

assets = []

# ------------------------------------------------------------------------------
# 01. arch_glass_balustrade
# ------------------------------------------------------------------------------
p01 = []
p01.append(create_box(0, 0, 1.0, 0.70, 0.0, 0.12, "#c8a038", material="brass_brushed", edges=True))
p01.append(create_box(0, 0, 0.98, 0.50, 0.02, 0.10, "#1a1a1a"))
for x in [-0.38, -0.13, 0.13, 0.38]:
    p01.append(create_box(x, 0, 0.08, 0.75, 0.0, 0.14, "#c8a038", material="brass_brushed"))
for x in [-0.33, 0.0, 0.33]:
    p01.append(create_box(x, 0, 0.315, 0.12, 0.12, 0.84, "#e0f0f8", edges="faint"))
p01.append(create_box(0, 0, 1.0, 0.35, 0.96, 0.04, "#c8a038", material="brass_brushed", edges=True))
p01.append(create_box(0, 0, 0.98, 0.20, 0.94, 0.02, "#1a1a1a"))
p01.append(create_box(-0.495, 0, 0.01, 0.40, 0.0, 1.0, "#c8a038", material="brass_brushed"))
p01.append(create_box(0.495, 0, 0.01, 0.40, 0.0, 1.0, "#c8a038", material="brass_brushed"))

assets.append({
    "id": "arch_glass_balustrade",
    "name": {
        "en": "Domolux Signature Frameless Glass Balustrade System",
        "de": "Domolux Rahmenloses Glasgeländersystem",
        "ar": "نظام درابزين زجاجي بدون إطار دومولوكس"
    },
    "category": "Architectural Systems",
    "group": "stairs",
    "room": ["living", "outdoor", "hall"],
    "size": [2.4, 0.12, 1.05],
    "mount": "floor",
    "parts": p01
})

# ------------------------------------------------------------------------------
# 02. arch_fluted_wall_panel
# ------------------------------------------------------------------------------
p02 = []
p02.append(create_box(0, -0.35, 1.0, 0.30, 0.0, 1.0, "#28201a", finish="wood", material="walnut_american"))
p02.append(create_box(0, -0.15, 1.0, 0.50, 0.0, 0.05, "#28201a", finish="wood", material="walnut_american", edges=True))
p02.append(create_box(0, -0.10, 1.0, 0.45, 0.05, 0.01, "#c8a038", material="brass_brushed"))
p02.append(create_box(0, -0.15, 1.0, 0.50, 0.96, 0.04, "#28201a", finish="wood", material="walnut_american", edges=True))
p02.append(create_box(0, -0.10, 1.0, 0.45, 0.95, 0.01, "#c8a038", material="brass_brushed"))
num_flutes = 18
spacing = 0.94 / num_flutes
start_x = -0.47 + spacing / 2
for i in range(num_flutes):
    fx = start_x + i * spacing
    p02.append(create_cyl(fx, 0.15, 0.045, 0.40, 0.06, 0.89, "#3d2d22", finish="wood", material="walnut_american"))

assets.append({
    "id": "arch_fluted_wall_panel",
    "name": {
        "en": "Domolux Sculpted Fluted Boiserie Wall Panel Assembly",
        "de": "Domolux Kannelierte Wandpaneel-Baugruppe",
        "ar": "لوحة جدارية مخددة منحوتة دومولوكس"
    },
    "category": "Architectural Systems",
    "group": "wall",
    "room": ["living", "bedroom", "office"],
    "size": [2.4, 0.08, 2.70],
    "mount": "wall",
    "wall_y": 0.0,
    "parts": p02
})

# ------------------------------------------------------------------------------
# 03. arch_cove_ceiling
# ------------------------------------------------------------------------------
p03 = []
p03.append(create_box(0, -0.42, 1.0, 0.16, 0.0, 0.80, "#dedbd5", finish="body", edges=True))
p03.append(create_box(0, 0.42, 1.0, 0.16, 0.0, 0.80, "#dedbd5", finish="body", edges=True))
p03.append(create_box(-0.42, 0, 0.16, 0.68, 0.0, 0.80, "#dedbd5", finish="body", edges=True))
p03.append(create_box(0.42, 0, 0.16, 0.68, 0.0, 0.80, "#dedbd5", finish="body", edges=True))
p03.append(create_box(0, -0.32, 0.80, 0.08, 0.50, 0.10, "#dedbd5", finish="body"))
p03.append(create_box(0, 0.32, 0.80, 0.08, 0.50, 0.10, "#dedbd5", finish="body"))
p03.append(create_box(-0.32, 0, 0.08, 0.56, 0.50, 0.10, "#dedbd5", finish="body"))
p03.append(create_box(0.32, 0, 0.08, 0.56, 0.50, 0.10, "#dedbd5", finish="body"))
p03.append(create_box(0, -0.32, 0.78, 0.04, 0.62, 0.06, "#fff5e6", glow=True))
p03.append(create_box(0, 0.32, 0.78, 0.04, 0.62, 0.06, "#fff5e6", glow=True))
p03.append(create_box(-0.32, 0, 0.04, 0.54, 0.62, 0.06, "#fff5e6", glow=True))
p03.append(create_box(0.32, 0, 0.04, 0.54, 0.62, 0.06, "#fff5e6", glow=True))
p03.append(create_box(0, 0, 0.60, 0.60, 0.85, 0.15, "#f5f3f0", finish="body", edges="faint"))
p03.append(create_box(0, -0.30, 0.62, 0.02, 0.83, 0.04, "#c8a038", material="brass_brushed"))
p03.append(create_box(0, 0.30, 0.62, 0.02, 0.83, 0.04, "#c8a038", material="brass_brushed"))
p03.append(create_box(-0.30, 0, 0.02, 0.62, 0.83, 0.04, "#c8a038", material="brass_brushed"))
p03.append(create_box(0.30, 0, 0.02, 0.62, 0.83, 0.04, "#c8a038", material="brass_brushed"))

assets.append({
    "id": "arch_cove_ceiling",
    "name": {
        "en": "Domolux Concealed Architectural Cove Ceiling Assembly",
        "de": "Domolux Abgehängte Voutendecke mit Indirektlicht",
        "ar": "سقف مستعار بإضاءة مخفية دومولوكس"
    },
    "category": "Architectural Systems",
    "group": "ceiling",
    "room": ["living", "dining", "bedroom"],
    "size": [3.0, 3.0, 0.25],
    "mount": "ceiling",
    "light": "ceiling",
    "parts": p03
})

# ------------------------------------------------------------------------------
# 04. arch_wall_niche
# ------------------------------------------------------------------------------
p04 = []
p04.append(create_box(0, -0.40, 1.0, 0.20, 0.0, 1.0, "#ffffff", material="marble_calacatta", edges=True))
p04.append(create_box(-0.44, 0.10, 0.12, 0.80, 0.0, 1.0, "#ffffff", material="marble_calacatta", edges=True))
p04.append(create_box(0.44, 0.10, 0.12, 0.80, 0.0, 1.0, "#ffffff", material="marble_calacatta", edges=True))
p04.append(create_box(0, 0.10, 1.0, 0.80, 0.0, 0.08, "#ffffff", material="marble_calacatta", edges=True))
p04.append(create_box(0, 0.10, 1.0, 0.80, 0.94, 0.06, "#ffffff", material="marble_calacatta", edges=True))
p04.append(create_box(-0.37, 0.45, 0.02, 0.10, 0.08, 0.86, "#c8a038", material="brass_brushed"))
p04.append(create_box(0.37, 0.45, 0.02, 0.10, 0.08, 0.86, "#c8a038", material="brass_brushed"))
p04.append(create_box(0, 0.45, 0.76, 0.10, 0.08, 0.015, "#c8a038", material="brass_brushed"))
p04.append(create_box(0, 0.45, 0.76, 0.10, 0.925, 0.015, "#c8a038", material="brass_brushed"))
for y in [0.38, 0.68]:
    p04.append(create_box(0, 0.05, 0.74, 0.70, y, 0.035, "#ffffff", material="marble_calacatta", edges=True))
    p04.append(create_box(0, 0.40, 0.74, 0.04, y, 0.035, "#c8a038", material="brass_brushed"))
    p04.append(create_box(-0.36, 0.05, 0.02, 0.70, y - 0.02, 0.02, "#c8a038", material="brass_brushed"))
    p04.append(create_box(0.36, 0.05, 0.02, 0.70, y - 0.02, 0.02, "#c8a038", material="brass_brushed"))
p04.append(create_cyl(0, 0.05, 0.14, 0.14, 0.92, 0.02, "#c8a038", material="brass_brushed"))
p04.append(create_cyl(0, 0.05, 0.08, 0.08, 0.915, 0.01, "#fff2db", glow=True))

assets.append({
    "id": "arch_wall_niche",
    "name": {
        "en": "Domolux Monolithic Calacatta Marble Architectural Niche",
        "de": "Domolux Monolithische Calacatta-Marmornische",
        "ar": "تجويف جداري معماري من رخام كالاكاتا دومولوكس"
    },
    "category": "Architectural Systems",
    "group": "wall",
    "room": ["bath", "living", "hall"],
    "size": [1.2, 0.28, 2.10],
    "mount": "wall",
    "wall_y": 0.15,
    "parts": p04
})

# ------------------------------------------------------------------------------
# 05. arch_column_cladding
# ------------------------------------------------------------------------------
p05 = []
p05.append(create_box(0, 0, 0.94, 0.94, 0.0, 0.06, "#c8a038", material="brass_brushed", edges=True))
p05.append(create_box(0, 0, 0.90, 0.90, 0.06, 0.02, "#1a1a1a"))
p05.append(create_box(0, 0, 0.86, 0.86, 0.08, 0.04, "#c8a038", material="brass_brushed"))
p05.append(create_box(0, 0, 0.78, 0.78, 0.12, 0.78, "#28201a", finish="wood", material="oak_smoked"))
for cx, cz in [(-0.34, -0.34), (-0.34, 0.34), (0.34, -0.34), (0.34, 0.34)]:
    p05.append(create_cyl(cx, cz, 0.20, 0.20, 0.12, 0.78, "#322822", finish="wood", material="oak_smoked"))
for fx in [-0.18, 0.18]:
    p05.append(create_cyl(fx, -0.38, 0.08, 0.08, 0.12, 0.78, "#28201a", finish="wood", material="oak_smoked"))
    p05.append(create_cyl(fx, 0.38, 0.08, 0.08, 0.12, 0.78, "#28201a", finish="wood", material="oak_smoked"))
for fz in [-0.18, 0.18]:
    p05.append(create_cyl(-0.38, fz, 0.08, 0.08, 0.12, 0.78, "#28201a", finish="wood", material="oak_smoked"))
    p05.append(create_cyl(0.38, fz, 0.08, 0.08, 0.12, 0.78, "#28201a", finish="wood", material="oak_smoked"))
p05.append(create_box(0, 0, 0.86, 0.86, 0.90, 0.04, "#c8a038", material="brass_brushed"))
p05.append(create_box(0, 0, 0.90, 0.90, 0.94, 0.02, "#1a1a1a"))
p05.append(create_box(0, 0, 0.94, 0.94, 0.96, 0.04, "#c8a038", material="brass_brushed", edges=True))

assets.append({
    "id": "arch_column_cladding",
    "name": {
        "en": "Domolux Sculptural Fluted Column Cladding Assembly",
        "de": "Domolux Kannelierte Säulenverkleidung",
        "ar": "كسوة أعمدة مخددة منحوتة دومولوكس"
    },
    "category": "Architectural Systems",
    "group": "wall",
    "room": ["living", "hall", "office"],
    "size": [0.65, 0.65, 2.80],
    "mount": "floor",
    "parts": p05
})

# ------------------------------------------------------------------------------
# 06. arch_slatted_divider
# ------------------------------------------------------------------------------
p06 = []
p06.append(create_box(0, 0, 1.0, 0.90, 0.0, 0.04, "#28201a", finish="wood", material="oak_smoked", edges=True))
p06.append(create_box(0, 0, 0.98, 0.80, 0.04, 0.015, "#c8a038", material="brass_brushed"))
p06.append(create_box(0, 0, 0.98, 0.80, 0.96, 0.015, "#c8a038", material="brass_brushed"))
p06.append(create_box(0, 0, 1.0, 0.90, 0.975, 0.025, "#28201a", finish="wood", material="oak_smoked", edges=True))
num_slats = 10
slat_spacing = 0.90 / num_slats
start_sx = -0.45 + slat_spacing / 2
for i in range(num_slats):
    sx = start_sx + i * slat_spacing
    p06.append(create_cyl(sx, 0, 0.03, 0.03, 0.055, 0.02, "#c8a038", material="brass_brushed"))
    p06.append(create_cyl(sx, 0, 0.03, 0.03, 0.94, 0.02, "#c8a038", material="brass_brushed"))
    p06.append(create_box(sx, 0, 0.045, 0.65, 0.075, 0.865, "#30261f", finish="wood", material="oak_smoked"))

assets.append({
    "id": "arch_slatted_divider",
    "name": {
        "en": "Domolux Aerodynamic Timber Slat Spatial Divider",
        "de": "Domolux Aerodynamischer Holzlamellen-Raumteiler",
        "ar": "فاصل مساحي بشرائح خشبية انسيابية دومولوكس"
    },
    "category": "Architectural Systems",
    "group": "living",
    "room": ["living", "dining", "office", "hall"],
    "size": [2.2, 0.18, 2.70],
    "mount": "floor",
    "parts": p06
})

# ------------------------------------------------------------------------------
# 07. builtin_waterfall_island
# ------------------------------------------------------------------------------
p07 = []
p07.append(create_box(0, 0, 1.0, 1.0, 0.94, 0.06, "#ffffff", material="marble_calacatta", edges=True))
p07.append(create_box(-0.475, 0, 0.05, 1.0, 0.0, 0.94, "#ffffff", material="marble_calacatta", edges=True))
p07.append(create_box(0.475, 0, 0.05, 1.0, 0.0, 0.94, "#ffffff", material="marble_calacatta", edges=True))
p07.append(create_box(0, -0.05, 0.90, 0.85, 0.92, 0.02, "#c8a038", material="brass_brushed"))
p07.append(create_box(0, -0.12, 0.90, 0.68, 0.08, 0.84, "#28201a", finish="wood", material="walnut_american"))
p07.append(create_box(0, -0.10, 0.88, 0.60, 0.0, 0.08, "#c8a038", material="brass_brushed"))
for dx in [-0.3375, -0.1125, 0.1125, 0.3375]:
    p07.append(create_box(dx, -0.47, 0.21, 0.03, 0.10, 0.80, "#3d2d22", finish="front", material="walnut_american", edges=True))
    p07.append(create_box(dx, -0.475, 0.16, 0.015, 0.87, 0.025, "#c8a038", material="brass_brushed"))
p07.append(create_box(0, 0.28, 0.90, 0.36, 0.92, 0.02, "#c8a038", material="brass_brushed"))
p07.append(create_box(0, 0.10, 0.88, 0.03, 0.08, 0.84, "#28201a", finish="wood", material="walnut_american"))

assets.append({
    "id": "builtin_waterfall_island",
    "name": {
        "en": "Domolux Waterfall Bookmatched Stone Kitchen Island",
        "de": "Domolux Kücheninsel mit Wasserfall-Steinkante",
        "ar": "جزيرة مطبخ رخامية بحواف شلالية متصلة دومولوكس"
    },
    "category": "Built-In Luxury Interior Systems",
    "group": "kitchen",
    "room": ["kitchen", "dining"],
    "size": [2.8, 1.10, 0.92],
    "mount": "floor",
    "surface": True,
    "parts": p07
})

# ------------------------------------------------------------------------------
# 08. builtin_pantry_cabinet
# ------------------------------------------------------------------------------
p08 = []
p08.append(create_box(0, 0, 1.0, 1.0, 0.05, 0.95, "#28201a", finish="wood", material="oak_smoked", edges=True))
p08.append(create_box(0, -0.04, 0.98, 0.90, 0.0, 0.05, "#c8a038", material="brass_brushed"))
for y in [0.08, 0.24]:
    p08.append(create_box(0, 0.47, 0.96, 0.03, y, 0.14, "#30261f", finish="front", material="oak_smoked", edges=True))
    p08.append(create_box(0, 0.49, 0.40, 0.02, y + 0.10, 0.02, "#c8a038", material="brass_brushed"))
p08.append(create_box(0, 0.05, 0.94, 0.85, 0.40, 0.03, "#ffffff", material="marble_calacatta", edges=True))
p08.append(create_box(0, -0.40, 0.94, 0.05, 0.43, 0.22, "#ffffff", material="marble_calacatta"))
p08.append(create_box(0, 0.05, 0.94, 0.85, 0.65, 0.02, "#c8a038", material="brass_brushed"))
p08.append(create_box(0, 0.0, 0.90, 0.03, 0.645, 0.015, "#fff2db", glow=True))
for i, x in enumerate([-0.245, 0.245]):
    p08.append(create_box(x, 0.47, 0.475, 0.03, 0.68, 0.30, "#30261f", finish="front", material="oak_smoked", edges=True))
    hx = x + (0.21 if i == 0 else -0.21)
    p08.append(create_cyl(hx, 0.49, 0.015, 0.015, 0.69, 0.28, "#c8a038", material="brass_brushed"))

assets.append({
    "id": "builtin_pantry_cabinet",
    "name": {
        "en": "Domolux Full-Height Architectural Pantry Tower",
        "de": "Domolux Raumhoher Architektonischer Vorratsschrank",
        "ar": "خزانة مؤن معمارية بارتفاع كامل دومولوكس"
    },
    "category": "Built-In Luxury Interior Systems",
    "group": "kitchen",
    "room": ["kitchen", "storage"],
    "size": [1.2, 0.65, 2.40],
    "mount": "floor",
    "parts": p08
})

# ------------------------------------------------------------------------------
# 09. builtin_double_vanity
# ------------------------------------------------------------------------------
# Height: 0.85m total (vanity carcass + marble slab + faucets)
p09 = []
# Floating American walnut cabinet carcass
p09.append(create_box(0, -0.04, 0.96, 0.88, 0.08, 0.54, "#28201a", finish="wood", material="walnut_american"))
# Seamless Calacatta marble countertop slab with splashback
p09.append(create_box(0, 0, 1.0, 1.0, 0.62, 0.08, "#ffffff", material="marble_calacatta", edges=True))
p09.append(create_box(0, -0.47, 1.0, 0.06, 0.62, 0.12, "#ffffff", material="marble_calacatta"))
# Sinks & faucets
for bx in [-0.27, 0.27]:
    p09.append(create_box(bx, 0.02, 0.28, 0.55, 0.54, 0.08, "#ffffff", material="marble_calacatta"))
    p09.append(create_box(bx, 0.02, 0.24, 0.48, 0.55, 0.06, "#1a1a1a"))
    p09.append(create_cyl(bx, -0.32, 0.03, 0.03, 0.70, 0.22, "#c8a038", material="brass_brushed"))
    p09.append(create_box(bx, -0.22, 0.025, 0.20, 0.90, 0.025, "#c8a038", material="brass_brushed"))
    p09.append(create_cyl(bx + 0.10, -0.32, 0.04, 0.04, 0.70, 0.08, "#c8a038", material="brass_brushed"))
# Drawers
for row_i, y in enumerate([0.10, 0.36]):
    for col_i, x in enumerate([-0.245, 0.245]):
        p09.append(create_box(x, 0.43, 0.465, 0.04, y, 0.24, "#3d2d22", finish="front", material="walnut_american", edges=True))
        p09.append(create_box(x, 0.46, 0.30, 0.02, y + 0.20, 0.025, "#c8a038", material="brass_brushed"))
p09.append(create_box(0, 0, 0.90, 0.04, 0.04, 0.02, "#fff2db", glow=True))

assets.append({
    "id": "builtin_double_vanity",
    "name": {
        "en": "Domolux Floating Luxury Dual-Basin Vanity System",
        "de": "Domolux Schwebender Doppel-Waschtisch",
        "ar": "وحدة حوض حمام مزدوج معلقة فاخرة دومولوكس"
    },
    "category": "Built-In Luxury Interior Systems",
    "group": "bath",
    "room": ["bath"],
    "size": [1.8, 0.55, 0.85],
    "mount": "wall",
    "wall_y": 0.40,
    "surface": True,
    "parts": p09
})

# ------------------------------------------------------------------------------
# 10. builtin_wardrobe_bay
# ------------------------------------------------------------------------------
p10 = []
p10.append(create_box(-0.485, 0, 0.03, 1.0, 0.0, 1.0, "#28201a", finish="wood", material="oak_smoked", edges=True))
p10.append(create_box(0.485, 0, 0.03, 1.0, 0.0, 1.0, "#28201a", finish="wood", material="oak_smoked", edges=True))
p10.append(create_box(0, 0, 0.03, 0.96, 0.05, 0.95, "#28201a", finish="wood", material="oak_smoked"))
p10.append(create_box(0, 0, 1.0, 1.0, 0.96, 0.04, "#28201a", finish="wood", material="oak_smoked", edges=True))
p10.append(create_box(0, 0, 1.0, 1.0, 0.0, 0.05, "#28201a", finish="wood", material="oak_smoked", edges=True))
p10.append(create_box(0, -0.47, 0.97, 0.06, 0.05, 0.91, "#1e1814"))
p10.append(create_box(-0.24, -0.05, 0.46, 0.86, 0.82, 0.03, "#30261f", finish="wood", material="oak_smoked"))
p10.append(create_cyl(-0.24, 0, 0.03, 0.03, 0.77, 0.02, "#c8a038", material="brass_brushed", axis="x"))
p10.append(create_box(-0.24, -0.05, 0.46, 0.86, 0.12, 0.03, "#30261f", finish="wood", material="oak_smoked"))
p10.append(create_box(-0.24, -0.42, 0.44, 0.02, 0.81, 0.015, "#fff2db", glow=True))
for sy in [0.82, 0.62, 0.42]:
    p10.append(create_box(0.24, -0.05, 0.46, 0.86, sy, 0.03, "#30261f", finish="wood", material="oak_smoked"))
    p10.append(create_box(0.24, 0.37, 0.46, 0.03, sy, 0.03, "#c8a038", material="brass_brushed"))
    p10.append(create_box(0.24, -0.42, 0.44, 0.02, sy - 0.01, 0.015, "#fff2db", glow=True))
for dy in [0.08, 0.19, 0.30]:
    p10.append(create_box(0.24, 0.05, 0.45, 0.85, dy, 0.09, "#3d2d22", finish="front", material="oak_smoked", edges=True))
    p10.append(create_box(0.24, 0.48, 0.25, 0.02, dy + 0.06, 0.02, "#c8a038", material="brass_brushed"))

assets.append({
    "id": "builtin_wardrobe_bay",
    "name": {
        "en": "Domolux Walk-In Wardrobe Architectural Storage Bay",
        "de": "Domolux Begehbarer Kleiderschrank-Systemkorpus",
        "ar": "وحدة خزانة ملابس مفتوحة معمارية دومولوكس"
    },
    "category": "Built-In Luxury Interior Systems",
    "group": "storage",
    "room": ["bedroom", "storage"],
    "size": [2.0, 0.60, 2.40],
    "mount": "floor",
    "parts": p10
})

# ------------------------------------------------------------------------------
# 11. builtin_media_wall
# ------------------------------------------------------------------------------
p11 = []
p11.append(create_box(0, -0.40, 1.0, 0.20, 0.0, 1.0, "#28201a", finish="wood", material="walnut_american"))
p11.append(create_box(0, 0.05, 0.94, 0.70, 0.0, 0.22, "#ffffff", material="marble_calacatta", edges=True))
p11.append(create_box(0, 0.05, 0.92, 0.66, 0.04, 0.16, "#28201a", finish="wood", material="walnut_american"))
p11.append(create_box(0, 0.02, 0.90, 0.58, 0.0, 0.04, "#c8a038", material="brass_brushed"))
for dx in [-0.29, 0.0, 0.29]:
    p11.append(create_box(dx, 0.40, 0.27, 0.03, 0.05, 0.14, "#3d2d22", finish="front", material="walnut_american", edges=True))
    p11.append(create_box(dx, 0.42, 0.15, 0.015, 0.16, 0.02, "#c8a038", material="brass_brushed"))
p11.append(create_box(-0.08, -0.28, 0.56, 0.05, 0.30, 0.58, "#121214", screen=True, edges="glow"))
p11.append(create_box(-0.08, -0.30, 0.58, 0.02, 0.29, 0.60, "#fff5e6", glow=True))
for sy in [0.38, 0.58, 0.78]:
    p11.append(create_box(0.34, -0.15, 0.24, 0.40, sy, 0.03, "#28201a", finish="wood", material="oak_smoked", edges=True))
    p11.append(create_box(0.34, 0.05, 0.24, 0.03, sy, 0.03, "#c8a038", material="brass_brushed"))
    p11.append(create_box(0.34, -0.32, 0.22, 0.02, sy - 0.01, 0.015, "#fff2db", glow=True))
p11.append(create_box(-0.08, -0.15, 0.48, 0.20, 0.24, 0.045, "#222226", finish="fabric"))

assets.append({
    "id": "builtin_media_wall",
    "name": {
        "en": "Domolux Signature Architectural Media Wall Suite",
        "de": "Domolux Architektonische Medienwand-Baugruppe",
        "ar": "وحدة جدارية معمارية لشاشة العرض والوسائط دومولوكس"
    },
    "category": "Built-In Luxury Interior Systems",
    "group": "living",
    "room": ["living"],
    "size": [3.2, 0.45, 2.40],
    "mount": "floor",
    "surface": True,
    "parts": p11
})

# ------------------------------------------------------------------------------
# 12. builtin_entry_console
# ------------------------------------------------------------------------------
p12 = []
p12.append(create_box(0, 0, 0.96, 0.94, 0.88, 0.12, "#ffffff", material="marble_calacatta", edges=True))
p12.append(create_box(0, -0.45, 0.90, 0.10, 0.10, 0.78, "#1a1a1a"))
p12.append(create_box(0, -0.05, 0.92, 0.82, 0.12, 0.76, "#28201a", finish="wood", material="walnut_american"))
p12.append(create_cyl(-0.43, -0.05, 0.10, 0.82, 0.12, 0.76, "#3d2d22", finish="wood", material="walnut_american"))
p12.append(create_cyl(0.43, -0.05, 0.10, 0.82, 0.12, 0.76, "#3d2d22", finish="wood", material="walnut_american"))
for dx in [-0.22, 0.22]:
    p12.append(create_box(dx, 0.38, 0.40, 0.04, 0.16, 0.68, "#3d2d22", finish="front", material="walnut_american", edges=True))
    p12.append(create_box(dx, 0.41, 0.18, 0.02, 0.72, 0.03, "#c8a038", material="brass_brushed"))
p12.append(create_box(0.25, 0.05, 0.24, 0.45, 0.96, 0.025, "#c8a038", material="brass_brushed", edges=True))
p12.append(create_box(0, -0.05, 0.86, 0.76, 0.08, 0.03, "#fff2db", glow=True))

assets.append({
    "id": "builtin_entry_console",
    "name": {
        "en": "Domolux Sculptural Radiused Floating Entry Console",
        "de": "Domolux Schwebende Eingangskonsole mit Rundkanten",
        "ar": "طاولة مدخل جدارية معلقة منحوتة دومولوكس"
    },
    "category": "Built-In Luxury Interior Systems",
    "group": "hall",
    "room": ["hall", "living"],
    "size": [1.4, 0.35, 0.28],
    "mount": "wall",
    "wall_y": 0.85,
    "surface": True,
    "parts": p12
})

# ------------------------------------------------------------------------------
# 13. light_linear_channel
# ------------------------------------------------------------------------------
p13 = []
p13.append(create_box(0, 0, 1.0, 0.90, 0.10, 0.88, "#18181c", finish="body"))
p13.append(create_box(0, -0.45, 1.0, 0.10, 0.88, 0.10, "#c8a038", material="brass_brushed"))
p13.append(create_box(0, 0.45, 1.0, 0.10, 0.88, 0.10, "#c8a038", material="brass_brushed"))
p13.append(create_box(0, 0, 0.98, 0.68, 0.85, 0.14, "#ffffff", glow=True))
p13.append(create_box(0, 0, 0.95, 0.40, 0.30, 0.30, "#fff8eb", glow=True))
p13.append(create_box(-0.490, 0, 0.010, 0.90, 0.10, 0.88, "#c8a038", material="brass_brushed"))
p13.append(create_box(0.490, 0, 0.010, 0.90, 0.10, 0.88, "#c8a038", material="brass_brushed"))

assets.append({
    "id": "light_linear_channel",
    "name": {
        "en": "Domolux Recessed Trimless Architectural Linear Light",
        "de": "Domolux Randlose Architektonische Lichtlinie",
        "ar": "قناة إضاءة خطية معمارية غائرة بدون إطار دومولوكس"
    },
    "category": "Architectural Lighting Systems",
    "group": "lighting",
    "room": ["living", "hall", "kitchen", "office"],
    "size": [2.4, 0.08, 0.08],
    "mount": "ceiling",
    "light": "strip",
    "parts": p13
})

# ------------------------------------------------------------------------------
# 14. light_magnetic_track
# ------------------------------------------------------------------------------
p14 = []
p14.append(create_box(0, 0, 1.0, 0.60, 0.80, 0.20, "#18181c", finish="body", edges=True))
p14.append(create_box(0, 0, 0.96, 0.35, 0.70, 0.10, "#0d0d0f"))
for px in [-0.30, 0.0, 0.30]:
    p14.append(create_box(px, 0, 0.05, 0.40, 0.65, 0.15, "#18181c"))
    p14.append(create_cyl(px, 0, 0.02, 0.02, 0.55, 0.10, "#c8a038", material="brass_brushed"))
    p14.append(create_cyl(px, 0, 0.05, 0.05, 0.15, 0.40, "#18181c", finish="body"))
    p14.append(create_cyl(px, 0, 0.052, 0.052, 0.12, 0.06, "#c8a038", material="brass_brushed"))
    p14.append(create_cyl(px, 0, 0.04, 0.04, 0.10, 0.02, "#fff5e0", glow=True))
p14.append(create_box(0.15, 0, 0.18, 0.35, 0.65, 0.12, "#18181c"))
p14.append(create_box(0.15, 0, 0.17, 0.30, 0.60, 0.05, "#ffffff", glow=True))

assets.append({
    "id": "light_magnetic_track",
    "name": {
        "en": "Domolux Magnetic Track Lighting System with Pods",
        "de": "Domolux Magnetisches Stromschienen-Lichtsystem",
        "ar": "نظام إضاءة المسار المغناطيسي مع كشافات قابلة للتوجيه دومولوكس"
    },
    "category": "Architectural Lighting Systems",
    "group": "lighting",
    "room": ["living", "kitchen", "gallery", "office"],
    "size": [2.0, 0.06, 0.18],
    "mount": "ceiling",
    "light": "spot",
    "parts": p14
})

# ------------------------------------------------------------------------------
# 15. light_pendant_cluster
# ------------------------------------------------------------------------------
p15 = []
p15.append(create_cyl(0, 0, 0.70, 0.70, 0.97, 0.03, "#c8a038", material="brass_brushed", edges=True))
pendant_coords = [
    (0.0, 0.0, 0.10, 0.28),
    (-0.20, -0.16, 0.25, 0.24),
    (0.20, -0.16, 0.38, 0.22),
    (-0.18, 0.18, 0.48, 0.24),
    (0.18, 0.18, 0.32, 0.26),
]
for px, pz, bottom_y, p_diam in pendant_coords:
    cable_len = 0.97 - (bottom_y + 0.32)
    p15.append(create_cyl(px, pz, 0.012, 0.012, bottom_y + 0.32, cable_len, "#1a1a1a"))
    p15.append(create_cyl(px, pz, 0.08, 0.08, bottom_y + 0.24, 0.08, "#c8a038", material="brass_brushed"))
    p15.append(create_cyl(px, pz, p_diam, p_diam, bottom_y, 0.24, "#e0f0f8", edges="faint"))
    p15.append(create_cyl(px, pz, p_diam * 0.45, p_diam * 0.45, bottom_y + 0.03, 0.16, "#fff4db", glow=True))

assets.append({
    "id": "light_pendant_cluster",
    "name": {
        "en": "Domolux Sculptural Luxury Tiered Pendant Cluster",
        "de": "Domolux Mehrstufiges Luxus-Pendelleuchten-Cluster",
        "ar": "ثريا معلقة متدرجة فاخرة منحوتة دومولوكس"
    },
    "category": "Architectural Lighting Systems",
    "group": "lighting",
    "room": ["dining", "living", "hall"],
    "size": [1.1, 1.1, 1.40],
    "mount": "ceiling",
    "light": "pendant",
    "parts": p15
})

# ------------------------------------------------------------------------------
# 16. light_wall_washer_sconce
# ------------------------------------------------------------------------------
p16 = []
p16.append(create_box(0, -0.42, 0.60, 0.16, 0.20, 0.60, "#1a1a1a"))
p16.append(create_box(0, 0.0, 0.85, 0.70, 0.06, 0.88, "#c8a038", material="brass_brushed", edges=True))
p16.append(create_box(0, 0.05, 0.65, 0.50, 0.94, 0.06, "#ffffff", glow=True))
p16.append(create_box(0, 0.05, 0.72, 0.55, 0.92, 0.02, "#c8a038", material="brass_brushed"))
p16.append(create_box(0, 0.05, 0.65, 0.50, 0.0, 0.06, "#ffffff", glow=True))
p16.append(create_box(0, 0.05, 0.72, 0.55, 0.06, 0.02, "#c8a038", material="brass_brushed"))
p16.append(create_box(-0.43, 0.0, 0.03, 0.40, 0.12, 0.76, "#1a1a1a"))
p16.append(create_box(0.43, 0.0, 0.03, 0.40, 0.12, 0.76, "#1a1a1a"))

assets.append({
    "id": "light_wall_washer_sconce",
    "name": {
        "en": "Domolux Architectural Dual-Grazing Wall Sconce",
        "de": "Domolux Architektonische Wandleuchte mit Wandstreiflicht",
        "ar": "شمعدان حائطي معماري بتوجيه إضاءة مزدوج دومولوكس"
    },
    "category": "Architectural Lighting Systems",
    "group": "lighting",
    "room": ["hall", "living", "bedroom"],
    "size": [0.15, 0.12, 0.45],
    "mount": "wall",
    "wall_y": 1.60,
    "light": "uplight",
    "parts": p16
})

# ------------------------------------------------------------------------------
# 17. bio_planter_bench
# ------------------------------------------------------------------------------
# Size: 2.2m x 0.70m x 0.95m total height
p17 = []
# Monolithic marble planter box (left side)
p17.append(create_box(-0.28, 0, 0.44, 0.94, 0.0, 0.46, "#ffffff", material="marble_calacatta", edges=True))
p17.append(create_box(-0.28, 0, 0.36, 0.82, 0.40, 0.05, "#1c1c18")) # soil
# Foliage reeds
for rx in [-0.40, -0.32, -0.24, -0.16]:
    for rz in [-0.28, 0.0, 0.28]:
        p17.append(create_loft(rx, rz, 0.06, 0.06, 0.45, 0.48, rx, rz, 0.015, 0.015, "#2a4d32", finish="body"))
# Cantilevered bench slats (right side)
for sy in [0.42, 0.46]:
    p17.append(create_box(0.24, 0, 0.52, 0.90, sy, 0.035, "#28201a", finish="wood", material="oak_smoked", edges=True))
# Brass legs
p17.append(create_box(0.42, 0, 0.06, 0.80, 0.0, 0.42, "#c8a038", material="brass_brushed"))
p17.append(create_box(0.04, 0, 0.06, 0.80, 0.0, 0.42, "#c8a038", material="brass_brushed"))
p17.append(create_box(0.24, 0, 0.46, 0.08, 0.10, 0.04, "#c8a038", material="brass_brushed"))

assets.append({
    "id": "bio_planter_bench",
    "name": {
        "en": "Domolux Integrated Stone & Timber Planter Bench",
        "de": "Domolux Architektonische Pflanzbank aus Stein und Holz",
        "ar": "مقعد جلوس معماري مدمج مع حوض نباتات من الرخام والخشب دومولوكس"
    },
    "category": "Signature Biophilic Architectural Elements",
    "group": "living",
    "room": ["living", "hall", "outdoor"],
    "size": [2.2, 0.70, 0.95],
    "mount": "floor",
    "surface": True,
    "parts": p17
})

# ------------------------------------------------------------------------------
# 18. bio_moss_acoustic_hex
# ------------------------------------------------------------------------------
p18 = []
p18.append(create_box(0, -0.38, 0.96, 0.18, 0.04, 0.92, "#1a1a1a"))
hex_cells = [
    (-0.28, 0.65, "#345e3d", "walnut_american"),
    (0.0, 0.65, "#2a4d32", "oak_smoked"),
    (0.28, 0.65, "#436e4b", "brass_brushed"),
    (-0.14, 0.40, "#2a4d32", "brass_brushed"),
    (0.14, 0.40, "#345e3d", "walnut_american"),
    (-0.28, 0.15, "#436e4b", "oak_smoked"),
    (0.0, 0.15, "#345e3d", "brass_brushed"),
    (0.28, 0.15, "#2a4d32", "walnut_american")
]
for hx, hy, moss_color, frame_mat in hex_cells:
    frame_color = "#c8a038" if frame_mat == "brass_brushed" else ("#28201a" if frame_mat == "oak_smoked" else "#3d2d22")
    p18.append(create_cyl(hx, -0.15, 0.24, 0.24, hy, 0.22, frame_color, material=frame_mat, edges=True))
    p18.append(create_cyl(hx, 0.05, 0.20, 0.20, hy + 0.02, 0.18, moss_color, finish="body"))
p18.append(create_box(0, 0.12, 0.90, 0.04, 0.50, 0.02, "#c8a038", material="brass_brushed"))

assets.append({
    "id": "bio_moss_acoustic_hex",
    "name": {
        "en": "Domolux Preserved Moss Hexagonal Acoustic Relief",
        "de": "Domolux Sechseckiges Moos-Akustik-Wandrelief",
        "ar": "لوحة جدارية صوتية سداسية من الطحالب الطبيعية المحفوظة دومولوكس"
    },
    "category": "Signature Biophilic Architectural Elements",
    "group": "decor",
    "room": ["living", "office", "hall"],
    "size": [2.0, 0.15, 1.80],
    "mount": "wall",
    "wall_y": 0.60,
    "parts": p18
})

# ------------------------------------------------------------------------------
# 19. bio_indoor_tree_planter
# ------------------------------------------------------------------------------
p19 = []
p19.append(create_cyl(0, 0, 0.70, 0.70, 0.0, 0.35, "#dedbd5", finish="body", edges=True))
p19.append(create_cyl(0, 0, 0.74, 0.74, 0.0, 0.04, "#c8a038", material="brass_brushed"))
p19.append(create_cyl(0, 0, 0.72, 0.72, 0.33, 0.03, "#c8a038", material="brass_brushed"))
p19.append(create_cyl(0, 0, 0.66, 0.66, 0.32, 0.02, "#1c1815"))
p19.append(create_cyl(0, 0, 0.12, 0.12, 0.34, 0.26, "#30261f", finish="wood", material="oak_smoked"))
branches = [
    (-0.10, -0.08, 0.07, 0.07, 0.58, 0.22, 18),
    (0.12, -0.06, 0.07, 0.07, 0.58, 0.24, -22),
    (0.02, 0.10, 0.06, 0.06, 0.60, 0.20, 10),
]
for bx, bz, bw, bd, by, bh, brot in branches:
    p19.append(create_cyl(bx, bz, bw, bd, by, bh, "#30261f", finish="wood", material="oak_smoked", rot=brot))
canopies = [
    (0.0, 0.0, 0.76, 0.76, 0.82, 0.16, "#2d5234"),
    (-0.18, -0.14, 0.52, 0.52, 0.74, 0.18, "#36613e"),
    (0.18, -0.12, 0.52, 0.52, 0.76, 0.18, "#284b2f"),
    (0.04, 0.18, 0.50, 0.50, 0.72, 0.17, "#36613e"),
    (0.0, 0.0, 0.46, 0.46, 0.92, 0.08, "#42754c"),
]
for cx, cz, cw, cd, cy, ch, foliage_col in canopies:
    p19.append(create_cyl(cx, cz, cw, cd, cy, ch, foliage_col, finish="body"))

assets.append({
    "id": "bio_indoor_tree_planter",
    "name": {
        "en": "Domolux Sculptural Indoor Tree Architectural Planter",
        "de": "Domolux Architektonischer Zimmerbaum im Kannelierten Pflanzkübel",
        "ar": "حوض شجرة داخلية معمارية منحوتة دومولوكس"
    },
    "category": "Signature Biophilic Architectural Elements",
    "group": "living",
    "room": ["living", "dining", "hall", "office"],
    "size": [1.2, 1.2, 2.40],
    "mount": "floor",
    "parts": p19
})

# ------------------------------------------------------------------------------
# 20. bio_architectural_partition
# ------------------------------------------------------------------------------
p20 = []
p20.append(create_box(-0.48, 0, 0.04, 0.80, 0.0, 1.0, "#c8a038", material="brass_brushed", edges=True))
p20.append(create_box(0.48, 0, 0.04, 0.80, 0.0, 1.0, "#c8a038", material="brass_brushed", edges=True))
p20.append(create_box(0, 0, 0.04, 0.80, 0.0, 0.98, "#c8a038", material="brass_brushed"))
p20.append(create_box(0, 0, 1.0, 0.90, 0.0, 0.04, "#c8a038", material="brass_brushed", edges=True))
p20.append(create_box(0, 0, 1.0, 0.90, 0.96, 0.04, "#c8a038", material="brass_brushed", edges=True))
for sy in [0.22, 0.46, 0.70, 0.88]:
    p20.append(create_box(0, 0, 0.96, 0.85, sy, 0.035, "#28201a", finish="wood", material="oak_smoked", edges=True))
planter_positions = [
    (-0.25, 0.255, 0.40, 0.70, 0.16),
    (0.25, 0.495, 0.40, 0.70, 0.16),
    (-0.25, 0.735, 0.40, 0.70, 0.14),
]
for px, py, pw, pd, ph in planter_positions:
    p20.append(create_box(px, 0, pw, pd, py, ph, "#ffffff", material="marble_calacatta", edges=True))
    p20.append(create_box(px, 0, pw * 0.90, pd * 0.85, py + ph, 0.08, "#2d5234", finish="body"))
    p20.append(create_box(px, 0.38, pw * 0.70, 0.05, py - 0.04, ph + 0.04, "#3c6e45", finish="body"))

assets.append({
    "id": "bio_architectural_partition",
    "name": {
        "en": "Domolux Biophilic Tiered Planter Spatial Partition",
        "de": "Domolux Biophiler Raumteiler mit Integrierten Pflanzkuben",
        "ar": "قاطع مساحي حيوي بطوابق أحواض نباتية مدمجة دومولوكس"
    },
    "category": "Signature Biophilic Architectural Elements",
    "group": "living",
    "room": ["living", "dining", "office"],
    "size": [2.4, 0.40, 2.40],
    "mount": "floor",
    "parts": p20
})

# ==============================================================================
# VALIDATION & GENERATION
# ==============================================================================
print(f"Total defined assets: {len(assets)}")
assert len(assets) == 20, "Must define exactly 20 assets!"

summary_rows = []

for idx, a in enumerate(assets, 1):
    aid = a["id"]
    parts = a["parts"]
    size = a["size"]
    
    # Boundary checks
    for p_idx, p in enumerate(parts):
        assert p["shape"] in ["box", "cyl", "loft"], f"{aid} part {p_idx} invalid shape {p['shape']}"
        assert -0.5001 <= p["x"] <= 0.5001, f"{aid} part {p_idx} x out of bounds: {p['x']}"
        assert -0.5001 <= p["z"] <= 0.5001, f"{aid} part {p_idx} z out of bounds: {p['z']}"
        assert 0.0 < p["w"] <= 1.0001, f"{aid} part {p_idx} w out of bounds: {p['w']}"
        assert 0.0 < p["d"] <= 1.0001, f"{aid} part {p_idx} d out of bounds: {p['d']}"
        assert -0.0001 <= p["y"] <= 1.0001, f"{aid} part {p_idx} y out of bounds: {p['y']}"
        assert 0.0 < p["h"] <= 1.0001, f"{aid} part {p_idx} h out of bounds: {p['h']}"
        assert p["y"] + p["h"] <= 1.0001, f"{aid} part {p_idx} y+h out of bounds: {p['y'] + p['h']}"
        if "finish" in p:
            assert p["finish"] in ["wood", "fabric", "front", "body"], f"{aid} invalid finish {p['finish']}"
    
    # Write JSON
    asset_file = os.path.join(OUT_DIR, f"{aid}.json")
    wrapper = {
        "format": "fp3dpack",
        "version": 1,
        "items": [a]
    }
    with open(asset_file, "w") as f:
        json.dump(wrapper, f, indent=2)
    
    tris = sum(32 if p["shape"] == "cyl" else 12 for p in parts)
    mats = sorted(list({p.get("material") for p in parts if p.get("material")}))
    
    summary_rows.append({
        "no": idx,
        "id": aid,
        "name": a["name"]["en"],
        "category": a["category"],
        "size": f"{size[0]:.2f} x {size[1]:.2f} x {size[2]:.2f}m",
        "mount": a.get("mount", "floor"),
        "parts": len(parts),
        "triangles": tris,
        "materials": ", ".join(mats) if mats else "PBR Standard"
    })

print("All 20 assets successfully validated and written to domolux/source/phase_2_4/")

# Write Markdown Specification
md_lines = [
    "# DOMOLUX PHASE 2.4 — SIGNATURE ARCHITECTURAL ASSET SPECIFICATIONS",
    "",
    "**Document ID:** `PHASE_2_4_SIGNATURE_ASSET_SPECIFICATION.md`  ",
    "**Classification:** Authoritative Technical Asset Specification  ",
    "**Author:** Antigravity (Principal Architectural Asset Engineer)  ",
    "**Date:** 2026-11-28  ",
    "**Program:** DOMOLUX NeonPlan 3D Architectural Asset Ecosystem  ",
    "**Milestone:** Phase 2.4 — Signature Architectural Asset Ecosystem (20 Premium Assets)  ",
    "",
    "---",
    "",
    "## 1. Master Architectural Asset Summary Matrix",
    "",
    "| No. | Asset ID | Official English Name | Category | Dimensions (W x D x H) | Mount | Parts | Triangles | PBR Materials |",
    "|:---:|:---|:---|:---|:---:|:---:|:---:|:---:|:---|"
]

for r in summary_rows:
    md_lines.append(f"| {r['no']:02d} | `{r['id']}` | **{r['name']}** | {r['category']} | {r['size']} | `{r['mount']}` | {r['parts']} | {r['triangles']} | {r['materials']} |")

md_lines.extend([
    "",
    "---",
    "",
    "## 2. Detailed Technical Asset Specifications by Category",
    ""
])

current_cat = None
for a, r in zip(assets, summary_rows):
    if a["category"] != current_cat:
        current_cat = a["category"]
        md_lines.extend([
            f"### {current_cat}",
            ""
        ])
    
    md_lines.extend([
        f"#### {r['no']:02d}. `{a['id']}` — {a['name']['en']}",
        f"- **Multilingual Designations:**",
        f"  - **EN:** {a['name']['en']}",
        f"  - **DE:** {a['name']['de']}",
        f"  - **AR:** {a['name']['ar']}",
        f"- **Primary Architectural Role:** {a.get('group', 'general')} / {', '.join(a.get('room', []))}",
        f"- **Physical Metric Dimensions:** Width: {a['size'][0]:.2f}m, Depth: {a['size'][1]:.2f}m, Height: {a['size'][2]:.2f}m",
        f"- **Mounting & Placement:** `{a.get('mount', 'floor')}`" + (f" (Wall Offset Y: {a.get('wall_y')}m)" if 'wall_y' in a else "") + (", Surface: True" if a.get('surface') else "") + (f", Light Profile: `{a.get('light')}`" if 'light' in a else ""),
        f"- **Geometry Construction:** {len(a['parts'])} procedural components ({r['triangles']} triangles).",
        f"- **PBR Material References:** {r['materials']}",
        f"- **Procedural Parts Breakdown:**",
    ])
    for p_i, p in enumerate(a['parts'], 1):
        mat_str = f", mat: `{p['material']}`" if 'material' in p else ""
        fin_str = f", finish: `{p['finish']}`" if 'finish' in p else ""
        glow_str = ", glow: true" if p.get('glow') else ""
        md_lines.append(f"  {p_i:02d}. `{p['shape']}` at `[{p['x']}, {p['z']}, {p['y']}]`, size `[{p['w']}, {p['d']}, {p['h']}]`, color `{p['color']}`{fin_str}{mat_str}{glow_str}")
    md_lines.append("")

with open(SPEC_DOC, "w") as f:
    f.write("\n".join(md_lines))

print(f"Authoritative specification document written to {SPEC_DOC}")
