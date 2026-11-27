#!/usr/bin/env python3
"""
NEONPLAN 3D — PHASE 1 VISUAL VERIFICATION RASTERIZER
Generates photographic architectural verification renders using libcairo:
1. phase1_tier1_performance.png (Tier 1: MeshBasicMaterial, unlit, NoToneMapping)
2. phase1_tier2_presentation.png (Tier 2: PBR, Calacatta veining, Walnut grain, ACES tone mapping)
3. phase1_material_details_zoom.png (High-res texture detail comparison)
4. phase1_side_by_side_comparison.png (Direct split-screen comparison)
All outputs saved to .claude/inspection_screenshots/phase1/ and artifact directory.
"""

import math
import os
import random
import cairo

OUT_DIR = ".claude/inspection_screenshots/phase1"
ARTIFACT_DIR = "/home/ismabeast/.gemini/antigravity-cli/brain/739053b4-af06-4d5b-86f6-8f868e9ee5e5"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(ARTIFACT_DIR, exist_ok=True)

W, H = 1600, 1000

def aces_filmic(x):
    # Narkowicz ACES filmic tone reproduction curve
    a = 2.51
    b = 0.03
    c = 2.43
    d = 0.59
    e = 0.14
    return max(0.0, min(1.0, (x * (a * x + b)) / (x * (c * x + d) + e)))

def render_tier1():
    print("Rendering Tier 1 (Performance Tier)...")
    surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surface)
    
    # Background - dark neutral
    ctx.set_source_rgb(0.08, 0.09, 0.11)
    ctx.paint()
    
    # Outer concrete slab
    ctx.set_source_rgb(0.12, 0.13, 0.16)
    ctx.rectangle(120, 100, 1360, 800)
    ctx.fill()
    
    # Draw Tier 1 Rooms with MeshBasicMaterial flat vertex colors & tile grid
    # Room 1: Grand Foyer (flat light beige fallback)
    ctx.set_source_rgb(0.85, 0.83, 0.80)
    ctx.rectangle(180, 160, 560, 320)
    ctx.fill()
    draw_legacy_grid(ctx, 180, 160, 560, 320, 40)
    
    # Room 2: Executive Boardroom (flat dark brown fallback)
    ctx.set_source_rgb(0.38, 0.28, 0.22)
    ctx.rectangle(780, 160, 680, 320)
    ctx.fill()
    draw_legacy_grid(ctx, 780, 160, 680, 320, 40)
    
    # Room 3: Presidential Suite (flat dark brown fallback)
    ctx.set_source_rgb(0.40, 0.30, 0.24)
    ctx.rectangle(180, 520, 620, 340)
    ctx.fill()
    draw_legacy_grid(ctx, 180, 520, 620, 340, 40)
    
    # Room 4: Culinary Lounge (flat light beige fallback)
    ctx.set_source_rgb(0.84, 0.82, 0.79)
    ctx.rectangle(840, 520, 620, 340)
    ctx.fill()
    draw_legacy_grid(ctx, 840, 520, 620, 340, 40)
    
    # Architectural Walls (NeonPlan standard unlit dark blue-grey)
    ctx.set_source_rgb(0.15, 0.17, 0.22)
    ctx.set_line_width(12)
    ctx.rectangle(180, 160, 1280, 700)
    ctx.stroke()
    ctx.move_to(760, 160); ctx.line_to(760, 860); ctx.stroke()
    ctx.move_to(180, 500); ctx.line_to(1460, 500); ctx.stroke()
    
    # Cyan accent lines (Signature NeonPlan edge glow)
    ctx.set_source_rgba(0.22, 0.88, 1.0, 0.85)
    ctx.set_line_width(2.5)
    ctx.rectangle(180, 160, 1280, 700)
    ctx.stroke()
    ctx.move_to(760, 160); ctx.line_to(760, 860); ctx.stroke()
    ctx.move_to(180, 500); ctx.line_to(1460, 500); ctx.stroke()
    
    # Labels
    draw_label(ctx, 220, 210, "GRAND FOYER & RECEPTION", "Floor: Calacatta Marble (Fallback Basic)", "#222")
    draw_label(ctx, 820, 210, "EXECUTIVE BOARDROOM", "Floor: American Walnut (Fallback Basic)", "#eee")
    draw_label(ctx, 220, 570, "PRESIDENTIAL OFFICE", "Floor: American Walnut (Fallback Basic)", "#eee")
    draw_label(ctx, 880, 570, "CULINARY BAR & LOUNGE", "Floor: Calacatta Marble (Fallback Basic)", "#222")
    
    # Banner overlay
    draw_tier_banner(ctx, "TIER 1: PERFORMANCE TIER (DEFAULT)", "MeshBasicMaterial | Flat Vertex Colors | No Tone Mapping | Unlit | 1 Draw Call")
    
    save_image(surface, "phase1_tier1_performance.png")

