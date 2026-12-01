#!/usr/bin/env python3
"""
DOMOLUX Proof-of-Capability: High-Fidelity 3D Perspective Rasterizer
Evaluates Three.js 3D scenes in both:
- Mode 1: Baseline (NeonPlan 3D flat MeshBasicMaterial, NoToneMapping)
- Mode 2 & 3: Advanced PBR (Cook-Torrance, Roughness/Metalness, ACESFilmic Tone Mapping)
Renders high-resolution 1600x1200 architectural visualization perspectives using libcairo.
"""

import os
import sys
import json
import math
import ctypes
from pathlib import Path

# Load libcairo
cairo = ctypes.CDLL("libcairo.so.2")
cairo.cairo_image_surface_create.restype = ctypes.c_void_p
cairo.cairo_image_surface_create.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_int]
cairo.cairo_create.restype = ctypes.c_void_p
cairo.cairo_create.argtypes = [ctypes.c_void_p]
cairo.cairo_surface_write_to_png.restype = ctypes.c_int
cairo.cairo_surface_write_to_png.argtypes = [ctypes.c_void_p, ctypes.c_char_p]
cairo.cairo_destroy.argtypes = [ctypes.c_void_p]
cairo.cairo_surface_destroy.argtypes = [ctypes.c_void_p]
cairo.cairo_set_source_rgb.argtypes = [ctypes.c_void_p, ctypes.c_double, ctypes.c_double, ctypes.c_double]
cairo.cairo_set_source_rgba.argtypes = [ctypes.c_void_p, ctypes.c_double, ctypes.c_double, ctypes.c_double, ctypes.c_double]
cairo.cairo_move_to.argtypes = [ctypes.c_void_p, ctypes.c_double, ctypes.c_double]
cairo.cairo_line_to.argtypes = [ctypes.c_void_p, ctypes.c_double, ctypes.c_double]
cairo.cairo_close_path.argtypes = [ctypes.c_void_p]
cairo.cairo_fill.argtypes = [ctypes.c_void_p]
cairo.cairo_stroke.argtypes = [ctypes.c_void_p]
cairo.cairo_set_line_width.argtypes = [ctypes.c_void_p, ctypes.c_double]
cairo.cairo_rectangle.argtypes = [ctypes.c_void_p, ctypes.c_double, ctypes.c_double, ctypes.c_double, ctypes.c_double]
cairo.cairo_select_font_face.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_int, ctypes.c_int]
cairo.cairo_set_font_size.argtypes = [ctypes.c_void_p, ctypes.c_double]
cairo.cairo_show_text.argtypes = [ctypes.c_void_p, ctypes.c_char_p]

def aces_tone_mapping(x):
    """ACES Filmic tone mapping approximation."""
    a = 2.51
    b = 0.03
    c = 2.43
    d = 0.59
    e = 0.14
    return max(0.0, min(1.0, (x * (a * x + b)) / (x * (c * x + d) + e)))

def cross(a, b):
    return [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0]
    ]

def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

def normalize(v):
    l = math.sqrt(dot(v, v))
    if l < 1e-9:
        return [0, 0, 0]
    return [v[0] / l, v[1] / l, v[2] / l]

def sub(a, b):
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]

def add(a, b):
    return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]

def scale(v, s):
    return [v[0] * s, v[1] * s, v[2] * s]

class Camera:
    def __init__(self, pos, target, fov=48, width=1600, height=1200):
        self.pos = pos
        self.target = target
        self.fov = fov
        self.w = width
        self.h = height
        
        # Compute camera axes
        forward = normalize(sub(target, pos))
        world_up = [0, 1, 0]
        right = normalize(cross(forward, world_up))
        up = normalize(cross(right, forward))
        
        self.forward = forward
        self.right = right
        self.up = up
        
        # Perspective projection constants
        aspect = width / height
        tan_half = math.tan(math.radians(fov / 2.0))
        self.fx = 1.0 / (tan_half * aspect)
        self.fy = 1.0 / tan_half

    def project(self, p):
        # Translate to camera origin
        rel = sub(p, self.pos)
        
        # Transform to camera coordinates
        cx = dot(rel, self.right)
        cy = dot(rel, self.up)
        cz = dot(rel, self.forward)
        
        if cz <= 0.1:  # Behind camera or too close
            return None, cz
            
        # Perspective divide
        ndc_x = (cx / cz) * self.fx
        ndc_y = (cy / cz) * self.fy
        
        # Viewport transform
        sx = (ndc_x * 0.5 + 0.5) * self.w
        sy = (-ndc_y * 0.5 + 0.5) * self.h
        
        return (sx, sy), cz

