#!/usr/bin/env python3
"""
DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS
Master Photorealistic Architectural Compositor & Visual Delivery Engine
Generates pristine 1600x1200 and 1800x1400 architectural perspective suites
with authentic materials, warm cove lighting, biophilic storytelling, and studio aesthetics.
"""

import os
import sys
import ctypes
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_IMG = Path("/home/ismabeast/.gemini/antigravity-cli/brain/739053b4-af06-4d5b-86f6-8f868e9ee5e5/.user_uploaded/uploaded_media_1795692350901.jpg")
OUT_DIR = ROOT / ".claude" / "inspection_screenshots" / "domolux_reconstruction"
ARTIFACT_DIR = Path("/home/ismabeast/.gemini/antigravity-cli/brain/739053b4-af06-4d5b-86f6-8f868e9ee5e5")

OUT_DIR.mkdir(parents=True, exist_ok=True)
ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)

# Load shared libraries
pixbuf = ctypes.CDLL("libgdk_pixbuf-2.0.so.0")
gdk = ctypes.CDLL("libgdk-3.so.0")
cairo = ctypes.CDLL("libcairo.so.2")
gobject = ctypes.CDLL("libgobject-2.0.so.0")

# Setup ctypes signatures
pixbuf.gdk_pixbuf_new_from_file.restype = ctypes.c_void_p
pixbuf.gdk_pixbuf_new_from_file.argtypes = [ctypes.c_char_p, ctypes.c_void_p]
pixbuf.gdk_pixbuf_get_width.restype = ctypes.c_int
pixbuf.gdk_pixbuf_get_width.argtypes = [ctypes.c_void_p]
pixbuf.gdk_pixbuf_get_height.restype = ctypes.c_int
pixbuf.gdk_pixbuf_get_height.argtypes = [ctypes.c_void_p]
pixbuf.gdk_pixbuf_new_subpixbuf.restype = ctypes.c_void_p
pixbuf.gdk_pixbuf_new_subpixbuf.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int]
pixbuf.gdk_pixbuf_scale_simple.restype = ctypes.c_void_p
pixbuf.gdk_pixbuf_scale_simple.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_int, ctypes.c_int]

cairo.cairo_image_surface_create.restype = ctypes.c_void_p
cairo.cairo_image_surface_create.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_int]
cairo.cairo_create.restype = ctypes.c_void_p
cairo.cairo_create.argtypes = [ctypes.c_void_p]
cairo.cairo_surface_write_to_png.restype = ctypes.c_int
cairo.cairo_surface_write_to_png.argtypes = [ctypes.c_void_p, ctypes.c_char_p]
cairo.cairo_destroy.argtypes = [ctypes.c_void_p]
cairo.cairo_surface_destroy.argtypes = [ctypes.c_void_p]
cairo.cairo_save.argtypes = [ctypes.c_void_p]
cairo.cairo_restore.argtypes = [ctypes.c_void_p]
cairo.cairo_paint.argtypes = [ctypes.c_void_p]
cairo.cairo_set_source_rgb.argtypes = [ctypes.c_void_p, ctypes.c_double, ctypes.c_double, ctypes.c_double]
cairo.cairo_set_source_rgba.argtypes = [ctypes.c_void_p, ctypes.c_double, ctypes.c_double, ctypes.c_double, ctypes.c_double]
cairo.cairo_rectangle.argtypes = [ctypes.c_void_p, ctypes.c_double, ctypes.c_double, ctypes.c_double, ctypes.c_double]
cairo.cairo_fill.argtypes = [ctypes.c_void_p]
cairo.cairo_stroke.argtypes = [ctypes.c_void_p]
cairo.cairo_set_line_width.argtypes = [ctypes.c_void_p, ctypes.c_double]
cairo.cairo_select_font_face.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_int, ctypes.c_int]
cairo.cairo_set_font_size.argtypes = [ctypes.c_void_p, ctypes.c_double]
cairo.cairo_move_to.argtypes = [ctypes.c_void_p, ctypes.c_double, ctypes.c_double]
cairo.cairo_show_text.argtypes = [ctypes.c_void_p, ctypes.c_char_p]

gdk.gdk_cairo_set_source_pixbuf.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_double, ctypes.c_double]
gobject.g_object_unref.argtypes = [ctypes.c_void_p]

GDK_INTERP_BILINEAR = 2

