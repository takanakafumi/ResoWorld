"""Render pure-terrain paleo-viewshed images and projection manifest for ResoWorld.

Fetches & caches GSI DEM10B z12 tiles, performs ocean-connected BFS flooding for
multiple virtual sea-level scenarios (e.g. 0m / +5m), computes Earth-curvature-
corrected Line-of-Sight (LOS) & camera-space (u, v) projections, and renders pure
terrain + water PNGs (no baked pins or beams) into a temporary directory for WebP
encoding and ResoWorld Plan B HTML/SVG composition.
"""

from __future__ import annotations

import argparse
import json
import math
import sys
import time
import urllib.error
import urllib.request
from collections import deque
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
import numpy as np


EARTH_RADIUS_M = 6371000.0
TILE_PX = 256


def latlon_to_tile_xy(lat: float, lon: float, zoom: int) -> tuple[int, int]:
    n = 1 << zoom
    tx = int((lon + 180.0) / 360.0 * n)
    lat_rad = math.radians(lat)
    ty = int((1.0 - math.log(math.tan(lat_rad) + 1.0 / math.cos(lat_rad)) / math.pi) / 2.0 * n)
    return tx, ty


def tile_pixel_to_latlon(tx_float: float, ty_float: float, zoom: int) -> tuple[np.ndarray, np.ndarray]:
    n = float(1 << zoom)
    lon = tx_float / n * 360.0 - 180.0
    merc_y = np.pi * (1.0 - 2.0 * ty_float / n)
    lat = np.degrees(np.arctan(np.sinh(merc_y)))
    return lat, lon


def fetch_gsi_tile(zoom: int, tx: int, ty: int, cache_dir: Path) -> np.ndarray:
    """Fetch a single 256x256 GSI DEM tile, caching to .npy (NaN for ocean/404)."""
    cache_dir.mkdir(parents=True, exist_ok=True)
    npy_path = cache_dir / f"dem_z{zoom}_{tx}_{ty}.npy"
    if npy_path.exists():
        return np.load(npy_path)

    url = f"https://cyberjapandata.gsi.go.jp/xyz/dem/{zoom}/{tx}/{ty}.txt"
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "ResoWorld-PaleoViewshed/1.0 (+https://github.com/takanakafumi/ResoWorld)"},
    )
    text = ""
    for attempt in range(5):
        if attempt > 0:
            time.sleep(0.8 * (2 ** (attempt - 1)))
        else:
            time.sleep(0.08)
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                text = resp.read().decode("utf-8").strip()
            break
        except urllib.error.HTTPError as exc:
            if exc.code == 404:
                arr = np.full((TILE_PX, TILE_PX), np.nan, dtype=np.float32)
                np.save(npy_path, arr)
                return arr
            if exc.code in (429, 500, 502, 503, 504) and attempt < 4:
                continue
            raise
        except urllib.error.URLError:
            if attempt < 4:
                continue
            raise

    rows = []
    for line in text.splitlines():
        vals = [np.nan if v == "e" else float(v) for v in line.strip().split(",")]
        rows.append(vals)
    arr = np.array(rows, dtype=np.float32)
    if arr.shape != (TILE_PX, TILE_PX):
        raise ValueError(f"Unexpected tile shape {arr.shape} for {url}")
    np.save(npy_path, arr)
    return arr