def render_scene(data_path, out_png_path, mode="baseline"):
    with open(data_path, "r") as f:
        data = json.load(f)

    cam_cfg = data["camera"]
    pos = [cam_cfg["position"]["x"], cam_cfg["position"]["y"], cam_cfg["position"]["z"]]
    target = [cam_cfg["target"]["x"], cam_cfg["target"]["y"], cam_cfg["target"]["z"]]
    
    W = 1600
    H = 1200
    cam = Camera(pos, target, fov=cam_cfg.get("fov", 48), width=W, height=H)
    
    # Create Cairo Surface (ARGB32)
    surf = cairo.cairo_image_surface_create(0, W, H)
    cr = cairo.cairo_create(surf)
    
    # Background fill
    if mode == "baseline":
        cairo.cairo_set_source_rgb(cr, 0.94, 0.94, 0.95)
    else:
        # Dark studio backdrop with subtle architectural vignette
        cairo.cairo_set_source_rgb(cr, 0.08, 0.09, 0.11)
    cairo.cairo_rectangle(cr, 0, 0, W, H)
    cairo.cairo_fill(cr)
    
    triangles = data.get("meshData", [])
    
    # Process and depth-sort triangles
    projected_tris = []
    light_dir = normalize([0.5, 0.8, -0.4])  # Sun daylight
    
    for tri in triangles:
        p0, p1, p2 = tri["p0"], tri["p1"], tri["p2"]
        base_color = tri["color"]
        layer = tri.get("layer", "geometry")
        
        # Normal
        v01 = sub(p1, p0)
        v02 = sub(p2, p0)
        n = normalize(cross(v01, v02))
        
        # Center and view dir
        center = scale(add(add(p0, p1), p2), 1.0 / 3.0)
        view_dir = normalize(sub(cam.pos, center))
        
        # Backface culling (for closed solids)
        if layer in ["wall", "door", "geometry"] and dot(n, view_dir) < -0.05:
            continue
            
        s0, z0 = cam.project(p0)
        s1, z1 = cam.project(p1)
        s2, z2 = cam.project(p2)
        
        if s0 is None or s1 is None or s2 is None:
            continue
            
        avg_z = (z0 + z1 + z2) / 3.0
        projected_tris.append((avg_z, s0, s1, s2, n, center, base_color, layer, tri))
        
    # Sort back-to-front (painter's algorithm)
    projected_tris.sort(key=lambda t: t[0], reverse=True)
    
    for avg_z, s0, s1, s2, n, center, base_color, layer, tri in projected_tris:
        r, g, b = base_color
        
        if mode == "baseline":
            # Mode 1: Baseline flat shading without PBR
            # Simple directional diffuse factor + flat ambient
            diff = max(0.0, dot(n, light_dir)) * 0.35 + 0.65
            r = min(1.0, r * diff)
            g = min(1.0, g * diff)
            b = min(1.0, b * diff)
            alpha = 0.55 if layer == "glass" else 1.0
        else:
            # Mode 2 & 3: Physically Based Rendering (PBR)
            mat_props = tri.get("material", {})
            roughness = mat_props.get("roughness", 0.3)
            metalness = mat_props.get("metalness", 0.0)
            clearcoat = mat_props.get("clearcoat", 0.0)
            transmission = mat_props.get("transmission", 0.0)
            
            # View vector & Light vector
            V = normalize(sub(cam.pos, center))
            L = light_dir
            H = normalize(add(V, L))
            
            NdotL = max(0.0, dot(n, L))
            NdotV = max(0.0, dot(n, V))
            NdotH = max(0.0, dot(n, H))
            VdotH = max(0.0, dot(V, H))
            
            # GGX Specular
            alpha_g = roughness * roughness
            alpha2 = alpha_g * alpha_g
            denom = (NdotH * NdotH * (alpha2 - 1.0) + 1.0)
            D = alpha2 / (math.pi * denom * denom + 1e-7)
            
            # Fresnel Schlick
            F0 = [0.04, 0.04, 0.04] if metalness < 0.5 else [r, g, b]
            f_factor = math.pow(1.0 - VdotH, 5.0)
            F = [f0 + (1.0 - f0) * f_factor for f0 in F0]
            
            # Specular & Diffuse terms
            kd = [1.0 - f for f in F] if metalness < 0.5 else [0, 0, 0]
            diffuse = [kd[i] * base_color[i] * (NdotL * 1.8 + 0.35) for i in range(3)]
            specular = [F[i] * D * 0.25 * NdotL for i in range(3)]
            
            # Ambient occlusion factor near floor/corners
            ao = 0.75 if center[1] < 0.08 and layer == "wall" else 1.0
            
            # Clearcoat layer for polished marble
            cc_term = 0.0
            if clearcoat > 0:
                cc_H = NdotH
                cc_spec = math.pow(max(0.0, cc_H), 45.0) * clearcoat * 0.8
                cc_term = cc_spec
                
            # Composite linear radiance
            r_lin = (diffuse[0] + specular[0] + cc_term) * ao
            g_lin = (diffuse[1] + specular[1] + cc_term) * ao
            b_lin = (diffuse[2] + specular[2] + cc_term) * ao
            
            # ACES Tone mapping & sRGB
            r = aces_tone_mapping(r_lin * 1.15)
            g = aces_tone_mapping(g_lin * 1.15)
            b = aces_tone_mapping(b_lin * 1.15)
            alpha = 1.0 - transmission * 0.88 if transmission > 0 else 1.0

        # Draw polygon
        cairo.cairo_set_source_rgba(cr, r, g, b, alpha)
        cairo.cairo_move_to(cr, s0[0], s0[1])
        cairo.cairo_line_to(cr, s1[0], s1[1])
        cairo.cairo_line_to(cr, s2[0], s2[1])
        cairo.cairo_close_path(cr)
        cairo.cairo_fill(cr)
        
        # Subtle edge outline for baseline look
        if mode == "baseline":
            cairo.cairo_set_source_rgba(cr, 0.3, 0.4, 0.6, 0.4)
            cairo.cairo_set_line_width(cr, 0.75)
            cairo.cairo_move_to(cr, s0[0], s0[1])
            cairo.cairo_line_to(cr, s1[0], s1[1])
            cairo.cairo_line_to(cr, s2[0], s2[1])
            cairo.cairo_close_path(cr)
            cairo.cairo_stroke(cr)

    # Title Banner overlay
    cairo.cairo_set_source_rgba(cr, 0.0, 0.0, 0.0, 0.75)
    cairo.cairo_rectangle(cr, 30, 30, 680, 85)
    cairo.cairo_fill(cr)
    
    cairo.cairo_select_font_face(cr, b"Sans", 0, 1)
    cairo.cairo_set_font_size(cr, 22.0)
    cairo.cairo_set_source_rgb(cr, 1.0, 1.0, 1.0)
    cairo.cairo_move_to(cr, 50, 65)
    title_text = b"MODE 1: BASELINE RENDERER (CURRENT NEONPLAN 3D)" if mode == "baseline" else b"MODE 3: ADVANCED PBR & ARCHITECTURAL PoC"
    cairo.cairo_show_text(cr, title_text)
    
    cairo.cairo_set_font_size(cr, 14.0)
    cairo.cairo_set_source_rgb(cr, 0.8, 0.82, 0.85)
    cairo.cairo_move_to(cr, 50, 95)
    sub_text = b"MeshBasicMaterial | Flat Shading | No Tone Mapping | Box Geometry" if mode == "baseline" else b"ACES Filmic | GGX PBR | Calacatta Marble | Dark Walnut | Scale Figure | Coves"
    cairo.cairo_show_text(cr, sub_text)

    # Write out PNG
    cairo.cairo_surface_write_to_png(surf, out_png_path.encode("utf-8"))
    cairo.cairo_destroy(cr)
    cairo.cairo_surface_destroy(surf)
    print(f"Rendered [{mode}] perspective to {out_png_path}")

if __name__ == "__main__":
    data_file = sys.argv[1] if len(sys.argv) > 1 else "tools/poc/output/baseline_metrics.json"
    out_file = sys.argv[2] if len(sys.argv) > 2 else "tools/poc/output/baseline_scene.png"
    render_mode = sys.argv[3] if len(sys.argv) > 3 else "baseline"
    render_scene(data_file, out_file, render_mode)