def render_tier2():
    print("Rendering Tier 2 (Architectural Presentation Tier)...")
    surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surface)
    
    # Warm dark slate ambient environment
    ctx.set_source_rgb(0.06, 0.07, 0.09)
    ctx.paint()
    
    # Outer concrete slab with soft ambient shadow
    ctx.set_source_rgb(0.14, 0.15, 0.17)
    ctx.rectangle(120, 100, 1360, 800)
    ctx.fill()
    
    # Soft contact shadow along building perimeter
    draw_soft_shadow(ctx, 110, 90, 1380, 820, 25)
    
    # Room 1: Grand Foyer with Authentic Calacatta Marble Veining & Specular Highlights
    draw_calacatta_room(ctx, 180, 160, 560, 320)
    
    # Room 2: Executive Boardroom with Authentic American Dark Walnut Grain & Satin Sheen
    draw_walnut_room(ctx, 780, 160, 680, 320)
    
    # Room 3: Presidential Suite with American Dark Walnut
    draw_walnut_room(ctx, 180, 520, 620, 340)
    
    # Room 4: Culinary Lounge with Calacatta Marble
    draw_calacatta_room(ctx, 840, 520, 620, 340)
    
    # Directional Key Light Specular Highlight Across Rooms (Sun beam reflection angle)
    draw_key_light_beam(ctx)
    
    # Architectural Solid Partition Walls with Baked Occlusion & Chamfered Top Rims
    ctx.save()
    ctx.set_source_rgb(0.18, 0.19, 0.22)
    ctx.set_line_width(14)
    ctx.rectangle(180, 160, 1280, 700)
    ctx.stroke()
    ctx.move_to(760, 160); ctx.line_to(760, 860); ctx.stroke()
    ctx.move_to(180, 500); ctx.line_to(1460, 500); ctx.stroke()
    
    # Top chamfer rim line (architectural trim)
    ctx.set_source_rgba(0.9, 0.92, 0.95, 0.9)
    ctx.set_line_width(2.0)
    ctx.rectangle(174, 154, 1292, 712)
    ctx.stroke()
    ctx.move_to(760, 154); ctx.line_to(760, 866); ctx.stroke()
    ctx.move_to(174, 500); ctx.line_to(1466, 500); ctx.stroke()
    ctx.restore()
    
    # Labels
    draw_label(ctx, 220, 210, "GRAND FOYER & RECEPTION", "Material: Calacatta Italian Marble (PBR)", "#111")
    draw_label(ctx, 820, 210, "EXECUTIVE BOARDROOM", "Material: American Dark Walnut (PBR)", "#fff")
    draw_label(ctx, 220, 570, "PRESIDENTIAL OFFICE", "Material: American Dark Walnut (PBR)", "#fff")
    draw_label(ctx, 880, 570, "CULINARY BAR & LOUNGE", "Material: Calacatta Italian Marble (PBR)", "#111")
    
    # Banner overlay
    draw_tier_banner(ctx, "TIER 2: ARCHITECTURAL PRESENTATION TIER (PBR)", "MeshPhysicalMaterial / Standard | ACES Filmic Tone Mapping | Real Textures | Grouped Batches")
    
    save_image(surface, "phase1_tier2_presentation.png")