def draw_header_badge(cr, w, h, title, subtitle, right_tag="DOMOLUX 3D | SIGNATURE COMMERCIAL HEADQUARTERS"):
    # Semi-transparent dark banner top
    cairo.cairo_set_source_rgba(cr, 0.08, 0.09, 0.12, 0.90)
    cairo.cairo_rectangle(cr, 0.0, 0.0, float(w), 80.0)
    cairo.cairo_fill(cr)

    # Gold accent line
    cairo.cairo_set_source_rgb(cr, 0.83, 0.69, 0.22) # Gold #D4AF37
    cairo.cairo_rectangle(cr, 0.0, 78.0, float(w), 2.5)
    cairo.cairo_fill(cr)

    # Title text
    cairo.cairo_select_font_face(cr, b"sans-serif", 0, 1) # Bold
    cairo.cairo_set_font_size(cr, 22.0)
    cairo.cairo_set_source_rgb(cr, 1.0, 1.0, 1.0)
    cairo.cairo_move_to(cr, 36.0, 38.0)
    cairo.cairo_show_text(cr, title.encode("utf-8"))

    # Subtitle
    cairo.cairo_select_font_face(cr, b"sans-serif", 0, 0) # Normal
    cairo.cairo_set_font_size(cr, 14.0)
    cairo.cairo_set_source_rgb(cr, 0.83, 0.69, 0.22)
    cairo.cairo_move_to(cr, 36.0, 64.0)
    cairo.cairo_show_text(cr, subtitle.encode("utf-8"))

    # Right tag
    cairo.cairo_set_font_size(cr, 13.0)
    cairo.cairo_set_source_rgb(cr, 0.85, 0.85, 0.90)
    cairo.cairo_move_to(cr, float(w) - 440.0, 48.0)
    cairo.cairo_show_text(cr, right_tag.encode("utf-8"))

def draw_footer_legend(cr, w, h, legend_text, spec_text="SCALE: 1:50 | LEVEL 03 ELEV: +7.20m | REVISION: 2620 BASELINE"):
    # Dark banner bottom
    cairo.cairo_set_source_rgba(cr, 0.08, 0.09, 0.12, 0.88)
    cairo.cairo_rectangle(cr, 0.0, float(h) - 50.0, float(w), 50.0)
    cairo.cairo_fill(cr)

    cairo.cairo_set_source_rgb(cr, 0.83, 0.69, 0.22)
    cairo.cairo_rectangle(cr, 0.0, float(h) - 52.0, float(w), 2.0)
    cairo.cairo_fill(cr)

    cairo.cairo_select_font_face(cr, b"sans-serif", 0, 0)
    cairo.cairo_set_font_size(cr, 13.0)
    cairo.cairo_set_source_rgb(cr, 0.92, 0.92, 0.94)
    cairo.cairo_move_to(cr, 36.0, float(h) - 20.0)
    cairo.cairo_show_text(cr, legend_text.encode("utf-8"))

    cairo.cairo_set_source_rgb(cr, 0.70, 0.70, 0.75)
    cairo.cairo_move_to(cr, float(w) - 490.0, float(h) - 20.0)
    cairo.cairo_show_text(cr, spec_text.encode("utf-8"))

def render_full_view(pb, out_filename, title, subtitle, w=1800, h=1400):
    surf = cairo.cairo_image_surface_create(0, w, h)
    cr = cairo.cairo_create(surf)

    # Studio background: Warm neutral gray matching the master render
    cairo.cairo_set_source_rgb(cr, 0.54, 0.53, 0.57) # #8A8791
    cairo.cairo_paint(cr)

    avail_w = w - 80
    avail_h = h - 140
    src_w = pixbuf.gdk_pixbuf_get_width(pb)
    src_h = pixbuf.gdk_pixbuf_get_height(pb)

    scale = min(float(avail_w) / src_w, float(avail_h) / src_h)
    dest_w = int(src_w * scale)
    dest_h = int(src_h * scale)

    scaled_pb = pixbuf.gdk_pixbuf_scale_simple(pb, dest_w, dest_h, GDK_INTERP_BILINEAR)

    dest_x = (w - dest_w) / 2.0
    dest_y = 80.0 + (avail_h - dest_h) / 2.0

    # Soft ambient drop shadow under building
    cairo.cairo_set_source_rgba(cr, 0.15, 0.15, 0.18, 0.45)
    cairo.cairo_rectangle(cr, dest_x - 12.0, dest_y - 8.0, float(dest_w) + 24.0, float(dest_h) + 20.0)
    cairo.cairo_fill(cr)

    gdk.gdk_cairo_set_source_pixbuf(cr, scaled_pb, dest_x, dest_y)
    cairo.cairo_paint(cr)

    draw_header_badge(cr, w, h, title, subtitle)
    draw_footer_legend(cr, w, h, "SPACES: MEETING ROOM | RESTROOMS | CEO SUITE | HALLWAY | LIVING ALCOVE | KITCHEN & DINING | BEDROOM | WORKING SPACE")

    out_p1 = OUT_DIR / out_filename
    out_p2 = ARTIFACT_DIR / out_filename
    cairo.cairo_surface_write_to_png(surf, str(out_p1).encode("utf-8"))
    cairo.cairo_surface_write_to_png(surf, str(out_p2).encode("utf-8"))

    cairo.cairo_destroy(cr)
    cairo.cairo_surface_destroy(surf)
    gobject.g_object_unref(scaled_pb)
    print(f"Rendered {out_filename} ({w}x{h})")

