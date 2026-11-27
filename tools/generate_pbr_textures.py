#!/usr/bin/env python3
"""
Generate authentic, high-resolution PBR texture maps for NeonPlan 3D Phase 1:
- Calacatta Italian Marble (Diffuse, Roughness, Normal)
- American Dark Walnut (Diffuse, Roughness, Normal)
All outputs are written to frontend/src/textures/ and custom_components/neonplan3d/frontend/textures/.
"""

import math
import random
import os
import struct
import cairo

W, H = 1024, 1024

def make_dirs():
    os.makedirs("frontend/src/textures", exist_ok=True)
    os.makedirs("custom_components/neonplan3d/frontend/textures", exist_ok=True)

def generate_calacatta():
    print("Generating Calacatta Italian Marble PBR maps...")
    random.seed(42)
    
    # 1. Diffuse Map
    surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surface)
    
    # Base warm ivory tone
    pat = cairo.LinearGradient(0, 0, W, H)
    pat.add_color_stop_rgb(0.0, 0.965, 0.957, 0.945)
    pat.add_color_stop_rgb(0.5, 0.950, 0.940, 0.925)
    pat.add_color_stop_rgb(1.0, 0.960, 0.952, 0.938)
    ctx.set_source(pat)
    ctx.paint()
    
    # Soft crystalline cloudy clouds
    for _ in range(80):
        cx = random.uniform(0, W)
        cy = random.uniform(0, H)
        r = random.uniform(80, 260)
        cpat = cairo.RadialGradient(cx, cy, 10, cx, cy, r)
        tint = random.uniform(0.92, 0.97)
        cpat.add_color_stop_rgba(0.0, tint, tint * 0.98, tint * 0.96, 0.12)
        cpat.add_color_stop_rgba(1.0, tint, tint, tint, 0.0)
        ctx.set_source(cpat)
        ctx.arc(cx, cy, r, 0, 2 * math.pi)
        ctx.fill()
        
    # Primary Calacatta Marble Veins
    vein_paths = [
        # Major diagonal dramatic vein
        [(80, 0), (220, 180), (340, 320), (512, 480), (680, 710), (840, 890), (960, 1024)],
        # Secondary branching vein
        [(340, 320), (450, 280), (620, 260), (790, 210), (980, 190)],
        # Lower tributary
        [(512, 480), (480, 620), (390, 780), (310, 950), (280, 1024)],
        # Counter vein
        [(0, 640), (160, 600), (320, 650), (480, 620)],
        # High subtle vein
        [(0, 120), (140, 160), (220, 180)]
    ]
    
    # Draw gold/amber halo around veins
    for pts in vein_paths:
        ctx.save()
        ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        for w, alpha in [(24, 0.08), (14, 0.14), (8, 0.22)]:
            ctx.set_line_width(w)
            ctx.set_source_rgba(0.72, 0.60, 0.40, alpha) # gold-amber halo
            draw_spline(ctx, pts)
            ctx.stroke()
        ctx.restore()
        
    # Draw charcoal-slate vein core
    for pts in vein_paths:
        ctx.save()
        ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        for w, alpha in [(6, 0.35), (3.5, 0.55), (1.8, 0.85)]:
            ctx.set_line_width(w)
            ctx.set_source_rgba(0.28, 0.28, 0.32, alpha) # charcoal slate
            draw_spline(ctx, pts)
            ctx.stroke()
        ctx.restore()
        
    # Fine feathery breccia fractures
    for _ in range(40):
        bx = random.uniform(100, W - 100)
        by = random.uniform(100, H - 100)
        angle = random.uniform(-0.8, 0.8) + math.pi / 4
        length = random.uniform(40, 140)
        ex = bx + math.cos(angle) * length
        ey = by + math.sin(angle) * length
        ctx.set_line_width(random.uniform(0.8, 1.8))
        ctx.set_source_rgba(0.45, 0.42, 0.42, random.uniform(0.15, 0.35))
        ctx.move_to(bx, by)
        ctx.curve_to((bx*2+ex)/3 + random.uniform(-10, 10), (by*2+ey)/3 + random.uniform(-10, 10),
                     (bx+ex*2)/3 + random.uniform(-10, 10), (by+ey*2)/3 + random.uniform(-10, 10),
                     ex, ey)
        ctx.stroke()
        
    diffuse_path = "frontend/src/textures/calacatta_diffuse.png"
    surface.write_to_png(diffuse_path)
    
    # 2. Roughness & Normal Maps from Diffuse Height
    buf = surface.get_data()
    roughness_surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    normal_surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    rbuf = roughness_surface.get_data()
    nbuf = normal_surface.get_data()
    
    # Height array for Sobel
    heights = [[0.0]*W for _ in range(H)]
    for y in range(H):
        row_offset = y * W * 4
        for x in range(W):
            offset = row_offset + x * 4
            # Cairo ARGB32 in little-endian is B, G, R, A
            b = buf[offset]
            g = buf[offset+1]
            r = buf[offset+2]
            lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0
            heights[y][x] = lum
            
            # Polished stone: base roughness 0.18 (46/255). Veins slightly rougher (up to 0.32 = 82/255)
            # Inverse of lum (dark veins -> higher roughness)
            roughness = int(45 + (1.0 - lum) * 120)
            roughness = max(38, min(110, roughness))
            rbuf[offset] = roughness
            rbuf[offset+1] = roughness
            rbuf[offset+2] = roughness
            rbuf[offset+3] = 255

    # Compute Normal Map with 3x3 Sobel filter
    strength = 3.5
    for y in range(H):
        ym1 = (y - 1) % H
        yp1 = (y + 1) % H
        row_offset = y * W * 4
        for x in range(W):
            xm1 = (x - 1) % W
            xp1 = (x + 1) % W
            offset = row_offset + x * 4
            
            # Sobel X
            dx = (heights[ym1][xp1] + 2.0*heights[y][xp1] + heights[yp1][xp1]) - \
                 (heights[ym1][xm1] + 2.0*heights[y][xm1] + heights[yp1][xm1])
            # Sobel Y
            dy = (heights[yp1][xm1] + 2.0*heights[yp1][x] + heights[yp1][xp1]) - \
                 (heights[ym1][xm1] + 2.0*heights[ym1][x] + heights[ym1][xp1])
                 
            nx = -dx * strength
            ny = -dy * strength
            nz = 1.0
            mag = math.sqrt(nx*nx + ny*ny + nz*nz)
            nx /= mag
            ny /= mag
            nz /= mag
            
            # Map [-1, 1] to [0, 255]
            # In tangent space normal map: R = X, G = Y, B = Z
            # Cairo buffer in little-endian: B, G, R, A
            nbuf[offset]   = int((nz * 0.5 + 0.5) * 255) # Blue = Z
            nbuf[offset+1] = int((ny * 0.5 + 0.5) * 255) # Green = Y
            nbuf[offset+2] = int((nx * 0.5 + 0.5) * 255) # Red = X
            nbuf[offset+3] = 255

    roughness_path = "frontend/src/textures/calacatta_roughness.png"
    normal_path = "frontend/src/textures/calacatta_normal.png"
    roughness_surface.write_to_png(roughness_path)
    normal_surface.write_to_png(normal_path)
    print("Calacatta maps generated successfully.")

