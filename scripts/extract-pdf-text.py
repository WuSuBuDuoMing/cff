#!/usr/bin/env python3
"""
PDF 文本提取脚本
扫描 /pdfs 目录下的所有 PDF 文件，提取每页文本并保存为 JSON。

用法：
    python scripts/extract-pdf-text.py

输出：
    data/extracted-text.json
    格式：[
      {
        "file": "文件名.pdf",
        "pages": [
          { "page": 1, "text": "该页文本内容..." },
          ...
        ]
      },
      ...
    ]

依赖：
    pip install PyMuPDF
"""

import os
import json
import sys
from pathlib import Path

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

    for page_num in range(len(doc)):
        page = doc[page_num]
        text = page.get_text("text")
        pages.append({
            "page": page_num + 1,
            "text": text.strip()
        })

    doc.close()
    return pages


def scan_pdfs_directory(pdfs_dir):
    """扫描 pdfs 目录，提取所有 PDF 文本"""
    results = []
    pdf_dir = Path(pdfs_dir)

    if not pdf_dir.exists():
        print(f"错误：目录不存在 → {pdf_dir}")
        print("请先创建 pdfs 目录并放入 PDF 文件")
        return results

    pdf_files = list(pdf_dir.glob("*.pdf"))

    if not pdf_files:
        print(f"警告：{pdf_dir} 中没有找到 PDF 文件")
        return results

    print(f"找到 {len(pdf_files)} 个 PDF 文件\n")

    for pdf_file in sorted(pdf_files):
        print(f"处理中：{pdf_file.name} ...")
        try:
            pages = extract_pdf_text(str(pdf_file))
            results.append({
                "file": pdf_file.name,
                "pages": pages
            })
            print(f"  ✓ 提取 {len(pages)} 页文本")
        except Exception as e:
            print(f"  ✗ 处理失败：{e}")

    return results


def main():
    # 确定项目根目录（脚本所在目录的上一级）
    script_dir = Path(__file__).parent
    project_root = script_dir.parent
    pdfs_dir = project_root / "pdfs"
    output_dir = project_root / "data"
    output_file = output_dir / "extracted-text.json"

    # 确保输出目录存在
    output_dir.mkdir(exist_ok=True)

    print("=" * 50)
    print("  PDF 文本提取工具")
    print("=" * 50)
    print(f"PDF 目录：{pdfs_dir}")
    print(f"输出文件：{output_file}")
    print("=" * 50 + "\n")

    # 提取文本
    results = scan_pdfs_directory(pdfs_dir)

    if results:
        # 保存结果
        with open(output_file, "w", encoding="utf-8") as f:
            json.dump(results, f, ensure_ascii=False, indent=2)

        total_pages = sum(len(r["pages"]) for r in results)
        print(f"\n完成！共提取 {len(results)} 个文件、{total_pages} 页文本")
        print(f"输出已保存到：{output_file}")
    else:
        print("\n未提取到任何文本")


if __name__ == "__main__":
    main()