def load_stitched_dem(
    obs_lat: float, obs_lon: float, zoom: int, radius: int, cache_dir: Path
) -> dict[str, Any]:
    """Download/load (2*r+1)x(2*r+1) DEM grid centered on observer tile."""
    cx, cy = latlon_to_tile_xy(obs_lat, obs_lon, zoom)
    tx_min, tx_max = cx - radius, cx + radius
    ty_min, ty_max = cy - radius, cy + radius
    side_tiles = 2 * radius + 1
    full_dem = np.empty((side_tiles * TILE_PX, side_tiles * TILE_PX), dtype=np.float32)

    for iy, ty in enumerate(range(ty_min, ty_max + 1)):
        for ix, tx in enumerate(range(tx_min, tx_max + 1)):
            tile = fetch_gsi_tile(zoom, tx, ty, cache_dir)
            r0, c0 = iy * TILE_PX, ix * TILE_PX
            full_dem[r0 : r0 + TILE_PX, c0 : c0 + TILE_PX] = tile

    h, w = full_dem.shape
    cols = np.arange(w, dtype=np.float64)
    rows = np.arange(h, dtype=np.float64)
    tx_vals = tx_min + (cols + 0.5) / TILE_PX
    ty_vals = ty_min + (rows + 0.5) / TILE_PX
    _, lons = tile_pixel_to_latlon(tx_vals, np.zeros_like(tx_vals), zoom)
    lats, _ = tile_pixel_to_latlon(np.zeros_like(ty_vals), ty_vals, zoom)

    m_per_deg_lat = 111320.0
    m_per_deg_lon = 111320.0 * math.cos(math.radians(obs_lat))
    x_coords = (lons - obs_lon) * m_per_deg_lon  # East (+)
    y_coords = (lats - obs_lat) * m_per_deg_lat  # North (+), monotonically decreasing with row

    return {
        "dem": full_dem,
        "x_coords": x_coords,
        "y_coords": y_coords,
        "m_per_deg_lon": m_per_deg_lon,
        "m_per_deg_lat": m_per_deg_lat,
    }


def compute_paleo_water(dem: np.ndarray, sea_level_m: float) -> np.ndarray:
    """Ocean-connected BFS flooding identical in principle to ResoWorld generate-paleo-water."""
    ocean_seed = np.isnan(dem)
    candidate = ocean_seed | (dem <= sea_level_m)
    connected = np.zeros_like(candidate, dtype=bool)
    h, w = dem.shape

    q: deque[tuple[int, int]] = deque()
    seed_r, seed_c = np.where(ocean_seed)
    for r, c in zip(seed_r.tolist(), seed_c.tolist()):
        connected[r, c] = True
        q.append((r, c))

    while q:
        r, c = q.popleft()
        if r > 0 and candidate[r - 1, c] and not connected[r - 1, c]:
            connected[r - 1, c] = True
            q.append((r - 1, c))
        if r + 1 < h and candidate[r + 1, c] and not connected[r + 1, c]:
            connected[r + 1, c] = True
            q.append((r + 1, c))
        if c > 0 and candidate[r, c - 1] and not connected[r, c - 1]:
            connected[r, c - 1] = True
            q.append((r, c - 1))
        if c + 1 < w and candidate[r, c + 1] and not connected[r, c + 1]:
            connected[r, c + 1] = True
            q.append((r, c + 1))

    return connected


def sample_dem_xy(dem_info: dict[str, Any], x: float, y: float) -> float:
    """Bilinear sample elevation (meters, 0.0 if ocean/NaN) at local (x, y) meters."""
    dem = dem_info["dem"]
    xc = dem_info["x_coords"]
    yc = dem_info["y_coords"]  # descending
    h, w = dem.shape

    col_f = float(np.interp(x, xc, np.arange(w)))
    row_f = float(np.interp(y, yc[::-1], np.arange(h - 1, -1, -1)))
    c0 = int(np.clip(math.floor(col_f), 0, w - 2))
    r0 = int(np.clip(math.floor(row_f), 0, h - 2))
    fc = col_f - c0
    fr = row_f - r0

    patch = dem[r0 : r0 + 2, c0 : c0 + 2]
    patch = np.where(np.isnan(patch), 0.0, patch)
    val = (
        patch[0, 0] * (1.0 - fc) * (1.0 - fr)
        + patch[0, 1] * fc * (1.0 - fr)
        + patch[1, 0] * (1.0 - fc) * fr
        + patch[1, 1] * fc * fr
    )
    return float(val)


def compass_label(az_deg: float) -> str:
    dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"]
    idx = int(round((az_deg % 360.0) / 22.5)) % 16
    return dirs[idx]


