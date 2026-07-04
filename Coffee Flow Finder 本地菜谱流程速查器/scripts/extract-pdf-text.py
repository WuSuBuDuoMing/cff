#!/usr/bin/env python3
"""
PDF 文本提取脚本
================
扫描 /pdfs 目录下所有 PDF 文件，提取每页文本，输出到 /extracted/raw-pages.json。

用法：
    python scripts/extract-pdf-text.py

输出：
    /extracted/raw-pages.json
    每条记录：{ pdf: 文件名, page: 页码, text: 页面文本, needsOCR: bool }

依赖：
    pip install PyMuPDF
"""

import os
import json
import sys
from pathlib import Path
from datetime import datetime


def extract_pdf_text(pdf_path):
    """提取单个 PDF 的每页文本"""
    try:
        import fitz  # PyMuPDF
    except ImportError:
        print("错误：需要安装 PyMuPDF 库")
        print("请运行：pip install PyMuPDF")
        sys.exit(1)

    doc = fitz.open(pdf_path)
    pages = []
    filename = os.path.basename(pdf_path)

    for page_num in range(len(doc)):
        page = doc[page_num]
        text = page.get_text("text")
        needs_ocr = len(text.strip()) == 0

        pages.append({
            "pdf": filename,
            "page": page_num + 1,
            "text": text.strip(),
            "needsOCR": needs_ocr
        })

    doc.close()
    return pages


def scan_pdfs_directory(pdfs_dir):
    """扫描 pdfs 目录，提取所有 PDF 文本"""
    all_pages = []
    pdf_dir = Path(pdfs_dir)
    errors = []

    if not pdf_dir.exists():
        print(f"错误：目录不存在 → {pdf_dir}")
        print("请先创建 pdfs 目录并放入 PDF 文件")
        return all_pages, errors

    pdf_files = sorted(pdf_dir.glob("*.pdf"))

    if not pdf_files:
        print(f"警告：{pdf_dir} 中没有找到 PDF 文件")
        return all_pages, errors

    print(f"找到 {len(pdf_files)} 个 PDF 文件\n")

    for i, pdf_file in enumerate(pdf_files, 1):
        print(f"[{i}/{len(pdf_files)}] 处理中：{pdf_file.name} ...")
        try:
            pages = extract_pdf_text(str(pdf_file))
            all_pages.extend(pages)
            ocr_count = sum(1 for p in pages if p["needsOCR"])
            print(f"  ✓ 提取 {len(pages)} 页文本"
                  f"{f'（{ocr_count} 页需要 OCR）' if ocr_count > 0 else ''}")
        except Exception as e:
            error_msg = f"{pdf_file.name}: {str(e)}"
            errors.append(error_msg)
            print(f"  ✗ 处理失败：{e}")

    return all_pages, errors


def main():
    # 确定项目根目录
    script_dir = Path(__file__).parent
    project_root = script_dir.parent
    pdfs_dir = project_root / "pdfs"
    output_dir = project_root / "extracted"
    output_file = output_dir / "raw-pages.json"

    # 确保输出目录存在
    output_dir.mkdir(exist_ok=True)

    print("=" * 50)
    print("  PDF 文本提取工具")
    print("  " + datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
    print("=" * 50)
    print(f"PDF 目录：{pdfs_dir}")
    print(f"输出文件：{output_file}")
    print("=" * 50 + "\n")

    # 提取文本
    all_pages, errors = scan_pdfs_directory(pdfs_dir)

    if all_pages:
        # 保存结果
        with open(output_file, "w", encoding="utf-8") as f:
            json.dump(all_pages, f, ensure_ascii=False, indent=2)

        total_files = len(set(p["pdf"] for p in all_pages))
        ocr_pages = sum(1 for p in all_pages if p["needsOCR"])
        print(f"\n{'=' * 50}")
        print(f"完成！共提取 {total_files} 个文件、{len(all_pages)} 页文本")
        if ocr_pages > 0:
            print(f"其中 {ocr_pages} 页需要 OCR 处理")
        print(f"输出已保存到：{output_file}")

        if errors:
            print(f"\n处理失败的文件（{len(errors)} 个）：")
            for err in errors:
                print(f"  - {err}")
    else:
        print("\n未提取到任何文本")
        if errors:
            print(f"\n处理失败的文件（{len(errors)} 个）：")
            for err in errors:
                print(f"  - {err}")


if __name__ == "__main__":
    main()