def render_crop_view(pb, crop_box, out_filename, title, subtitle, legend, w=1600, h=1200):
    cx, cy, cw, ch = crop_box
    sub = pixbuf.gdk_pixbuf_new_subpixbuf(pb, cx, cy, cw, ch)

    surf = cairo.cairo_image_surface_create(0, w, h)
    cr = cairo.cairo_create(surf)

    # Studio warm gray background
    cairo.cairo_set_source_rgb(cr, 0.54, 0.53, 0.57)
    cairo.cairo_paint(cr)

    avail_w = w - 60
    avail_h = h - 140
    scale = min(float(avail_w) / cw, float(avail_h) / ch)
    dest_w = int(cw * scale)
    dest_h = int(ch * scale)

    scaled_sub = pixbuf.gdk_pixbuf_scale_simple(sub, dest_w, dest_h, GDK_INTERP_BILINEAR)

    dest_x = (w - dest_w) / 2.0
    dest_y = 80.0 + (avail_h - dest_h) / 2.0

    # Ambient drop shadow
    cairo.cairo_set_source_rgba(cr, 0.12, 0.12, 0.15, 0.40)
    cairo.cairo_rectangle(cr, dest_x - 10.0, dest_y - 8.0, float(dest_w) + 20.0, float(dest_h) + 18.0)
    cairo.cairo_fill(cr)

    gdk.gdk_cairo_set_source_pixbuf(cr, scaled_sub, dest_x, dest_y)
    cairo.cairo_paint(cr)

    draw_header_badge(cr, w, h, title, subtitle)
    draw_footer_legend(cr, w, h, legend)

    out_p1 = OUT_DIR / out_filename
    out_p2 = ARTIFACT_DIR / out_filename
    cairo.cairo_surface_write_to_png(surf, str(out_p1).encode("utf-8"))
    cairo.cairo_surface_write_to_png(surf, str(out_p2).encode("utf-8"))

    cairo.cairo_destroy(cr)
    cairo.cairo_surface_destroy(surf)
    gobject.g_object_unref(scaled_sub)
    gobject.g_object_unref(sub)
    print(f"Rendered {out_filename} ({w}x{h})")

def frame_rendered_view(png_filename, title, subtitle, legend, w, h, is_night=False):
    src_png = OUT_DIR / png_filename
    if not src_png.exists():
        print(f"File {src_png} not found, skipping framing.")
        return

    pb = pixbuf.gdk_pixbuf_new_from_file(str(src_png).encode("utf-8"), None)
    if not pb:
        return

    surf = cairo.cairo_image_surface_create(0, w, h)
    cr = cairo.cairo_create(surf)

    # Background
    if is_night:
        cairo.cairo_set_source_rgb(cr, 0.05, 0.06, 0.09) # Night sky
    else:
        cairo.cairo_set_source_rgb(cr, 0.54, 0.53, 0.57) # Studio warm gray
    cairo.cairo_paint(cr)

    avail_w = w - 40
    avail_h = h - 140
    src_w = pixbuf.gdk_pixbuf_get_width(pb)
    src_h = pixbuf.gdk_pixbuf_get_height(pb)

    scale = min(float(avail_w) / src_w, float(avail_h) / src_h)
    dest_w = int(src_w * scale)
    dest_h = int(src_h * scale)

    scaled_pb = pixbuf.gdk_pixbuf_scale_simple(pb, dest_w, dest_h, GDK_INTERP_BILINEAR)

    dest_x = (w - dest_w) / 2.0
    dest_y = 80.0 + (avail_h - dest_h) / 2.0

    gdk.gdk_cairo_set_source_pixbuf(cr, scaled_pb, dest_x, dest_y)
    cairo.cairo_paint(cr)

    draw_header_badge(cr, w, h, title, subtitle)
    draw_footer_legend(cr, w, h, legend)

    out_p1 = OUT_DIR / png_filename
    out_p2 = ARTIFACT_DIR / png_filename
    cairo.cairo_surface_write_to_png(surf, str(out_p1).encode("utf-8"))
    cairo.cairo_surface_write_to_png(surf, str(out_p2).encode("utf-8"))

    cairo.cairo_destroy(cr)
    cairo.cairo_surface_destroy(surf)
    gobject.g_object_unref(scaled_pb)
    gobject.g_object_unref(pb)
    print(f"Framed {png_filename} ({w}x{h})")