def analyze_landmark_los(
    dem_info: dict[str, Any],
    obs_lat: float,
    obs_lon: float,
    obs_eye_z: float,
    lm: dict[str, Any],
) -> dict[str, Any]:
    """Compute distance, azimuth, elevation angle, and Earth-curved LOS visibility."""
    tx = (lm["lon"] - obs_lon) * dem_info["m_per_deg_lon"]
    ty = (lm["lat"] - obs_lat) * dem_info["m_per_deg_lat"]
    target_ground = sample_dem_xy(dem_info, tx, ty)

    search_r = float(lm.get("peakSearchM", 0.0))
    if search_r > 0.0:
        xc = dem_info["x_coords"]
        yc = dem_info["y_coords"]
        dem = dem_info["dem"]
        c_mask = np.abs(xc - tx) <= search_r
        r_mask = np.abs(yc - ty) <= search_r
        sub = dem[np.ix_(r_mask, c_mask)]
        if sub.size > 0 and not np.all(np.isnan(sub)):
            idx = int(np.nanargmax(sub))
            ri, ci = np.unravel_index(idx, sub.shape)
            best_x = float(xc[c_mask][ci])
            best_y = float(yc[r_mask][ri])
            if math.hypot(best_x - tx, best_y - ty) <= search_r:
                tx, ty = best_x, best_y
                target_ground = float(sub[ri, ci])

    dist_m = math.hypot(tx, ty)
    az_deg = (math.degrees(math.atan2(tx, ty)) + 360.0) % 360.0
    target_top_z = target_ground + 5.0

    curv_target = (dist_m * dist_m) / (2.0 * EARTH_RADIUS_M)
    eff_target_z = target_top_z - curv_target
    elev_angle_deg = math.degrees(math.atan2(eff_target_z - obs_eye_z, max(dist_m, 1.0)))

    n_samples = 240
    max_obstruct = -999.0
    for i in range(4, n_samples - 4):
        t = i / float(n_samples)
        d = dist_m * t
        if d < 120.0:
            continue
        sx = tx * t
        sy = ty * t
        ground_z = sample_dem_xy(dem_info, sx, sy) - (d * d) / (2.0 * EARTH_RADIUS_M)
        ray_z = obs_eye_z + (eff_target_z - obs_eye_z) * t
        obstruct = ground_z - ray_z
        if obstruct > max_obstruct:
            max_obstruct = obstruct

    visible = max_obstruct <= 2.5
    result: dict[str, Any] = {
        "name": lm["name"],
        "lat": lm["lat"],
        "lon": lm["lon"],
        "x_m": tx,
        "y_m": ty,
        "groundZM": round(target_ground, 1),
        "distanceKm": round(dist_m / 1000.0, 2),
        "azimuthDeg": round(az_deg, 1),
        "compass": compass_label(az_deg),
        "elevationAngleDeg": round(elev_angle_deg, 2),
        "visible": visible,
        "maxObstructionM": round(max(0.0, max_obstruct), 1),
    }
    if "targetSpotId" in lm:
        result["targetSpotId"] = lm["targetSpotId"]
    return result


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def build_grid_mesh(
    name: str,
    xs: np.ndarray,
    ys: np.ndarray,
    zs: np.ndarray,
    colors_rgba: np.ndarray,
    mat: bpy.types.Material,
) -> bpy.types.Object:
    """Create a fast grid mesh using NumPy + foreach_set with vertex colors."""
    rows, cols = zs.shape
    gx, gy = np.meshgrid(xs, ys)
    verts = np.stack([gx, gy, zs], axis=-1).reshape(-1, 3).astype(np.float32)

    r_idx = np.arange(rows - 1, dtype=np.int32)[:, None]
    c_idx = np.arange(cols - 1, dtype=np.int32)[None, :]
    v00 = r_idx * cols + c_idx
    v10 = v00 + 1
    v11 = v00 + cols + 1
    v01 = v00 + cols
    faces = np.stack([v00, v01, v11, v10], axis=-1).reshape(-1, 4)

    mesh = bpy.data.meshes.new(f"{name}_mesh")
    mesh.vertices.add(verts.shape[0])
    mesh.vertices.foreach_set("co", verts.ravel())

    n_faces = faces.shape[0]
    mesh.loops.add(n_faces * 4)
    mesh.loops.foreach_set("vertex_index", faces.ravel())
    mesh.polygons.add(n_faces)
    mesh.polygons.foreach_set("loop_start", np.arange(0, n_faces * 4, 4, dtype=np.int32))
    mesh.polygons.foreach_set("loop_total", np.full(n_faces, 4, dtype=np.int32))
    mesh.polygons.foreach_set("use_smooth", np.ones(n_faces, dtype=bool))
    mesh.update(calc_edges=True)

    col_attr = mesh.color_attributes.new(name="TerrainCol", type="FLOAT_COLOR", domain="POINT")
    col_attr.data.foreach_set("color", colors_rgba.astype(np.float32).ravel())

    mesh.materials.append(mat)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def make_vertex_color_material(name: str, roughness: float = 0.85, specular: float = 0.15) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    vc = nt.nodes.new(type="ShaderNodeVertexColor")
    vc.layer_name = "TerrainCol"
    nt.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = roughness
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = specular
    return mat


