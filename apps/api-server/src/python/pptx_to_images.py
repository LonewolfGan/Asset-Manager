#!/usr/bin/env python3
"""
High-Fidelity PPTX to Images Conversion Engine.
Converts PowerPoint presentations into high-resolution slide images (PNG/JPEG)
using LibreOffice Impress and PyMuPDF, packaging results in an ordered ZIP archive.
"""

import sys
import os
import json
import zipfile
import argparse
import subprocess
import tempfile
import pymupdf


def convert_pptx_to_images(
    input_path: str,
    output_zip_path: str,
    img_format: str = "png",
    dpi: int = 150
) -> dict:
    """
    Renders slides from PPTX/PPT to images and packages them into a ZIP archive.
    """
    if not os.path.exists(input_path):
        raise FileNotFoundError(f"Input file not found: {input_path}")

    img_format = img_format.lower()
    if img_format in ["jpg", "jpeg"]:
        target_ext = "jpg"
        save_format = "jpeg"
    else:
        target_ext = "png"
        save_format = "png"

    dpi = max(72, min(300, int(dpi)))

    output_dir = os.path.dirname(os.path.abspath(output_zip_path))
    os.makedirs(output_dir, exist_ok=True)

    with tempfile.TemporaryDirectory() as temp_work_dir:
        profile_dir = os.path.join(temp_work_dir, "profile")
        os.makedirs(profile_dir, exist_ok=True)

        env = os.environ.copy()
        for key in ["http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "all_proxy"]:
            env.pop(key, None)

        cmd = [
            "libreoffice",
            "--headless",
            "--nodefault",
            "--nofirststartwizard",
            "--nolockcheck",
            f"-env:UserInstallation=file://{profile_dir}",
            "--convert-to",
            "pdf:impress_pdf_Export",
            "--outdir",
            temp_work_dir,
            input_path,
        ]

        result = subprocess.run(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            timeout=90,
            env=env,
        )

        base_name = os.path.splitext(os.path.basename(input_path))[0]
        intermediate_pdf = os.path.join(temp_work_dir, f"{base_name}.pdf")

        if not os.path.exists(intermediate_pdf):
            err_msg = result.stderr.strip() or result.stdout.strip() or "Presentation engine failed to produce intermediate document"
            raise RuntimeError(f"Engine conversion error: {err_msg}")

        with pymupdf.open(intermediate_pdf) as doc:
            total_slides = len(doc)
            if total_slides == 0:
                raise RuntimeError("Engine produced an empty presentation document without slides")

            with zipfile.ZipFile(output_zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
                for idx, page in enumerate(doc):
                    pix = page.get_pixmap(dpi=dpi)
                    img_bytes = pix.tobytes(save_format)
                    slide_filename = f"slide_{idx + 1:02d}.{target_ext}"
                    zf.writestr(slide_filename, img_bytes)

    return {
        "slideCount": total_slides,
        "format": target_ext,
        "dpi": dpi,
        "convertedSize": os.path.getsize(output_zip_path),
    }


def main():
    parser = argparse.ArgumentParser(description="Convert PPTX slides to PNG/JPEG image ZIP archive.")
    parser.add_argument("input", help="Path to input .pptx or .ppt file")
    parser.add_argument("output", help="Path to output .zip file")
    parser.add_argument("--format", default="png", choices=["png", "jpg", "jpeg"], help="Target image format")
    parser.add_argument("--dpi", type=int, default=150, help="Image resolution DPI (72-300)")
    args = parser.parse_args()

    try:
        meta = convert_pptx_to_images(args.input, args.output, args.format, args.dpi)
        print(json.dumps(meta))
    except Exception as e:
        sys.stderr.write(f"Error: {e}\n")
        sys.exit(1)


if __name__ == "__main__":
    main()