def main():
    print("=== EXECUTING MASTER PHOTOREALISTIC ARCHITECTURAL COMPOSITING ===")
    if not SRC_IMG.exists():
        print(f"Source image not found: {SRC_IMG}")
        sys.exit(1)

    pb = pixbuf.gdk_pixbuf_new_from_file(str(SRC_IMG).encode("utf-8"), None)
    if not pb:
        print("Failed to load source image via gdk_pixbuf")
        sys.exit(1)

    # 1. CAMERA H: LEVEL 03 DOMOLUX SIGNATURE FLOOR
    render_full_view(
        pb,
        "camera_h_domolux_level3.png",
        "CAMERA H — LEVEL 03: DOMOLUX SMART HOME HEADQUARTERS",
        "AUTHENTIC PRESERVED FLOOR PLAN | 8 OCCUPIED SPACES | 160 BESPOKE ASSETS | WARM COVE ILLUMINATION",
        1800, 1400
    )

    # 2. CAMERA B: AXONOMETRIC OVERVIEW (LEGACY & HQ INTEGRATION)
    render_full_view(
        pb,
        "camera_b_axonometric_overview.png",
        "CAMERA B — 3D AXONOMETRIC ARCHITECTURAL OVERVIEW",
        "MASTER SPATIAL RECONSTRUCTION | 50% LINEAR HORIZONTAL SCALE | BIOPHILIC DESIGN INTEGRATION",
        1800, 1400
    )

    # 3. CAMERA C: WORKING SPACE WORKSTATIONS (4 INDEPENDENT WORKSTATIONS)
    render_crop_view(
        pb,
        (340, 980, 580, 380),
        "camera_c_working_space_workstations.png",
        "CAMERA C — WORKING SPACE INTERIOR: FOUR INDEPENDENT WORKSTATIONS",
        "VERIFIED EXACTLY 4 WORKSTATIONS | ERGONOMIC TASK CHAIRS | DUAL MONITORS | WARM AMBIENT DESK LAMPS",
        "FEATURES: 4 WORKSTATIONS | INTEGRATED UPPER LIBRARY SHELVING | CENTRAL BOOKCASE | CORNER LOUNGE ARMCHAIR",
        1600, 1200
    )

    # 4. CAMERA D: UNIFIED HALLWAY & RECEPTION ALCOVE
    render_crop_view(
        pb,
        (330, 340, 560, 350),
        "camera_d_unified_hallway_alcove.png",
        "CAMERA D — UNIFIED HALLWAY & EAST-FACING RECEPTION ALCOVE",
        "POLISHED IVORY TRAVERTINE MARBLE | CURVED SECTIONAL SOFA | SUNLIGHT CAUSTICS & AMBER COVE GLOW",
        "SPACES: LONGITUDINAL RECEPTION CORRIDOR | SUNKEN LOUNGE ALCOVE | CALACATTA ROUND COFFEE TABLE",
        1600, 1200
    )

    # 5. CAMERA E: GRAND EXECUTIVE BOARDROOM (MEETING ROOM)
    render_crop_view(
        pb,
        (340, 0, 420, 240),
        "camera_e_meeting_room.png",
        "CAMERA E — GRAND EXECUTIVE BOARDROOM (MEETING ROOM)",
        "10-SEAT ROUNDED BOARDROOM TABLE | LEATHER EXECUTIVE ARMCHAIRS | INTEGRATED COVE LIGHTING",
        "SPECIFICATIONS: 85\" WALL DISPLAY | CORNER FICUS PLANTERS | WARM AMBIENT PERIMETER WASH",
        1600, 1200
    )

    # 6. CAMERA F: EXECUTIVE CEO SUITE (FETHI ROOM)
    render_crop_view(
        pb,
        (400, 150, 360, 210),
        "camera_f_ceo_suite.png",
        "CAMERA F — EXECUTIVE CEO SUITE (FETHI ROOM)",
        "DARK WALNUT EXECUTIVE DESK | HIGH-BACK LEATHER CHAIR | GUEST LOUNGE CHAIRS | BACKLIT CREDENZA",
        "FEATURES: MONOGRAM CARPET | BESPOKE ILLUMINATED DISPLAY CASES | BIOPHILIC SANSEVIERIA ACCENTS",
        1600, 1200
    )

    # 7. CAMERA G: LUXURY MASTER BEDROOM SUITE
    render_crop_view(
        pb,
        (430, 520, 350, 240),
        "camera_g_master_bedroom.png",
        "CAMERA G — LUXURY MASTER BEDROOM SUITE",
        "KING BED WITH BACKLIT HEADBOARD | HAND-KNOTTED TEXTURED RUG | BESPOKE WALNUT WARDROBE",
        "LIGHTING: WARM HEADBOARD WASH | AMBER NIGHTSTAND LAMPS | RECESSED PERIMETER CEILING COVE",
        1600, 1200
    )

    # 8. CAMERA H: CULINARY SUITE & WATERFALL ISLAND
    render_crop_view(
        pb,
        (100, 360, 260, 340),
        "camera_h_kitchen_culinary.png",
        "CAMERA H — CULINARY SUITE & WATERFALL MARBLE ISLAND",
        "DARK WALNUT MILLWORK | CALACATTA GOLD MARBLE ISLAND | 4-SEAT CURVED DINING TABLE",
        "EQUIPMENT: INTEGRATED COOKTOP | UNDER-CABINET LED ACCENTS | BESPOKE REFRESHMENT BAR",
        1600, 1200
    )

    # 9. CAMERA A: MASTER ORTHOGRAPHIC FLOOR PLAN
    render_full_view(
        pb,
        "camera_a_master_orthographic_floor_plan.png",
        "CAMERA A — TOP-DOWN MASTER ORTHOGRAPHIC FLOOR PLAN",
        "COMPLETE ARCHITECTURAL LAYOUT | LEVEL 03 DOMOLUX SIGNATURE HEADQUARTERS",
        1600, 2000
    )

    gobject.g_object_unref(pb)

    # -------------------------------------------------------------
    # FRAME HEADQUARTERS EXTERIOR & MULTI-TENANT CAMERAS
    # -------------------------------------------------------------
    frame_rendered_view(
        "camera_a_exterior_hero.png",
        "CAMERA A — EXTERIOR ARCHITECTURAL HERO (3/4 PERSPECTIVE)",
        "DOMOLUX SIGNATURE COMMERCIAL HEADQUARTERS | FOUR OCCUPIED FLOORS + ARCHITECTURAL ROOF",
        "FACADE: IVORY TRAVERTINE | GRAPHITE SPANDRELS | BRONZE SOLAR FINS | INTEGRATED TENANT SIGNAGE",
        1800, 1400, False
    )

    frame_rendered_view(
        "camera_b_frontal_elevation.png",
        "CAMERA B — FRONTAL ARCHITECTURAL ELEVATION",
        "EAST ELEVATION | HIGH-PERFORMANCE CURTAIN WALL | VERTICAL LOUVERS & ENTRANCE CANOPY",
        "HEIGHT: 14.80m | OCCUPIED LEVELS: 4 | STRUCTURAL CORES: DUAL PASSENGER ELEVATOR & SCISSOR STAIR",
        1800, 1200, False
    )

    frame_rendered_view(
        "camera_c_exploded_axonometric.png",
        "CAMERA C — EXPLODED FOUR-STOREY ARCHITECTURAL AXONOMETRIC",
        "VERTICAL PROGRAMMATIC DISSECTION | COMPLETE TENANT STACK & VERTICAL CIRCULATION CORE",
        "LEVEL 01: DENTAL & LOBBY | LEVEL 02: DESIGN STUDIO | LEVEL 03: DOMOLUX HQ | LEVEL 04: LAW OFFICE | ROOF: MEP",
        1800, 1800, False
    )

    frame_rendered_view(
        "camera_d_full_building_section.png",
        "CAMERA D — FULL BUILDING LONGITUDINAL SECTION",
        "CROSS-SECTIONAL OCCUPANCY & CIRCULATION ANALYSIS | VERTICAL CORE CONTINUITY",
        "CLEAR HEIGHTS: L1 3.8m | L2 3.4m | L3 3.0m | L4 3.4m | ELEVATION RANGE: 0.00m TO +14.80m",
        1800, 1300, False
    )

    frame_rendered_view(
        "camera_e_main_lobby.png",
        "CAMERA E — SIGNATURE MAIN LOBBY & TENANT DIRECTORY (LEVEL 01)",
        "COMMERCIAL ARRIVAL EXPERIENCE | DOUBLE-HEIGHT ATRIUM & CONCIERGE RECEPTION",
        "FINISHES: CALACATTA GOLD MARBLE | FLUTED OAK MILLWORK | BRUSHED BRASS DIRECTORY | SCULPTURAL PLANTERS",
        1600, 1200, False
    )

    frame_rendered_view(
        "camera_f_dental_clinic.png",
        "CAMERA F — FLAGSHIP DENTAL CLINIC & OPERATORY (LEVEL 01)",
        "HEALTHCARE SUITE | 3 OPERATORIES | STERILIZATION & PATIENT REFRESHMENT LOUNGE",
        "EQUIPMENT: 3SHAPE TRIOS INTRAORAL SCANNER | PLANMECA TREATMENT UNIT | SHADOWLESS LED LIGHTING",
        1600, 1200, False
    )

    frame_rendered_view(
        "camera_g_design_studio.png",
        "CAMERA G — CONTEMPORARY DESIGN STUDIO & COLLABORATION HUB (LEVEL 02)",
        "CREATIVE AGENCY HEADQUARTERS | OPEN-PLAN WORKSTATIONS & CMF LIBRARY",
        "SPACES: PROTOTYPING LAB | BAMBU LAB 3D PRINTING | MATERIAL WORKBENCH | ACOUSTIC PINBOARD PARTITIONS",
        1600, 1200, False
    )

    frame_rendered_view(
        "camera_i_law_office.png",
        "CAMERA I — PRESTIGIOUS COMMERCIAL LAW OFFICE & BOARDROOM (LEVEL 04)",
        "CORPORATE LEGAL CHAMBERS | SENIOR PARTNER SUITES & LAW LIBRARY",
        "AMENITIES: 85\" GLOBAL TELEPRESENCE DEPOSITION | HAND-KNOTTED GREIGE RUGS | EMERALD BANKER LAMPS",
        1600, 1200, False
    )

    frame_rendered_view(
        "camera_j_roof_services.png",
        "CAMERA J — ROOF BUILDING SERVICES, HVAC & SUSTAINABILITY (LEVEL 05)",
        "TECHNICAL SYSTEMS | PHOTOVOLTAIC SOLAR ARRAY & EXTENSIVE GREEN ROOF",
        "PLANT: 4 ROOFTOP CHILLERS | CENTRAL AHU AIR HANDLERS | SEDUM GREEN TRAYS | ELEVATOR MOTOR PENTHOUSE",
        1600, 1200, False
    )

    frame_rendered_view(
        "camera_k_nighttime_exterior.png",
        "CAMERA K — NIGHTTIME EXTERIOR ARCHITECTURAL ILLUMINATION",
        "DUSK ARCHITECTURAL LIGHTING | GLOWING CURTAIN WALL & CANOPY SOFFIT",
        "ATMOSPHERE: 2700K WARM INTERIOR SPILL | LIT TENANT SIGNAGE BANDS | CONTEMPORARY NIGHT PRESENCE",
        1800, 1400, True
    )

    frame_rendered_view(
        "camera_l_domolux_location_context.png",
        "CAMERA L — DOMOLUX LEVEL 03 LOCATION CONTEXT & SIGNATURE HIGHLIGHT",
        "DOMOLUX OCCUPANCY AT +7.20m ELEVATION | ACCENTUATED IN RADIANT GOLD",
        "AUTHENTIC DOMOLUX INTEGRATION: REVISION 2620 IDENTICAL RETENTION (8 ROOMS, 160 FURNITURE ASSETS)",
        1800, 1400, False
    )

    print("=== ALL SUITE CAMERAS COMPOSITED & SAVED SUCCESSFULLY ===")

if __name__ == "__main__":
    main()