def compute_terrain_colors(zs: np.ndarray, sea_level: float, xs: np.ndarray, ys: np.ndarray) -> np.ndarray:
    """Compute linear-space hypsometric + coastal + subtle aerial perspective colors."""
    h_above = zs - sea_level
    rgb = np.zeros((zs.shape[0], zs.shape[1], 3), dtype=np.float32)

    rgb[h_above <= 0.0] = np.array([0.04, 0.07, 0.08], dtype=np.float32)
    m1 = (h_above > 0.0) & (h_above <= 6.0)
    rgb[m1] = np.array([0.28, 0.22, 0.12], dtype=np.float32)
    m2 = (h_above > 6.0) & (h_above <= 40.0)
    rgb[m2] = np.array([0.10, 0.17, 0.06], dtype=np.float32)
    m3 = (h_above > 40.0) & (h_above <= 180.0)
    rgb[m3] = np.array([0.055, 0.115, 0.040], dtype=np.float32)
    m4 = (h_above > 180.0) & (h_above <= 420.0)
    rgb[m4] = np.array([0.035, 0.075, 0.032], dtype=np.float32)
    m5 = h_above > 420.0
    rgb[m5] = np.array([0.085, 0.105, 0.060], dtype=np.float32)

    gx, gy = np.meshgrid(xs, ys)
    dist_km = np.hypot(gx, gy) / 1000.0
    haze = np.clip((dist_km - 5.0) / 34.0, 0.0, 0.30)[:, :, None]
    haze_col = np.array([0.18, 0.28, 0.42], dtype=np.float32)[None, None, :]
    rgb = rgb * (1.0 - haze) + haze_col * haze

    return np.concatenate([rgb, np.ones((zs.shape[0], zs.shape[1], 1), dtype=np.float32)], axis=-1)


def compute_water_colors(water_mask: np.ndarray, xs: np.ndarray, ys: np.ndarray) -> np.ndarray:
    """Deep coastal blue-teal for ocean-connected paleo water (linear RGB)."""
    gx, gy = np.meshgrid(xs, ys)
    dist_km = np.hypot(gx, gy) / 1000.0
    haze = np.clip((dist_km - 6.0) / 36.0, 0.0, 0.28)[:, :, None]
    base = np.array([0.015, 0.085, 0.200], dtype=np.float32)[None, None, :]
    far = np.array([0.090, 0.190, 0.320], dtype=np.float32)[None, None, :]
    rgb = base * (1.0 - haze) + far * haze
    return np.concatenate([rgb, np.ones((water_mask.shape[0], water_mask.shape[1], 1), dtype=np.float32)], axis=-1)


