#!/usr/bin/env python3
"""
High-Fidelity EPUB to PDF Conversion Engine using PyMuPDF (MuPDF 2.0).
Extracts EPUB chapters, reflows typographic layout into vector PDF,
transfers book metadata, and compresses output streams.
"""

import sys
import os
import json
import argparse

try:
    import pymupdf
except ImportError:
    try:
        import fitz as pymupdf
    except ImportError:
        sys.stderr.write("Error: PyMuPDF (pymupdf/fitz) is not installed.\n")
        sys.exit(1)


def convert_epub_to_pdf(input_path: str, output_path: str, title: str = None, author: str = None) -> dict:
    if not os.path.exists(input_path):
        raise FileNotFoundError(f"Input EPUB file not found: {input_path}")

    # Open EPUB document
    try:
        doc = pymupdf.open(input_path)
    except Exception as e:
        raise ValueError(f"Failed to open EPUB document: {str(e)}")

    if len(doc) == 0:
        doc.close()
        raise ValueError("EPUB document contains no readable pages or chapters")

    # Extract source metadata
    source_meta = doc.metadata or {}
    book_title = title or source_meta.get("title") or ""
    book_author = author or source_meta.get("author") or ""

    # Convert EPUB to PDF byte stream
    try:
        pdf_bytes = doc.convert_to_pdf()
    except Exception as e:
        doc.close()
        raise RuntimeError(f"PyMuPDF failed to convert EPUB to PDF: {str(e)}")
    finally:
        doc.close()

    if not pdf_bytes or len(pdf_bytes) < 4:
        raise RuntimeError("Generated PDF stream is empty or corrupt")

    # Open PDF document to apply metadata & optimization
    pdf_doc = pymupdf.open("pdf", pdf_bytes)
    page_count = len(pdf_doc)

    pdf_doc.set_metadata({
        "title": book_title,
        "author": book_author,
        "creator": "EverydayTools High-Fidelity Engine",
        "producer": "PyMuPDF 2.0",
    })

    # Save with garbage collection & deflation
    try:
        optimized_bytes = pdf_doc.tobytes(garbage=4, deflate=True)
        with open(output_path, "wb") as out_file:
            out_file.write(optimized_bytes)
    finally:
        pdf_doc.close()

    return {
        "pageCount": page_count,
        "title": book_title,
        "author": book_author,
    }


def main():
    parser = argparse.ArgumentParser(description="Convert EPUB to PDF with PyMuPDF")
    parser.add_argument("--input", "-i", required=True, help="Input EPUB file path")
    parser.add_argument("--output", "-o", required=True, help="Output PDF file path")
    parser.add_argument("--title", "-t", default=None, help="Optional book title override")
    parser.add_argument("--author", "-a", default=None, help="Optional book author override")

    args = parser.parse_args()

    try:
        result = convert_epub_to_pdf(args.input, args.output, args.title, args.author)
        # Output JSON result to stdout for process parsing
        print(json.dumps(result))
        sys.exit(0)
    except Exception as err:
        sys.stderr.write(f"Conversion error: {str(err)}\n")
        sys.exit(2)


if __name__ == "__main__":
    main()
