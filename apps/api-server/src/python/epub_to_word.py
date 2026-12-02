#!/usr/bin/env python3
"""
High-Fidelity EPUB to DOCX (Word) Conversion Engine.
Parses IDPF EPUB OCF container, extracts linear reading order from <spine>,
merges XHTML chapters into a styled semantic HTML5 document, and compiles
it into a native Microsoft Word (.docx) document via LibreOffice headless.
"""

import sys
import os
import io
import re
import html
import json
import base64
import shutil
import zipfile
import argparse
import subprocess
import urllib.parse
import xml.etree.ElementTree as ET

MAX_ZIP_ENTRY_BYTES = 50 * 1024 * 1024
MAX_ZIP_TOTAL_BYTES = 100 * 1024 * 1024


def safe_zip_read(zf: zipfile.ZipFile, member: str, tracker: list[int]) -> bytes:
    info = zf.getinfo(member)
    if info.file_size > MAX_ZIP_ENTRY_BYTES:
        raise ValueError(f"EPUB entry exceeds size cap: {member}")
    tracker[0] += info.file_size
    if tracker[0] > MAX_ZIP_TOTAL_BYTES:
        raise ValueError("EPUB uncompressed size exceeds safety limit")
    return zf.read(member)


def sanitize_chapter_html(raw: str) -> str:
    cleaned = re.sub(r"<(script|iframe|frame|object|embed|applet|base|meta|link)\b[^>]*>[\s\S]*?</\1>", "", raw, flags=re.IGNORECASE)
    cleaned = re.sub(r"<(iframe|frame|object|embed|applet|base|meta|link)\b[^>]*/?>", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s+on[a-z]+\s*=\s*(?:\"[^\"]*\"|'[^']*'|[^\s>]+)", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"((?:src|href)\s*=\s*[\"'])\s*(?:javascript:|vbscript:|file:)[^\"']*", r"\1#", cleaned, flags=re.IGNORECASE)
    return cleaned


def prepare_hardened_profile(profile_dir: str) -> None:
    user_dir = os.path.join(profile_dir, "user")
    os.makedirs(user_dir, exist_ok=True)
    xcu = """<?xml version="1.0" encoding="UTF-8"?>
<oor:items xmlns:oor="http://openoffice.org/2001/registry" xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <item oor:path="/org.openoffice.Office.Common/Security/Scripting">
    <prop oor:name="MacroSecurityLevel" oor:type="xs:int"><value>3</value></prop>
    <prop oor:name="ExecutePlugins" oor:type="xs:boolean"><value>false</value></prop>
    <prop oor:name="Warning" oor:type="xs:boolean"><value>false</value></prop>
    <prop oor:name="Confirmation" oor:type="xs:boolean"><value>false</value></prop>
  </item>
  <item oor:path="/org.openoffice.Office.Java">
    <prop oor:name="Enable" oor:type="xs:boolean"><value>false</value></prop>
  </item>
  <item oor:path="/org.openoffice.Office.Common/Misc">
    <prop oor:name="UseLocking" oor:type="xs:boolean"><value>false</value></prop>
  </item>
</oor:items>"""
    with open(os.path.join(user_dir, "registrymodifications.xcu"), "w", encoding="utf-8") as f:
        f.write(xcu)


def extract_epub_spine_and_content(epub_path: str) -> tuple[str, str, str]:
    """
    Extracts book title, author, and merged HTML content from the EPUB container.
    """
    bytes_tracker = [0]
    with zipfile.ZipFile(epub_path, "r") as zf:
        # 1. Parse META-INF/container.xml to find OPF path
        try:
            container_xml = safe_zip_read(zf, "META-INF/container.xml", bytes_tracker).decode("utf-8", errors="ignore")
            c_root = ET.fromstring(container_xml)
            rootfile = c_root.find(".//{*}rootfile")
            if rootfile is None or "full-path" not in rootfile.attrib:
                raise ValueError("No rootfile full-path found in META-INF/container.xml")
            opf_path = rootfile.attrib["full-path"]
        except Exception as e:
            raise ValueError(f"Corrupt or invalid EPUB container: {str(e)}")

        opf_dir = os.path.dirname(opf_path)

        # 2. Parse OPF package file
        try:
            opf_xml = safe_zip_read(zf, opf_path, bytes_tracker).decode("utf-8", errors="ignore")
            opf_root = ET.fromstring(opf_xml)
        except Exception as e:
            raise ValueError(f"Failed to parse EPUB OPF package: {str(e)}")

        title_elem = opf_root.find(".//{*}title")
        book_title = (title_elem.text if title_elem is not None and title_elem.text else "Document").strip()

        creator_elem = opf_root.find(".//{*}creator")
        book_author = (creator_elem.text if creator_elem is not None and creator_elem.text else "").strip()

        # 3. Extract Manifest (id -> href, media-type)
        manifest = {}
        images_data = {}
        for item in opf_root.findall(".//{*}item"):
            item_id = item.attrib.get("id")
            href = item.attrib.get("href")
            media_type = item.attrib.get("media-type", "")
            if item_id and href:
                manifest[item_id] = href
                if media_type.startswith("image/"):
                    img_full_path = os.path.join(opf_dir, href) if opf_dir else href
                    try:
                        img_bytes = safe_zip_read(zf, img_full_path, bytes_tracker)
                        b64 = base64.b64encode(img_bytes).decode("ascii")
                        data_uri = f"data:{media_type};base64,{b64}"
                        images_data[href] = data_uri
                        images_data[os.path.basename(href)] = data_uri
                    except Exception:
                        pass

        # 4. Extract Spine in exact reading order
        spine_items = []
        for itemref in opf_root.findall(".//{*}itemref"):
            item_id = itemref.attrib.get("idref")
            if item_id in manifest:
                spine_items.append(manifest[item_id])

        if not spine_items:
            # Fallback: scan manifest for html/xhtml items
            for item in opf_root.findall(".//{*}item"):
                href = item.attrib.get("href", "")
                if href.endswith((".xhtml", ".html", ".htm")):
                    spine_items.append(href)

        if not spine_items:
            raise ValueError("EPUB document contains no readable chapters in spine")

        # 5. Extract and merge chapters
        chapters = []
        for href in spine_items:
            norm_href = urllib.parse.unquote(href)
            full_path = os.path.join(opf_dir, norm_href) if opf_dir else norm_href
            raw_bytes = None
            try:
                raw_bytes = safe_zip_read(zf, full_path, bytes_tracker)
            except KeyError:
                try:
                    raw_bytes = safe_zip_read(zf, norm_href, bytes_tracker)
                except KeyError:
                    continue

            raw_chapter = raw_bytes.decode("utf-8", errors="ignore")

            # Extract body content
            if "<body" in raw_chapter and "</body>" in raw_chapter:
                body_start = raw_chapter.find("<body")
                body_tag_end = raw_chapter.find(">", body_start) + 1
                body_end = raw_chapter.rfind("</body>")
                chapter_html = raw_chapter[body_tag_end:body_end].strip()
            else:
                chapter_html = raw_chapter.strip()

            # Inline embedded images if available
            for img_name, data_uri in images_data.items():
                if img_name in chapter_html:
                    chapter_html = chapter_html.replace(f'"{img_name}"', f'"{data_uri}"')
                    chapter_html = chapter_html.replace(f"'{img_name}'", f"'{data_uri}'")

            chapters.append(sanitize_chapter_html(chapter_html))

        if not chapters:
            raise ValueError("EPUB document contains no readable chapters in spine")

    # 6. Build unified HTML document
    safe_title = html.escape(book_title)
    body_content = '<div style="page-break-after: always; margin-bottom: 2em;"></div>'.join(chapters)
    full_html = f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8"/>
<title>{safe_title}</title>
<style>
body {{
  font-family: Calibri, 'Segoe UI', Arial, sans-serif;
  font-size: 11pt;
  line-height: 1.5;
  color: #1a1a1a;
  margin: 2.5cm;
}}
h1, h2, h3, h4, h5, h6 {{
  font-family: Calibri, 'Segoe UI', Arial, sans-serif;
  color: #1e3a8a;
  margin-top: 1.5em;
  margin-bottom: 0.5em;
  page-break-after: avoid;
}}
h1 {{ font-size: 20pt; }}
h2 {{ font-size: 16pt; }}
h3 {{ font-size: 13pt; }}
p {{
  margin-top: 0;
  margin-bottom: 1em;
  text-align: justify;
}}
table {{
  border-collapse: collapse;
  width: 100%;
  margin: 1em 0;
}}
th, td {{
  border: 1px solid #d1d5db;
  padding: 6px 10px;
  text-align: left;
}}
img {{
  max-width: 100%;
  height: auto;
}}
</style>
</head>
<body>
{body_content}
</body>
</html>"""

    return book_title, book_author, full_html


def convert_epub_to_word(epub_path: str, output_path: str, title: str = None, author: str = None) -> dict:
    if not os.path.exists(epub_path):
        raise FileNotFoundError(f"Input EPUB file not found: {epub_path}")

    book_title, book_author, full_html = extract_epub_spine_and_content(epub_path)
    final_title = title or book_title
    final_author = author or book_author

    workdir = os.path.dirname(output_path) or "/tmp"
    temp_html_path = os.path.join(workdir, f"merged_{os.getpid()}.html")
    profile_dir = os.path.join(workdir, f"lo_profile_{os.getpid()}")
    prepare_hardened_profile(profile_dir)

    with open(temp_html_path, "w", encoding="utf-8") as f:
        f.write(full_html)

    soffice_bin = os.environ.get("LIBREOFFICE_PATH") or os.environ.get("SOFFICE_PATH") or "soffice"

    # Hardened LibreOffice HTML -> DOCX conversion (macros & Java disabled)
    cmd = [
        soffice_bin,
        "--headless",
        "--invisible",
        "--nologo",
        "--nodefault",
        "--nofirststartwizard",
        "--norestore",
        "--nolockcheck",
        f"-env:UserInstallation=file://{profile_dir}",
        "--convert-to",
        "docx:MS Word 2007 XML",
        temp_html_path,
        "--outdir",
        workdir,
    ]

    env = dict(os.environ)
    for k in ["http_proxy", "https_proxy", "all_proxy", "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY"]:
        env.pop(k, None)
    env["NO_PROXY"] = "*"
    env["SAL_NO_EXT_HELP"] = "1"

    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120, env=env)
        if proc.returncode != 0:
            raise RuntimeError(f"Conversion engine failed: {proc.stderr or proc.stdout}")

        generated_docx = os.path.join(workdir, f"merged_{os.getpid()}.docx")
        if not os.path.exists(generated_docx):
            raise FileNotFoundError(f"Expected output DOCX was not created: {generated_docx}")

        # Rename to target output_path
        if os.path.exists(output_path):
            os.remove(output_path)
        os.rename(generated_docx, output_path)

    finally:
        if os.path.exists(temp_html_path):
            try:
                os.remove(temp_html_path)
            except OSError:
                pass
        if os.path.exists(profile_dir):
            shutil.rmtree(profile_dir, ignore_errors=True)

    return {
        "title": final_title,
        "author": final_author,
        "size": os.path.getsize(output_path),
    }


def main():
    parser = argparse.ArgumentParser(description="Convert EPUB to DOCX with spine extraction and OpenXML")
    parser.add_argument("--input", "-i", required=True, help="Input EPUB file path")
    parser.add_argument("--output", "-o", required=True, help="Output DOCX file path")
    parser.add_argument("--title", "-t", default=None, help="Optional book title override")
    parser.add_argument("--author", "-a", default=None, help="Optional book author override")

    args = parser.parse_args()

    try:
        result = convert_epub_to_word(args.input, args.output, args.title, args.author)
        print(json.dumps(result))
        sys.exit(0)
    except Exception as err:
        sys.stderr.write(f"Conversion error: {str(err)}\n")
        sys.exit(2)


if __name__ == "__main__":
    main()