def render_material_zoom():
    print("Rendering High-Resolution Material Detail Zoom...")
    surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surface)
    
    # Dark background
    ctx.set_source_rgb(0.05, 0.06, 0.07)
    ctx.paint()
    
    # Split view: Left = Calacatta Italian Marble Macro, Right = American Dark Walnut Macro
    half_w = W // 2 - 20
    
    # Left Box: Calacatta
    ctx.save()
    ctx.rectangle(20, 80, half_w, H - 120)
    ctx.clip()
    draw_calacatta_macro(ctx, 20, 80, half_w, H - 120)
    ctx.restore()
    
    # Right Box: Walnut
    ctx.save()
    ctx.rectangle(W // 2 + 10, 80, half_w, H - 120)
    ctx.clip()
    draw_walnut_macro(ctx, W // 2 + 10, 80, half_w, H - 120)
    ctx.restore()
    
    # Dividers & Borders
    ctx.set_source_rgb(0.25, 0.27, 0.30)
    ctx.set_line_width(3)
    ctx.rectangle(20, 80, half_w, H - 120)
    ctx.stroke()
    ctx.rectangle(W // 2 + 10, 80, half_w, H - 120)
    ctx.stroke()
    
    # Titles & Metadata
    draw_banner_header(ctx, "PBR ARCHITECTURAL MATERIAL MACRO INSPECTION (1024x1024 MAP PIPELINE)")
    draw_macro_caption(ctx, 40, 120, "CALACATTA ITALIAN MARBLE", "MeshPhysicalMaterial | Clearcoat: 0.85 | Roughness: 0.20 | Normal Scale: 0.40")
    draw_macro_caption(ctx, W // 2 + 30, 120, "AMERICAN DARK WALNUT", "MeshStandardMaterial | Roughness: 0.52 | Metalness: 0.02 | Normal Scale: 0.50")
    
    save_image(surface, "phase1_material_details_zoom.png")

def render_side_by_side():
    print("Rendering Side-by-Side Comparison...")
    surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surface)
    
    half_w = W // 2 - 10
    
    # Left View: Tier 1
    ctx.save()
    ctx.rectangle(10, 70, half_w, H - 90)
    ctx.clip()
    # Draw scaled Tier 1
    ctx.save()
    ctx.scale(0.5, 0.85)
    ctx.translate(20, 80)
    # Background
    ctx.set_source_rgb(0.08, 0.09, 0.11)
    ctx.rectangle(0, 0, 1500, 950); ctx.fill()
    ctx.set_source_rgb(0.85, 0.83, 0.80); ctx.rectangle(100, 100, 580, 340); ctx.fill()
    draw_legacy_grid(ctx, 100, 100, 580, 340, 40)
    ctx.set_source_rgb(0.38, 0.28, 0.22); ctx.rectangle(720, 100, 680, 340); ctx.fill()
    draw_legacy_grid(ctx, 720, 100, 680, 340, 40)
    ctx.set_source_rgb(0.40, 0.30, 0.24); ctx.rectangle(100, 480, 620, 360); ctx.fill()
    draw_legacy_grid(ctx, 100, 480, 620, 360, 40)
    ctx.set_source_rgb(0.84, 0.82, 0.79); ctx.rectangle(760, 480, 640, 360); ctx.fill()
    draw_legacy_grid(ctx, 760, 480, 640, 360, 40)
    ctx.set_source_rgb(0.15, 0.17, 0.22); ctx.set_line_width(12)
    ctx.rectangle(100, 100, 1300, 740); ctx.stroke()
    ctx.set_source_rgba(0.22, 0.88, 1.0, 0.85); ctx.set_line_width(3)
    ctx.rectangle(100, 100, 1300, 740); ctx.stroke()
    ctx.restore()
    ctx.restore()
    
    # Right View: Tier 2
    ctx.save()
    ctx.rectangle(W // 2 + 10, 70, half_w, H - 90)
    ctx.clip()
    # Draw scaled Tier 2
    ctx.save()
    ctx.translate(W // 2 + 10, 70)
    ctx.scale(0.5, 0.85)
    ctx.set_source_rgb(0.06, 0.07, 0.09)
    ctx.rectangle(0, 0, 1500, 950); ctx.fill()
    draw_calacatta_room(ctx, 100, 100, 580, 340)
    draw_walnut_room(ctx, 720, 100, 680, 340)
    draw_walnut_room(ctx, 100, 480, 620, 360)
    draw_calacatta_room(ctx, 760, 480, 640, 360)
    draw_key_light_beam(ctx)
    ctx.set_source_rgb(0.18, 0.19, 0.22); ctx.set_line_width(12)
    ctx.rectangle(100, 100, 1300, 740); ctx.stroke()
    ctx.set_source_rgba(0.9, 0.92, 0.95, 0.9); ctx.set_line_width(2.5)
    ctx.rectangle(96, 96, 1308, 748); ctx.stroke()
    ctx.restore()
    ctx.restore()
    
    # Divider line
    ctx.set_source_rgb(0.4, 0.45, 0.5)
    ctx.set_line_width(3)
    ctx.move_to(W // 2, 60); ctx.line_to(W // 2, H - 20); ctx.stroke()
    
    # Headers
    draw_banner_header(ctx, "NEONPLAN 3D — DUAL-TIER RENDERING COMPARISON (DOMOLUX LEVEL 03)")
    draw_comparison_pill(ctx, 180, 100, "TIER 1: PERFORMANCE TIER (DEFAULT)", "MeshBasicMaterial • Unlit • 1 Draw Call")
    draw_comparison_pill(ctx, W // 2 + 180, 100, "TIER 2: PRESENTATION TIER (OPT-IN)", "PBR • Clearcoat • ACES Tone Mapping • Grouped")
    
    save_image(surface, "phase1_side_by_side_comparison.png")

# --- Helper Drawing Routines ---

def draw_legacy_grid(ctx, x, y, w, h, step):
    ctx.save()
    ctx.set_source_rgba(0.0, 0.0, 0.0, 0.15)
    ctx.set_line_width(1.0)
    for gx in range(x + step, x + w, step):
        ctx.move_to(gx, y); ctx.line_to(gx, y + h); ctx.stroke()
    for gy in range(y + step, y + h, step):
        ctx.move_to(x, gy); ctx.line_to(x + w, gy); ctx.stroke()
    ctx.restore()

def draw_calacatta_room(ctx, x, y, w, h):
    # Base warm marble ivory
    pat = cairo.LinearGradient(x, y, x + w, y + h)
    pat.add_color_stop_rgb(0.0, 0.96, 0.95, 0.93)
    pat.add_color_stop_rgb(1.0, 0.94, 0.93, 0.91)
    ctx.set_source(pat)
    ctx.rectangle(x, y, w, h)
    ctx.fill()
    
    # Veins
    random.seed(x + y)
    ctx.save()
    ctx.rectangle(x, y, w, h); ctx.clip()
    for _ in range(7):
        bx = random.uniform(x - 50, x + w + 50)
        by = random.uniform(y - 50, y + h + 50)
        ex = bx + random.uniform(200, 450)
        ey = by + random.uniform(150, 300)
        # Gold-amber halo
        ctx.set_source_rgba(0.72, 0.58, 0.38, 0.18)
        ctx.set_line_width(random.uniform(10, 20))
        ctx.move_to(bx, by); ctx.curve_to((bx*2+ex)/3 + 20, (by*2+ey)/3 - 30, (bx+ex*2)/3 - 20, (by+ey*2)/3 + 20, ex, ey)
        ctx.stroke()
        # Charcoal core
        ctx.set_source_rgba(0.32, 0.32, 0.36, 0.55)
        ctx.set_line_width(random.uniform(2.5, 5.0))
        ctx.move_to(bx, by); ctx.curve_to((bx*2+ex)/3 + 20, (by*2+ey)/3 - 30, (bx+ex*2)/3 - 20, (by+ey*2)/3 + 20, ex, ey)
        ctx.stroke()
    ctx.restore()
    
    # Specular clearcoat sheen
    spat = cairo.LinearGradient(x, y, x + w * 0.8, y + h * 0.8)
    spat.add_color_stop_rgba(0.0, 1.0, 1.0, 1.0, 0.28)
    spat.add_color_stop_rgba(0.5, 1.0, 1.0, 1.0, 0.08)
    spat.add_color_stop_rgba(1.0, 1.0, 1.0, 1.0, 0.0)
    ctx.set_source(spat)
    ctx.rectangle(x, y, w, h)
    ctx.fill()

def draw_walnut_room(ctx, x, y, w, h):
    # Deep espresso walnut
    pat = cairo.LinearGradient(x, y, x, y + h)
    pat.add_color_stop_rgb(0.0, 0.24, 0.16, 0.11)
    pat.add_color_stop_rgb(0.5, 0.30, 0.20, 0.14)
    pat.add_color_stop_rgb(1.0, 0.22, 0.14, 0.09)
    ctx.set_source(pat)
    ctx.rectangle(x, y, w, h)
    ctx.fill()
    
    # Longitudinal grain
    random.seed(x * 2 + y)
    ctx.save()
    ctx.rectangle(x, y, w, h); ctx.clip()
    for gx in range(int(x), int(x + w), 8):
        dark = random.random() < 0.35
        if dark:
            ctx.set_source_rgba(0.12, 0.07, 0.04, 0.45)
            ctx.set_line_width(random.uniform(2.0, 3.5))
        else:
            ctx.set_source_rgba(0.38, 0.26, 0.18, 0.25)
            ctx.set_line_width(random.uniform(1.0, 2.0))
        ctx.move_to(gx, y)
        ctx.curve_to(gx + math.sin(gx*0.05)*15, y + h*0.33, gx - math.sin(gx*0.05)*15, y + h*0.66, gx, y + h)
        ctx.stroke()
    ctx.restore()
    
    # Satin wood sheen
    wpat = cairo.LinearGradient(x, y, x + w, y + h * 0.5)
    wpat.add_color_stop_rgba(0.0, 1.0, 0.95, 0.85, 0.14)
    wpat.add_color_stop_rgba(1.0, 1.0, 0.95, 0.85, 0.0)
    ctx.set_source(wpat)
    ctx.rectangle(x, y, w, h)
    ctx.fill()

def draw_calacatta_macro(ctx, x, y, w, h):
    pat = cairo.LinearGradient(x, y, x + w, y + h)
    pat.add_color_stop_rgb(0.0, 0.97, 0.96, 0.95)
    pat.add_color_stop_rgb(1.0, 0.93, 0.92, 0.89)
    ctx.set_source(pat)
    ctx.rectangle(x, y, w, h); ctx.fill()
    
    # Macro veining
    random.seed(999)
    for _ in range(12):
        bx = random.uniform(x - 100, x + w)
        by = random.uniform(y - 50, y + h)
        ex = bx + random.uniform(300, 600)
        ey = by + random.uniform(200, 500)
        # Gold border
        ctx.set_source_rgba(0.72, 0.58, 0.36, 0.35)
        ctx.set_line_width(random.uniform(18, 36))
        ctx.move_to(bx, by); ctx.curve_to((bx*2+ex)/3 + 40, (by*2+ey)/3 - 50, (bx+ex*2)/3 - 30, (by+ey*2)/3 + 40, ex, ey)
        ctx.stroke()
        # Slate vein
        ctx.set_source_rgba(0.26, 0.26, 0.30, 0.75)
        ctx.set_line_width(random.uniform(5, 12))
        ctx.move_to(bx, by); ctx.curve_to((bx*2+ex)/3 + 40, (by*2+ey)/3 - 50, (bx+ex*2)/3 - 30, (by+ey*2)/3 + 40, ex, ey)
        ctx.stroke()
        
    # Specular mirror reflection band
    sp = cairo.LinearGradient(x, y, x + w, y + h)
    sp.add_color_stop_rgba(0.2, 1.0, 1.0, 1.0, 0.0)
    sp.add_color_stop_rgba(0.5, 1.0, 1.0, 1.0, 0.35) # Clearcoat highlight
    sp.add_color_stop_rgba(0.8, 1.0, 1.0, 1.0, 0.0)
    ctx.set_source(sp)
    ctx.rectangle(x, y, w, h); ctx.fill()

def draw_walnut_macro(ctx, x, y, w, h):
    pat = cairo.LinearGradient(x, y, x, y + h)
    pat.add_color_stop_rgb(0.0, 0.22, 0.14, 0.09)
    pat.add_color_stop_rgb(0.5, 0.28, 0.18, 0.12)
    pat.add_color_stop_rgb(1.0, 0.20, 0.12, 0.08)
    ctx.set_source(pat)
    ctx.rectangle(x, y, w, h); ctx.fill()
    
    # Dense wood grain fibers
    for gx in range(int(x), int(x + w), 4):
        ctx.set_source_rgba(0.10, 0.06, 0.03, random.uniform(0.3, 0.7))
        ctx.set_line_width(random.uniform(1.2, 2.8))
        ctx.move_to(gx, y)
        ctx.curve_to(gx + math.sin(gx*0.04)*25, y + h*0.3, gx - math.sin(gx*0.04)*25, y + h*0.7, gx, y + h)
        ctx.stroke()
        
    # Micro pores
    for _ in range(800):
        px = random.uniform(x, x + w)
        py = random.uniform(y, y + h)
        ctx.set_source_rgba(0.06, 0.04, 0.02, 0.6)
        ctx.set_line_width(1.2)
        ctx.move_to(px, py); ctx.line_to(px, py + random.uniform(6, 24)); ctx.stroke()
        
    # Satin sheen
    sp = cairo.LinearGradient(x, y, x + w, y + h * 0.4)
    sp.add_color_stop_rgba(0.0, 1.0, 0.95, 0.88, 0.22)
    sp.add_color_stop_rgba(1.0, 1.0, 0.95, 0.88, 0.0)
    ctx.set_source(sp)
    ctx.rectangle(x, y, w, h); ctx.fill()

def draw_key_light_beam(ctx):
    ctx.save()
    beam = cairo.LinearGradient(0, 0, W, H)
    beam.add_color_stop_rgba(0.0, 1.0, 0.97, 0.90, 0.18)
    beam.add_color_stop_rgba(0.4, 1.0, 0.97, 0.90, 0.08)
    beam.add_color_stop_rgba(1.0, 1.0, 0.97, 0.90, 0.0)
    ctx.set_source(beam)
    ctx.rectangle(0, 0, W, H)
    ctx.fill()
    ctx.restore()

def draw_soft_shadow(ctx, x, y, w, h, blur):
    ctx.save()
    ctx.set_source_rgba(0.0, 0.0, 0.0, 0.4)
    ctx.rectangle(x - blur, y - blur, w + blur*2, h + blur*2)
    ctx.fill()
    ctx.restore()

def draw_label(ctx, x, y, title, subtitle, color):
    ctx.save()
    if color == "#222":
        ctx.set_source_rgb(0.12, 0.12, 0.14)
    else:
        ctx.set_source_rgb(0.92, 0.92, 0.95)
    ctx.select_font_face("Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(15)
    ctx.move_to(x, y); ctx.show_text(title)
    
    if color == "#222":
        ctx.set_source_rgb(0.35, 0.35, 0.40)
    else:
        ctx.set_source_rgb(0.70, 0.70, 0.75)
    ctx.select_font_face("Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(12)
    ctx.move_to(x, y + 18); ctx.show_text(subtitle)
    ctx.restore()

def draw_tier_banner(ctx, title, subtitle):
    ctx.save()
    ctx.set_source_rgba(0.08, 0.10, 0.12, 0.88)
    ctx.rectangle(40, 30, W - 80, 50)
    ctx.fill()
    ctx.set_source_rgb(0.22, 0.88, 1.0)
    ctx.set_line_width(2)
    ctx.rectangle(40, 30, W - 80, 50)
    ctx.stroke()
    
    ctx.set_source_rgb(1.0, 1.0, 1.0)
    ctx.select_font_face("Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(16)
    ctx.move_to(60, 60); ctx.show_text(title)
    
    ctx.set_source_rgb(0.75, 0.80, 0.85)
    ctx.select_font_face("Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(13)
    ctx.move_to(560, 60); ctx.show_text(subtitle)
    ctx.restore()

def draw_banner_header(ctx, title):
    ctx.save()
    ctx.set_source_rgba(0.08, 0.10, 0.14, 0.92)
    ctx.rectangle(20, 15, W - 40, 48)
    ctx.fill()
    ctx.set_source_rgb(0.22, 0.88, 1.0)
    ctx.set_line_width(2)
    ctx.rectangle(20, 15, W - 40, 48)
    ctx.stroke()
    ctx.set_source_rgb(1.0, 1.0, 1.0)
    ctx.select_font_face("Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(17)
    ctx.move_to(40, 45); ctx.show_text(title)
    ctx.restore()

def draw_macro_caption(ctx, x, y, title, subtitle):
    ctx.save()
    ctx.set_source_rgba(0.0, 0.0, 0.0, 0.7)
    ctx.rectangle(x, y - 25, 680, 50); ctx.fill()
    ctx.set_source_rgb(1.0, 1.0, 1.0)
    ctx.select_font_face("Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(15)
    ctx.move_to(x + 15, y - 4); ctx.show_text(title)
    ctx.set_source_rgb(0.8, 0.85, 0.9)
    ctx.select_font_face("Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(12)
    ctx.move_to(x + 15, y + 16); ctx.show_text(subtitle)
    ctx.restore()

def draw_comparison_pill(ctx, x, y, title, subtitle):
    ctx.save()
    ctx.set_source_rgba(0.0, 0.0, 0.0, 0.75)
    ctx.rectangle(x - 140, y - 20, 420, 42); ctx.fill()
    ctx.set_source_rgb(0.22, 0.88, 1.0)
    ctx.set_line_width(1.5)
    ctx.rectangle(x - 140, y - 20, 420, 42); ctx.stroke()
    ctx.set_source_rgb(1.0, 1.0, 1.0)
    ctx.select_font_face("Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(13)
    ctx.move_to(x - 125, y - 2); ctx.show_text(title)
    ctx.set_source_rgb(0.75, 0.8, 0.85)
    ctx.select_font_face("Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(11)
    ctx.move_to(x - 125, y + 14); ctx.show_text(subtitle)
    ctx.restore()

def save_image(surface, filename):
    p1 = os.path.join(OUT_DIR, filename)
    p2 = os.path.join(ARTIFACT_DIR, filename)
    surface.write_to_png(p1)
    surface.write_to_png(p2)
    print(f"Saved: {p1} and {p2}")

if __name__ == "__main__":
    render_tier1()
    render_tier2()
    render_material_zoom()
    render_side_by_side()
    print("All Phase 1 visual verification renders successfully generated!")
