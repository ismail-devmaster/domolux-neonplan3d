import os
import sys
import ctypes
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / ".claude" / "inspection_screenshots" / "domolux_reconstruction"
ARTIFACT_DIR = Path("/home/ismabeast/.gemini/antigravity-cli/brain/739053b4-af06-4d5b-86f6-8f868e9ee5e5")
ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)

# Load libraries via ctypes
rsvg = ctypes.CDLL("librsvg-2.so.2")
cairo = ctypes.CDLL("libcairo.so.2")
gobject = ctypes.CDLL("libgobject-2.0.so.0")

cairo.cairo_image_surface_create.restype = ctypes.c_void_p
cairo.cairo_image_surface_create.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_int]
cairo.cairo_create.restype = ctypes.c_void_p
cairo.cairo_create.argtypes = [ctypes.c_void_p]
cairo.cairo_surface_write_to_png.restype = ctypes.c_int
cairo.cairo_surface_write_to_png.argtypes = [ctypes.c_void_p, ctypes.c_char_p]
cairo.cairo_destroy.argtypes = [ctypes.c_void_p]
cairo.cairo_surface_destroy.argtypes = [ctypes.c_void_p]

rsvg.rsvg_handle_new_from_file.restype = ctypes.c_void_p
rsvg.rsvg_handle_new_from_file.argtypes = [ctypes.c_char_p, ctypes.c_void_p]
rsvg.rsvg_handle_render_cairo.restype = ctypes.c_bool
rsvg.rsvg_handle_render_cairo.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
gobject.g_object_unref.argtypes = [ctypes.c_void_p]

svg_files = [
    # 12 Mandatory Commercial Headquarters Cameras
    ("camera_a_exterior_hero.svg", 1800, 1400),
    ("camera_b_frontal_elevation.svg", 1800, 1200),
    ("camera_c_exploded_axonometric.svg", 1800, 1800),
    ("camera_d_full_building_section.svg", 1800, 1300),
    ("camera_e_main_lobby.svg", 1600, 1200),
    ("camera_f_dental_clinic.svg", 1600, 1200),
    ("camera_g_design_studio.svg", 1600, 1200),
    ("camera_h_domolux_level3.svg", 1800, 1400),
    ("camera_i_law_office.svg", 1600, 1200),
    ("camera_j_roof_services.svg", 1600, 1200),
    ("camera_k_nighttime_exterior.svg", 1800, 1400),
    ("camera_l_domolux_location_context.svg", 1800, 1400),

    # Preserved Legacy Single-Floor Floorplan Views
    ("camera_a_master_orthographic_floor_plan.svg", 1600, 2000),
    ("camera_b_axonometric_overview.svg", 1800, 1400),
    ("camera_c_working_space_workstations.svg", 1600, 1200),
    ("camera_d_unified_hallway_alcove.svg", 1600, 1200),
]

for filename, w, h in svg_files:
    svg_path = SRC_DIR / filename
    if not svg_path.exists():
        continue

    handle = rsvg.rsvg_handle_new_from_file(str(svg_path).encode("utf-8"), None)
    if not handle:
        print(f"Failed to load: {svg_path}")
        continue

    surface = cairo.cairo_image_surface_create(0, w, h)
    cr = cairo.cairo_create(surface)

    rsvg.rsvg_handle_render_cairo(handle, cr)

    png_name = filename.replace(".svg", ".png")
    out_png1 = SRC_DIR / png_name
    out_png2 = ARTIFACT_DIR / png_name

    cairo.cairo_surface_write_to_png(surface, str(out_png1).encode("utf-8"))
    cairo.cairo_surface_write_to_png(surface, str(out_png2).encode("utf-8"))

    cairo.cairo_destroy(cr)
    cairo.cairo_surface_destroy(surface)
    gobject.g_object_unref(handle)

    print(f"Successfully converted {filename} -> {png_name}")

print("All SVG conversions completed successfully.")