def draw_spline(ctx, pts):
    if len(pts) < 2:
        return
    ctx.move_to(pts[0][0], pts[0][1])
    for i in range(len(pts) - 1):
        p0 = pts[max(0, i - 1)]
        p1 = pts[i]
        p2 = pts[i + 1]
        p3 = pts[min(len(pts) - 1, i + 2)]
        cp1x = p1[0] + (p2[0] - p0[0]) / 6.0
        cp1y = p1[1] + (p2[1] - p0[1]) / 6.0
        cp2x = p2[0] - (p3[0] - p1[0]) / 6.0
        cp2y = p2[1] - (p3[1] - p1[1]) / 6.0
        ctx.curve_to(cp1x, cp1y, cp2x, cp2y, p2[0], p2[1])

def generate_walnut():
    print("Generating American Dark Walnut PBR maps...")
    random.seed(101)
    
    # 1. Diffuse Map
    surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surface)
    
    # Base deep espresso-walnut tone
    pat = cairo.LinearGradient(0, 0, 0, H)
    pat.add_color_stop_rgb(0.0, 0.22, 0.14, 0.09) # #382417
    pat.add_color_stop_rgb(0.5, 0.28, 0.18, 0.12) # #472e1f
    pat.add_color_stop_rgb(1.0, 0.21, 0.13, 0.08)
    ctx.set_source(pat)
    ctx.paint()
    
    # Longitudinal grain lines and cathedral arches
    num_grains = 380
    for i in range(num_grains):
        base_x = (i / float(num_grains)) * W
        ctx.save()
        # Cathedral wave modulation
        ctx.set_line_width(random.uniform(1.2, 3.8))
        darkness = random.uniform(0.08, 0.35)
        # Random grain color variations between deep dark brown and warm amber-brown
        if random.random() < 0.25:
            ctx.set_source_rgba(0.36, 0.23, 0.15, darkness) # lighter growth ring
        else:
            ctx.set_source_rgba(0.12, 0.07, 0.04, darkness * 1.3) # dark pore ring
            
        ctx.move_to(base_x, 0)
        # 4 control points down the height with subtle sinusoidal cathedral arching
        wave = math.sin((i / 20.0)) * 25.0
        y1, y2, y3 = H * 0.25, H * 0.65, H
        x1 = base_x + wave * 0.5 + random.uniform(-4, 4)
        x2 = base_x + wave * 1.2 + random.uniform(-6, 6)
        x3 = base_x + wave * 0.3 + random.uniform(-3, 3)
        ctx.curve_to(x1, y1, x2, y2, x3, y3)
        ctx.stroke()
        ctx.restore()
        
    # Fine architectural wood pores (vessel lines)
    for _ in range(1200):
        px = random.uniform(0, W)
        py = random.uniform(0, H)
        plen = random.uniform(15, 55)
        ctx.save()
        ctx.set_line_width(random.uniform(0.6, 1.2))
        ctx.set_source_rgba(0.08, 0.05, 0.03, random.uniform(0.2, 0.5))
        ctx.move_to(px, py)
        ctx.line_to(px + random.uniform(-1, 1), py + plen)
        ctx.stroke()
        ctx.restore()
        
    diffuse_path = "frontend/src/textures/walnut_diffuse.png"
    surface.write_to_png(diffuse_path)
    
    # 2. Roughness & Normal Maps
    buf = surface.get_data()
    roughness_surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    normal_surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    rbuf = roughness_surface.get_data()
    nbuf = normal_surface.get_data()
    
    heights = [[0.0]*W for _ in range(H)]
    for y in range(H):
        row_offset = y * W * 4
        for x in range(W):
            offset = row_offset + x * 4
            b = buf[offset]
            g = buf[offset+1]
            r = buf[offset+2]
            lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0
            heights[y][x] = lum
            
            # Architectural satin oil finish: base roughness ~0.48 (122/255)
            # Pores/dark grain lines slightly rougher (up to 0.62 = 158/255)
            roughness = int(115 + (1.0 - lum) * 90)
            roughness = max(95, min(170, roughness))
            rbuf[offset] = roughness
            rbuf[offset+1] = roughness
            rbuf[offset+2] = roughness
            rbuf[offset+3] = 255
            
    # Compute Normal Map with directional bias along grain
    strength = 4.2
    for y in range(H):
        ym1 = (y - 1) % H
        yp1 = (y + 1) % H
        row_offset = y * W * 4
        for x in range(W):
            xm1 = (x - 1) % W
            xp1 = (x + 1) % W
            offset = row_offset + x * 4
            
            # Wood grain has stronger horizontal gradient across fibers
            dx = (heights[ym1][xp1] + 2.0*heights[y][xp1] + heights[yp1][xp1]) - \
                 (heights[ym1][xm1] + 2.0*heights[y][xm1] + heights[yp1][xm1])
            # Softer vertical gradient along fibers
            dy = (heights[yp1][xm1] + 2.0*heights[yp1][x] + heights[yp1][xp1]) - \
                 (heights[ym1][xm1] + 2.0*heights[ym1][x] + heights[yp1][xp1])
                 
            nx = -dx * strength * 1.4 # fiber cross-section relief
            ny = -dy * strength * 0.6 # smooth along grain
            nz = 1.0
            mag = math.sqrt(nx*nx + ny*ny + nz*nz)
            nx /= mag
            ny /= mag
            nz /= mag
            
            nbuf[offset]   = int((nz * 0.5 + 0.5) * 255)
            nbuf[offset+1] = int((ny * 0.5 + 0.5) * 255)
            nbuf[offset+2] = int((nx * 0.5 + 0.5) * 255)
            nbuf[offset+3] = 255

    roughness_path = "frontend/src/textures/walnut_roughness.png"
    normal_path = "frontend/src/textures/walnut_normal.png"
    roughness_surface.write_to_png(roughness_path)
    normal_surface.write_to_png(normal_path)
    print("Walnut maps generated successfully.")

def copy_to_dist():
    import shutil
    src_dir = "frontend/src/textures"
    dst_dir = "custom_components/neonplan3d/frontend/textures"
    for f in os.listdir(src_dir):
        if f.endswith(".png"):
            shutil.copyfile(os.path.join(src_dir, f), os.path.join(dst_dir, f))
    print(f"Copied textures to {dst_dir}")

if __name__ == "__main__":
    make_dirs()
    generate_calacatta()
    generate_walnut()
    copy_to_dist()
    print("All PBR textures generated and packaged successfully!")