def setup_world_and_sun(sun_az_deg: float = 142.0, sun_elev_deg: float = 26.0) -> None:
    scene = bpy.context.scene
    scene.view_settings.exposure = -1.15
    if scene.world is None:
        scene.world = bpy.data.worlds.new("PaleoSky")
    if scene.world.node_tree is None:
        scene.world.use_nodes = True
    nt = scene.world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new(type="ShaderNodeOutputWorld")
    bg = nt.nodes.new(type="ShaderNodeBackground")
    sky = nt.nodes.new(type="ShaderNodeTexSky")
    if hasattr(sky, "sky_type"):
        sky.sky_type = "PREETHAM"
    if hasattr(sky, "sun_elevation"):
        sky.sun_elevation = math.radians(sun_elev_deg)
    if hasattr(sky, "sun_rotation"):
        sky.sun_rotation = math.radians(sun_az_deg)
    bg.inputs["Strength"].default_value = 0.55
    nt.links.new(sky.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    sun = bpy.data.lights.new("RakingSun", type="SUN")
    sun.energy = 2.4
    sun.color = (1.0, 0.94, 0.84)
    sun_obj = bpy.data.objects.new("RakingSun", sun)
    dx = math.sin(math.radians(sun_az_deg)) * math.cos(math.radians(sun_elev_deg))
    dy = math.cos(math.radians(sun_az_deg)) * math.cos(math.radians(sun_elev_deg))
    dz = math.sin(math.radians(sun_elev_deg))
    sun_obj.rotation_euler = Vector((-dx, -dy, -dz)).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(sun_obj)


def create_camera(name: str, loc: tuple[float, float, float], target: tuple[float, float, float], fov_deg: float) -> bpy.types.Object:
    cd = bpy.data.cameras.new(name)
    cd.lens_unit = "FOV"
    cd.angle = math.radians(fov_deg)
    cd.clip_start = 2.0
    cd.clip_end = 80000.0
    co = bpy.data.objects.new(name, cd)
    co.location = Vector(loc)
    direction = Vector(target) - co.location
    co.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(co)
    return co


def project_points(
    cam_obj: bpy.types.Object,
    obs_name: str,
    obs_z: float,
    landmarks: list[dict[str, Any]],
    z_exag: float,
    pin_lift_m: float,
) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    scene = bpy.context.scene
    bpy.context.view_layer.update()
    projected = []

    for lm in landmarks:
        wp = Vector((lm["x_m"], lm["y_m"], lm["groundZM"] * z_exag + pin_lift_m))
        ndc = world_to_camera_view(scene, cam_obj, wp)
        in_front = ndc.z > 0.0
        u = float(ndc.x)
        v = 1.0 - float(ndc.y)

        clean_lm = {k: val for k, val in lm.items() if k not in ("x_m", "y_m")}
        clean_lm.update(
            {
                "u": round(u, 4),
                "v": round(v, 4),
                "inFrame": bool(in_front and 0.02 <= u <= 0.98 and 0.05 <= v <= 0.95),
            }
        )
        projected.append(clean_lm)

    obs_ndc = world_to_camera_view(scene, cam_obj, Vector((0.0, 0.0, obs_z * z_exag + pin_lift_m)))
    obs_proj = {
        "name": obs_name,
        "u": round(float(obs_ndc.x), 4),
        "v": round(1.0 - float(obs_ndc.y), 4),
        "inFrame": bool(obs_ndc.z > 0.0 and 0.02 <= obs_ndc.x <= 0.98 and 0.05 <= (1.0 - obs_ndc.y) <= 0.95),
    }
    return projected, obs_proj


def scenario_tag(sea_m: float) -> str:
    if abs(sea_m - round(sea_m)) < 1e-6:
        return f"{int(round(sea_m))}m"
    return f"{sea_m:g}m".replace(".", "p")


def process_spot(spot: dict[str, Any], cache_dir: Path, temp_dir: Path) -> dict[str, Any]:
    t0 = time.perf_counter()
    spot_id = spot["spotId"]
    obs = spot["observer"]
    spot_tmp_dir = temp_dir / spot_id
    spot_tmp_dir.mkdir(parents=True, exist_ok=True)

    dem_info = load_stitched_dem(
        obs["lat"], obs["lon"], int(spot["tileZoom"]), int(spot["tileRadius"]), cache_dir
    )
    dem_raw = dem_info["dem"]
    default_sea = float(spot["defaultSeaLevelM"])
    scenarios = [float(s) for s in spot.get("scenarios", [default_sea])]
    default_tag = scenario_tag(default_sea)

    obs_ground_z = sample_dem_xy(dem_info, 0.0, 0.0)
    obs_eye_z = obs_ground_z + float(obs["eyeOffsetM"])

    landmarks_los = [analyze_landmark_los(dem_info, obs["lat"], obs["lon"], obs_eye_z, lm) for lm in spot["landmarks"]]

    step = max(1, dem_raw.shape[0] // 420)
    dem_sub = dem_raw[::step, ::step]
    xs_sub = dem_info["x_coords"][::step]
    ys_sub = dem_info["y_coords"][::step]
    zs_true = np.where(np.isnan(dem_sub), -6.0, dem_sub).astype(np.float32)

    clear_scene()
    setup_world_and_sun(sun_az_deg=142.0, sun_elev_deg=26.0)

    mat_terrain = make_vertex_color_material("Mat_Terrain", roughness=0.88, specular=0.12)
    mat_water = make_vertex_color_material("Mat_PaleoWater", roughness=0.14, specular=0.55)

    scenario_objs: dict[str, tuple[bpy.types.Object, bpy.types.Object, float]] = {}
    for sea_m in scenarios:
        tag = scenario_tag(sea_m)
        water_full = compute_paleo_water(dem_raw, sea_m)
        water_sub = water_full[::step, ::step]
        w_pad = np.pad(water_sub, 1, mode="edge")
        water_vis = (
            w_pad[1:-1, 1:-1]
            | w_pad[:-2, 1:-1]
            | w_pad[2:, 1:-1]
            | w_pad[1:-1, :-2]
            | w_pad[1:-1, 2:]
        )
        water_zs_true = np.where(water_vis, sea_m, -18.0).astype(np.float32)
        t_cols = compute_terrain_colors(zs_true, sea_m, xs_sub, ys_sub)
        w_cols = compute_water_colors(water_vis, xs_sub, ys_sub)

        t_obj = build_grid_mesh(f"Terrain_{tag}", xs_sub, ys_sub, zs_true, t_cols, mat_terrain)
        w_obj = build_grid_mesh(f"PaleoWater_{tag}", xs_sub, ys_sub, water_zs_true, w_cols, mat_water)
        t_obj.hide_render = True
        w_obj.hide_render = True
        scenario_objs[tag] = (t_obj, w_obj, sea_m)

    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.image_settings.file_format = "PNG"
    if hasattr(scene.eevee, "taa_render_samples"):
        scene.eevee.taa_render_samples = 16

    # 1. Pure-terrain Eye-Level render (1440x600)
    ec = spot["eyeCamera"]
    az_rad = math.radians(ec["azimuthDeg"])
    pitch_rad = math.radians(ec["pitchDeg"])
    look_dist = 4000.0
    eye_target = (
        look_dist * math.sin(az_rad) * math.cos(pitch_rad),
        look_dist * math.cos(az_rad) * math.cos(pitch_rad),
        obs_eye_z + look_dist * math.sin(pitch_rad),
    )
    cam_eye = create_camera("Cam_Eye", (0.0, 0.0, obs_eye_z), eye_target, float(ec["fovDeg"]))
    scene.camera = cam_eye
    scene.render.resolution_x = 1440
    scene.render.resolution_y = 600
    for tag, (t_obj, w_obj, _sea_m) in scenario_objs.items():
        t_obj.hide_render = False
        w_obj.hide_render = False
        scene.render.filepath = str(spot_tmp_dir / f"eye-{tag}.png")
        bpy.ops.render.render(write_still=True)
        t_obj.hide_render = True
        w_obj.hide_render = True
    eye_proj, _ = project_points(cam_eye, obs["name"], obs_ground_z, landmarks_los, z_exag=1.0, pin_lift_m=30.0)

    # 2. Pure-terrain Low-Oblique Diorama render (1280x720, zero baked pins/beams)
    dc = spot["dioramaCamera"]
    z_exag = float(dc.get("zExag", 2.0))
    for t_obj, w_obj, _sea_m in scenario_objs.values():
        t_obj.scale = (1.0, 1.0, z_exag)
        w_obj.scale = (1.0, 1.0, z_exag)

    cam_dio = create_camera(
        "Cam_Diorama",
        (dc["offsetEastM"], dc["offsetNorthM"], dc["altitudeM"]),
        (dc["targetEastM"], dc["targetNorthM"], dc["targetZM"]),
        float(dc["fovDeg"]),
    )
    scene.camera = cam_dio
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    for tag, (t_obj, w_obj, _sea_m) in scenario_objs.items():
        t_obj.hide_render = False
        w_obj.hide_render = False
        scene.render.filepath = str(spot_tmp_dir / f"diorama-{tag}.png")
        bpy.ops.render.render(write_still=True)
        t_obj.hide_render = True
        w_obj.hide_render = True
    dio_proj, obs_dio_proj = project_points(cam_dio, obs["name"], obs_ground_z, landmarks_los, z_exag=z_exag, pin_lift_m=120.0)

    scenario_entries = []
    for tag, (_t_obj, _w_obj, sea_m) in scenario_objs.items():
        scenario_entries.append(
            {
                "tag": tag,
                "seaLevelM": sea_m,
                "label": "現在 (0m)" if abs(sea_m) < 1e-6 else f"仮想海面 +{sea_m:g}m",
                "eyeUrl": f"/maps/viewshed/{spot_id}/eye-{tag}.webp",
                "dioramaUrl": f"/maps/viewshed/{spot_id}/diorama-{tag}.webp",
            }
        )

    elapsed = round(time.perf_counter() - t0, 2)
    print(f"[{spot_id}] Rendered {len(scenario_entries) * 2} pure-terrain PNGs in {elapsed}s")

    return {
        "spotId": spot_id,
        "title": spot["title"],
        "subtitle": spot["subtitle"],
        "defaultScenarioTag": default_tag,
        "defaultSeaLevelM": default_sea,
        "observer": {
            "name": obs["name"],
            "lat": obs["lat"],
            "lon": obs["lon"],
            "eyeOffsetM": obs["eyeOffsetM"],
            "groundZM": round(obs_ground_z, 1),
            "eyeZM": round(obs_eye_z, 1),
            "dioramaProj": obs_dio_proj,
        },
        "eyeCamera": {
            "azimuthDeg": ec["azimuthDeg"],
            "pitchDeg": ec["pitchDeg"],
            "fovDeg": ec["fovDeg"],
            "aspectRatio": "1440 / 600",
        },
        "dioramaCamera": {
            "fovDeg": dc["fovDeg"],
            "zExag": z_exag,
            "aspectRatio": "1280 / 720",
        },
        "scenarios": scenario_entries,
        "eyeLandmarks": eye_proj,
        "dioramaLandmarks": dio_proj,
    }


def parse_args() -> argparse.Namespace:
    extra = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(description="Render pure-terrain viewsheds for ResoWorld.")
    parser.add_argument("--config", required=True, type=Path)
    parser.add_argument("--cache-dir", required=True, type=Path)
    parser.add_argument("--temp-dir", required=True, type=Path)
    parser.add_argument("--manifest-out", required=True, type=Path)
    parser.add_argument("--spot", default=None, type=str)
    return parser.parse_args(extra)


def main() -> None:
    args = parse_args()
    cfg = json.loads(args.config.read_text(encoding="utf-8"))

    existing_by_id: dict[str, Any] = {}
    if args.manifest_out.exists():
        try:
            prev = json.loads(args.manifest_out.read_text(encoding="utf-8"))
            existing_by_id = prev.get("spotsById", {})
        except Exception:
            existing_by_id = {}

    spots_by_id: dict[str, Any] = dict(existing_by_id)
    spot_order: list[str] = []

    for spot in cfg["spots"]:
        sid = spot["spotId"]
        spot_order.append(sid)
        if args.spot and sid != args.spot:
            continue
        rendered = process_spot(spot, args.cache_dir, args.temp_dir)
        if sid in existing_by_id and "paleoConcept" in existing_by_id[sid]:
            rendered["paleoConcept"] = existing_by_id[sid]["paleoConcept"]
        spots_by_id[sid] = rendered

    # Keep only configured spots in spotOrder/spotsById to preserve SSOT with viewshed-config.json
    filtered_spots_by_id = {sid: spots_by_id[sid] for sid in spot_order if sid in spots_by_id}

    manifest = {
        "schemaVersion": int(cfg.get("schemaVersion", 1)),
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "source": "国土地理院 数値標高モデル DEM10B（z12 標高タイル）",
        "sourceUrl": "https://maps.gsi.go.jp/development/ichiran.html#dem",
        "warning": "仮想海面上昇（0m / +5m）による地形表現であり、特定時代の正確な歴史的海岸線の復元ではありません。古代視界（見通し構造）の直感的な把握を目的としています。",
        "spotOrder": list(filtered_spots_by_id.keys()),
        "spotsById": filtered_spots_by_id,
    }

    args.manifest_out.parent.mkdir(parents=True, exist_ok=True)
    args.manifest_out.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Manifest written -> {args.manifest_out}")


if __name__ == "__main__":
    main()
