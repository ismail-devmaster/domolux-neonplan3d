#!/usr/bin/env python3
"""
Generate authentic, high-resolution PBR texture maps for DOMOLUX Phase 2.1:
- Smoked European Oak (oak_smoked: Diffuse, Roughness, Normal)
- Brushed Architectural Brass (brass_brushed: Diffuse, Roughness, Normal)
Outputs written to frontend/src/textures/ and custom_components/neonplan3d/frontend/textures/.
"""

import math
import os
import random
import shutil
import cairo

W, H = 1024, 1024

def make_dirs():
    os.makedirs("frontend/src/textures", exist_ok=True)
    os.makedirs("custom_components/neonplan3d/frontend/textures", exist_ok=True)

def generate_smoked_oak():
    print("Generating Smoked European Oak (oak_smoked) PBR maps...")
    random.seed(20261128)
    
    # 1. Diffuse Map (1024x1024)
    surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surface)
    
    # Base deep smoked oak tones: dark warm charcoal brown (#231b16 to #32261e)
    pat = cairo.LinearGradient(0, 0, 0, H)
    pat.add_color_stop_rgb(0.0, 0.14, 0.11, 0.09)
    pat.add_color_stop_rgb(0.5, 0.19, 0.15, 0.12)
    pat.add_color_stop_rgb(1.0, 0.13, 0.10, 0.08)
    ctx.set_source(pat)
    ctx.paint()
    
    # Longitudinal grain growth rings (finer, tighter European oak rings)
    num_grains = 450
    for i in range(num_grains):
        base_x = (i / float(num_grains)) * W
        ctx.save()
        ctx.set_line_width(random.uniform(0.8, 2.6))
        darkness = random.uniform(0.06, 0.28)
        
        # Quarter-sawn smoked oak has dark carbonized pores and subtle warm amber undertones
        if random.random() < 0.30:
            ctx.set_source_rgba(0.24, 0.18, 0.14, darkness) # subtle warm medullary ray
        else:
            ctx.set_source_rgba(0.08, 0.06, 0.05, darkness * 1.4) # carbonized dense growth ring
            
        ctx.move_to(base_x, 0)
        wave = math.sin((i / 15.0)) * 18.0
        y1, y2, y3 = H * 0.3, H * 0.7, H
        x1 = base_x + wave * 0.4 + random.uniform(-3, 3)
        x2 = base_x + wave * 0.9 + random.uniform(-4, 4)
        x3 = base_x + wave * 0.2 + random.uniform(-2, 2)
        ctx.curve_to(x1, y1, x2, y2, x3, y3)
        ctx.stroke()
        ctx.restore()
        
    # Micro-pores (wood vessels characteristic of European Quercus)
    for _ in range(1600):
        px = random.uniform(0, W)
        py = random.uniform(0, H)
        plen = random.uniform(10, 40)
        ctx.save()
        ctx.set_line_width(random.uniform(0.5, 1.0))
        ctx.set_source_rgba(0.05, 0.04, 0.03, random.uniform(0.25, 0.55))
        ctx.move_to(px, py)
        ctx.line_to(px + random.uniform(-0.8, 0.8), py + plen)
        ctx.stroke()
        ctx.restore()
        
    diffuse_path = "frontend/src/textures/oak_smoked_diffuse.png"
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
            
            # Smoked oak has a velvety matte lacquer finish: base roughness ~0.58 (148/255)
            # Pores rougher (~0.72 = 184/255)
            roughness = int(140 + (1.0 - lum) * 80)
            roughness = max(120, min(195, roughness))
            rbuf[offset] = roughness
            rbuf[offset+1] = roughness
            rbuf[offset+2] = roughness
            rbuf[offset+3] = 255
            
    # Compute Normal Map with directional grain bias
    strength = 3.8
    for y in range(H):
        ym1 = (y - 1) % H
        yp1 = (y + 1) % H
        row_offset = y * W * 4
        for x in range(W):
            xm1 = (x - 1) % W
            xp1 = (x + 1) % W
            offset = row_offset + x * 4
            
            dx = (heights[ym1][xp1] + 2.0*heights[y][xp1] + heights[yp1][xp1]) - \
                 (heights[ym1][xm1] + 2.0*heights[y][xm1] + heights[yp1][xm1])
            dy = (heights[yp1][xm1] + 2.0*heights[yp1][x] + heights[yp1][xp1]) - \
                 (heights[ym1][xm1] + 2.0*heights[ym1][x] + heights[yp1][xp1])
                 
            nx = -dx * strength * 1.3
            ny = -dy * strength * 0.5
            nz = 1.0
            mag = math.sqrt(nx*nx + ny*ny + nz*nz)
            nx /= mag; ny /= mag; nz /= mag
            
            nbuf[offset]   = int((nz * 0.5 + 0.5) * 255)
            nbuf[offset+1] = int((ny * 0.5 + 0.5) * 255)
            nbuf[offset+2] = int((nx * 0.5 + 0.5) * 255)
            nbuf[offset+3] = 255
            
    roughness_path = "frontend/src/textures/oak_smoked_roughness.png"
    normal_path = "frontend/src/textures/oak_smoked_normal.png"
    roughness_surface.write_to_png(roughness_path)
    normal_surface.write_to_png(normal_path)
    print("Smoked Oak maps generated successfully.")

