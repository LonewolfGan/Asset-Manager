#!/usr/bin/env python3
"""
Hybrid background remover for EverydayTools API server.
Supports:
  - 'logo': Fast anti-aliased color keying for logos, text banners, flat graphics
  - 'photo': Neural network salient object detection (rembg / IS-Net)
  - 'auto': Automatically analyzes image borders to select the optimal method

Usage:
  python bg_remove.py --input /path/to/img.jpg --output /path/to/res.png [--mode auto|logo|photo]
"""
import sys
import argparse
import io
import numpy as np
from PIL import Image


def remove_solid_background(image, tolerance=18.0, feather=28.0, force=False):
    """
    Detects and removes flat/solid backgrounds using vector distance and edge decontamination.
    Returns (Image, variance) or (None, variance) if not a solid background.
    """
    img_np = np.array(image.convert("RGB"), dtype=np.float32)
    h, w, _ = img_np.shape

    if h < 2 or w < 2:
        return None, 999.0

    patch_size = min(3, max(1, w // 2), max(1, h // 2))
    corners = [
        img_np[0:patch_size, 0:patch_size],
        img_np[0:patch_size, w - patch_size:w],
        img_np[h - patch_size:h, 0:patch_size],
        img_np[h - patch_size:h, w - patch_size:w],
    ]
    border_samples = [c.reshape(-1, 3) for c in corners]
    border_samples.append(img_np[0, ::max(1, w // 20)].reshape(-1, 3))
    border_samples.append(img_np[h - 1, ::max(1, w // 20)].reshape(-1, 3))
    border_samples.append(img_np[::max(1, h // 20), 0].reshape(-1, 3))
    border_samples.append(img_np[::max(1, h // 20), w - 1].reshape(-1, 3))
    samples = np.vstack(border_samples)

    bg_color = np.mean(samples, axis=0)
    dists_from_mean = np.linalg.norm(samples - bg_color, axis=1)
    variance = float(np.std(dists_from_mean))

    if not force and variance > 18.0:
        return None, variance

    diff = img_np - bg_color
    dist = np.linalg.norm(diff, axis=2)

    alpha = np.ones((h, w), dtype=np.float32)
    alpha[dist <= tolerance] = 0.0

    feather_mask = (dist > tolerance) & (dist < tolerance + feather)
    if np.any(feather_mask):
        k = (dist[feather_mask] - tolerance) / feather
        alpha[feather_mask] = k

    clean_rgb = img_np.copy()
    edge_mask = (alpha > 0.0) & (alpha < 1.0)
    if np.any(edge_mask):
        a = alpha[edge_mask, np.newaxis]
        clean_rgb[edge_mask] = np.clip((clean_rgb[edge_mask] - (1.0 - a) * bg_color) / a, 0, 255)

    rgba = np.dstack((clean_rgb, alpha * 255.0)).astype(np.uint8)
    return Image.fromarray(rgba, "RGBA"), variance


def defringe_rgba(image):
    """
    Removes edge color fringing/halo from semi-transparent boundaries
    by decontaminating RGB channels against alpha bleed.
    """
    try:
        img_np = np.array(image, dtype=np.float32)
        if img_np.ndim != 3 or img_np.shape[2] != 4:
            return image

        rgb = img_np[:, :, :3]
        alpha = img_np[:, :, 3] / 255.0

        edge_mask = (alpha > 0.05) & (alpha < 0.95)
        if np.any(edge_mask):
            alpha_denom = np.maximum(alpha[..., np.newaxis], 0.1)
            rgb = np.where(edge_mask[..., np.newaxis], np.clip(rgb / alpha_denom, 0, 255), rgb)

        clean_np = np.dstack((rgb, img_np[:, :, 3])).astype(np.uint8)
        return Image.fromarray(clean_np, "RGBA")
    except Exception:
        return image


def main() -> None:
    parser = argparse.ArgumentParser(description="Hybrid image background remover")
    parser.add_argument("--input", required=True, help="Input image path")
    parser.add_argument("--output", required=True, help="Output PNG path (transparent)")
    parser.add_argument("--mode", default="auto", choices=["auto", "logo", "photo"], help="Removal mode")
    parser.add_argument("--model", default="isnet-general-use", help="rembg model")
    args = parser.parse_args()

    try:
        pil_img = Image.open(args.input)
    except Exception as exc:
        sys.stderr.write(f"[bg_remove] Error opening image: {exc}\n")
        sys.exit(1)

    # 1. Try Solid/Logo background keyer if mode is auto or logo
    if args.mode in ("auto", "logo"):
        force = (args.mode == "logo")
        result_img, var = remove_solid_background(pil_img, force=force)
        if result_img is not None:
            result_img.save(args.output, format="PNG", optimize=True)
            return

    # 2. Photographic mode via rembg
    try:
        from rembg import remove, new_session
    except ImportError as exc:
        sys.stderr.write(f"[bg_remove] rembg import error: {exc}\n")
        sys.exit(1)

    try:
        session = new_session(args.model)
        buf = io.BytesIO()
        pil_img.save(buf, format="PNG")
        input_bytes = buf.getvalue()

        try:
            result_bytes = remove(
                input_bytes,
                session=session,
                alpha_matting=True,
                alpha_matting_foreground_threshold=240,
                alpha_matting_background_threshold=20,
                alpha_matting_erode_size=2,  # Conservative erosion to avoid destroying text/edges
            )
        except Exception:
            result_bytes = remove(input_bytes, session=session)

        res_img = Image.open(io.BytesIO(result_bytes)).convert("RGBA")
        clean_img = defringe_rgba(res_img)
        clean_img.save(args.output, format="PNG", optimize=True)

    except Exception as exc:
        sys.stderr.write(f"[bg_remove] rembg error: {exc}\n")
        sys.exit(1)


if __name__ == "__main__":
    main()
