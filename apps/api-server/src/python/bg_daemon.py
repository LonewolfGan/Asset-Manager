#!/usr/bin/env python3
"""
High-performance in-memory hybrid background remover daemon.
Uses single-worker sequential HTTPServer + tuned ONNX SessionOptions.
Supports:
  - 'logo': Instant vector/logo solid color keyer (10-20ms)
  - 'photo': Resident rembg ONNX neural network
  - 'auto': Smart border variance analysis to pick the optimal method
"""
import sys
import os
import io
import time
import json
import urllib.parse
from http.server import HTTPServer, BaseHTTPRequestHandler

try:
    from rembg import remove, new_session
    import onnxruntime as ort
    from PIL import Image
    import numpy as np
except ImportError as exc:
    sys.stderr.write(f"[bg_daemon] Import error: {exc}\n")
    sys.exit(1)

MODEL_NAME = os.environ.get("REMBG_MODEL", "isnet-general-use")
PORT = int(os.environ.get("REMBG_DAEMON_PORT", 5005))
HOST = os.environ.get("REMBG_DAEMON_HOST", "127.0.0.1")

# Optimal ONNX CPU settings: avoid over-subscription across physical cores
sess_opts = ort.SessionOptions()
cpu_threads = min(8, max(2, os.cpu_count() or 4))
sess_opts.intra_op_num_threads = cpu_threads
sess_opts.inter_op_num_threads = 1
sess_opts.execution_mode = ort.ExecutionMode.ORT_SEQUENTIAL
sess_opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL

print(f"[bg_daemon] Pre-loading model '{MODEL_NAME}' into RAM (threads={cpu_threads})...", flush=True)
SESSION = new_session(MODEL_NAME, sess_opts)

# Warmup JIT compiler and ONNX session graph
dummy = Image.new("RGB", (64, 64), (255, 0, 0))
buf = io.BytesIO()
dummy.save(buf, format="PNG")
remove(buf.getvalue(), session=SESSION)
print(f"[bg_daemon] Model '{MODEL_NAME}' resident in RAM and fully warmed up.", flush=True)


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


class RembgHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/health":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(b"{\"status\":\"ready\"}\n")
        else:
            self.send_response(404)
            self.end_headers()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/remove":
            t0 = time.time()
            try:
                content_length = int(self.headers.get("Content-Length", 0))
                if content_length <= 0:
                    self.send_response(400)
                    self.send_header("Content-Type", "application/json")
                    self.end_headers()
                    self.wfile.write(b"{\"error\":\"Empty request body\"}\n")
                    return

                # Determine removal mode from query or headers
                qs = urllib.parse.parse_qs(parsed.query)
                mode = qs.get("mode", [self.headers.get("X-Mode", "auto")])[0].lower()
                if mode not in ("auto", "logo", "photo"):
                    mode = "auto"

                input_bytes = self.rfile.read(content_length)
                t_read = time.time()

                final_bytes = None
                method_used = "photo"

                # 1. Try solid/logo removal if mode is auto or logo
                if mode in ("auto", "logo"):
                    try:
                        pil_input = Image.open(io.BytesIO(input_bytes))
                        force = (mode == "logo")
                        solid_img, var = remove_solid_background(pil_input, force=force)
                        if solid_img is not None:
                            out_buf = io.BytesIO()
                            solid_img.save(out_buf, format="PNG", optimize=True)
                            final_bytes = out_buf.getvalue()
                            method_used = "solid"
                    except Exception as solid_err:
                        # Fallback to photographic rembg if solid parsing encountered an issue
                        print(f"[bg_daemon] Solid keying error: {solid_err}", flush=True)

                # 2. Photographic AI removal via rembg
                if final_bytes is None:
                    try:
                        result_bytes = remove(
                            input_bytes,
                            session=SESSION,
                            alpha_matting=True,
                            alpha_matting_foreground_threshold=240,
                            alpha_matting_background_threshold=20,
                            alpha_matting_erode_size=2,
                        )
                    except Exception:
                        result_bytes = remove(input_bytes, session=SESSION)

                    pil_img = Image.open(io.BytesIO(result_bytes)).convert("RGBA")
                    clean_img = defringe_rgba(pil_img)
                    out_buf = io.BytesIO()
                    clean_img.save(out_buf, format="PNG", optimize=True)
                    final_bytes = out_buf.getvalue()

                t_done = time.time()

                self.send_response(200)
                self.send_header("Content-Type", "image/png")
                self.send_header("Content-Length", str(len(final_bytes)))
                self.send_header("X-Removal-Method", method_used)
                self.end_headers()
                self.wfile.write(final_bytes)

                total_time = t_done - t0
                process_time = t_done - t_read
                print(f"[bg_daemon] Mode: {mode} ({method_used}) | {len(input_bytes)}B -> {len(final_bytes)}B ({process_time:.3f}s)", flush=True)
            except Exception as e:
                self.send_response(500)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                err_dict = {"error": str(e)}
                self.wfile.write((json.dumps(err_dict) + "\n").encode("utf-8"))
        else:
            self.send_response(404)
            self.end_headers()

    def log_message(self, format, *args):
        pass


def main():
    server = HTTPServer((HOST, PORT), RembgHandler)
    print(f"[bg_daemon] Listening on http://{HOST}:{PORT}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