def generate_brushed_brass():
    print("Generating Brushed Architectural Brass (brass_brushed) PBR maps...")
    random.seed(98765432)
    
    # 1. Diffuse Map (Warm architectural satin brass: #c59b27 to #d4af37)
    surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surface)
    
    pat = cairo.LinearGradient(0, 0, W, 0)
    pat.add_color_stop_rgb(0.0, 0.81, 0.67, 0.28) # #cfab47
    pat.add_color_stop_rgb(0.5, 0.84, 0.70, 0.32) # #d6b352
    pat.add_color_stop_rgb(1.0, 0.78, 0.64, 0.25) # #c7a340
    ctx.set_source(pat)
    ctx.paint()
    
    # Anisotropic horizontal brushed metal lines
    num_brush_lines = 1400
    for _ in range(num_brush_lines):
        y = random.uniform(0, H)
        length = random.uniform(120, 600)
        start_x = random.uniform(-100, W)
        ctx.save()
        ctx.set_line_width(random.uniform(0.4, 1.2))
        variation = random.uniform(-0.06, 0.06)
        r = min(1.0, max(0.0, 0.82 + variation))
        g = min(1.0, max(0.0, 0.68 + variation * 0.9))
        b = min(1.0, max(0.0, 0.28 + variation * 0.6))
        ctx.set_source_rgba(r, g, b, random.uniform(0.15, 0.45))
        ctx.move_to(start_x, y)
        ctx.line_to(start_x + length, y)
        ctx.stroke()
        ctx.restore()
        
    diffuse_path = "frontend/src/textures/brass_brushed_diffuse.png"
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
            
            # Brushed brass has metallic sheen with fine brush friction: mean ~0.32 (82/255)
            roughness = int(70 + (1.0 - lum) * 35 + random.uniform(-4, 4))
            roughness = max(60, min(110, roughness))
            rbuf[offset] = roughness
            rbuf[offset+1] = roughness
            rbuf[offset+2] = roughness
            rbuf[offset+3] = 255
            
    # Compute Normal Map for horizontal anisotropic brush lines
    strength = 2.2
    for y in range(H):
        ym1 = (y - 1) % H
        yp1 = (y + 1) % H
        row_offset = y * W * 4
        for x in range(W):
            xm1 = (x - 1) % W
            xp1 = (x + 1) % W
            offset = row_offset + x * 4
            
            # Anisotropic: sharp relief perpendicular to brush strokes (vertical gradient dy)
            dx = (heights[ym1][xp1] + 2.0*heights[y][xp1] + heights[yp1][xp1]) - \
                 (heights[ym1][xm1] + 2.0*heights[y][xm1] + heights[yp1][xm1])
            dy = (heights[yp1][xm1] + 2.0*heights[yp1][x] + heights[yp1][xp1]) - \
                 (heights[ym1][xm1] + 2.0*heights[y][xm1] + heights[yp1][xm1])
                 
            nx = -dx * strength * 0.3 # smooth along brush direction
            ny = -dy * strength * 2.2 # sharp across brush grooves
            nz = 1.0
            mag = math.sqrt(nx*nx + ny*ny + nz*nz)
            nx /= mag; ny /= mag; nz /= mag
            
            nbuf[offset]   = int((nz * 0.5 + 0.5) * 255)
            nbuf[offset+1] = int((ny * 0.5 + 0.5) * 255)
            nbuf[offset+2] = int((nx * 0.5 + 0.5) * 255)
            nbuf[offset+3] = 255
            
    roughness_path = "frontend/src/textures/brass_brushed_roughness.png"
    normal_path = "frontend/src/textures/brass_brushed_normal.png"
    roughness_surface.write_to_png(roughness_path)
    normal_surface.write_to_png(normal_path)
    print("Brushed Brass maps generated successfully.")

def copy_to_dist():
    src_dir = "frontend/src/textures"
    dst_dir = "custom_components/neonplan3d/frontend/textures"
    for f in os.listdir(src_dir):
        if f.endswith(".png"):
            shutil.copyfile(os.path.join(src_dir, f), os.path.join(dst_dir, f))
    print(f"Copied all textures to {dst_dir}")

if __name__ == "__main__":
    make_dirs()
    generate_smoked_oak()
    generate_brushed_brass()
    copy_to_dist()
    print("Phase 2.1 PBR textures generated successfully!")
