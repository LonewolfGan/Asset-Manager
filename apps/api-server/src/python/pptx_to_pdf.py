#!/usr/bin/env python3
"""
High-Fidelity PPTX to PDF Conversion Engine.
Invokes LibreOffice Impress with isolated UserInstallation profile and dedicated
impress_pdf_Export filter, extracting slide telemetry and outputting vector PDF.
"""

import sys
import os
import json
import zipfile
import argparse
import subprocess
import tempfile
import xml.etree.ElementTree as ET


def inspect_pptx_metadata(pptx_path: str) -> dict:
    """
    Inspects PPTX container for slide count and presentation title.
    """
    metadata = {
        "slideCount": 1,
        "title": os.path.splitext(os.path.basename(pptx_path))[0],
    }

    if not zipfile.is_zipfile(pptx_path):
        return metadata

    try:
        with zipfile.ZipFile(pptx_path, "r") as zf:
            slide_entries = [
                name for name in zf.namelist()
                if name.startswith("ppt/slides/slide") and name.endswith(".xml")
            ]
            if slide_entries:
                metadata["slideCount"] = len(slide_entries)

            # Try to extract title from slide 1
            if "ppt/slides/slide1.xml" in zf.namelist():
                slide1_xml = zf.read("ppt/slides/slide1.xml").decode("utf-8", errors="ignore")
                root = ET.fromstring(slide1_xml)
                for t in root.findall(".//{*}t"):
                    text = (t.text or "").strip()
                    if text:
                        metadata["title"] = text[:100]
                        break
    except Exception:
        pass

    return metadata


def convert_pptx_to_pdf(input_path: str, output_path: str) -> dict:
    """
    Converts PPTX or PPT to vector PDF using LibreOffice headless.
    """
    if not os.path.exists(input_path):
        raise FileNotFoundError(f"Input file not found: {input_path}")

    metadata = inspect_pptx_metadata(input_path)
    output_dir = os.path.dirname(os.path.abspath(output_path))
    os.makedirs(output_dir, exist_ok=True)

    with tempfile.TemporaryDirectory() as profile_dir:
        env = os.environ.copy()
        # Strip proxies to prevent SSRF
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
            output_dir,
            input_path,
        ]

        result = subprocess.run(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            timeout=60,
            env=env,
        )

        base_name = os.path.splitext(os.path.basename(input_path))[0]
        lo_output_pdf = os.path.join(output_dir, f"{base_name}.pdf")

        if not os.path.exists(lo_output_pdf):
            err_msg = result.stderr.strip() or result.stdout.strip() or "Presentation engine failed to produce PDF"
            raise RuntimeError(f"Engine conversion error: {err_msg}")

        if os.path.abspath(lo_output_pdf) != os.path.abspath(output_path):
            os.replace(lo_output_pdf, output_path)

    metadata["convertedSize"] = os.path.getsize(output_path)
    return metadata


def main():
    parser = argparse.ArgumentParser(description="Convert PPTX to PDF using LibreOffice Impress.")
    parser.add_argument("input", help="Path to input .pptx or .ppt file")
    parser.add_argument("output", help="Path to output .pdf file")
    args = parser.parse_args()

    try:
        meta = convert_pptx_to_pdf(args.input, args.output)
        print(json.dumps(meta))
    except Exception as e:
        sys.stderr.write(f"Error: {e}\n")
        sys.exit(1)


if __name__ == "__main__":
    main()
