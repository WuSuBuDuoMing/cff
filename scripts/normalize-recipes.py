#!/usr/bin/env python3
"""
规范化菜谱脚本
读取 data/extracted-text.json，尝试识别产品信息并整理成 recipes.json 格式。
此脚本提供初步整理，输出需要人工审核和修正。

用法：
    python scripts/normalize-recipes.py

输入：
    data/extracted-text.json  (由 extract-pdf-text.py 生成)

输出：
    data/recipes.json  (规范化后的菜谱数据)

注意：
    - 此脚本基于规则匹配，不能替代人工校对
    - 建议先运行 extract-pdf-text.py，再运行本脚本
    - 输出的 recipes.json 需要人工审核后才能用于前端
"""

import json
import re
import sys
from pathlib import Path


def detect_temp_type(text):
    """从文本中检测温度类型"""
    text_lower = text.lower()
    if any(kw in text_lower for kw in ["冰", "冷", "iced", "cold", "ice"]):
        return "ice"
    if any(kw in text_lower for kw in ["热", "hot"]):
        return "hot"
    # 默认为热饮
    return "hot"


def detect_size(text):
    """从文本中检测杯型"""
    text_lower = text.lower()
    if any(kw in text_lower for kw in ["大杯", "large", "大", " venti"]):
        return "L"
    if any(kw in text_lower for kw in ["小杯", "small", "小", "short", "solo"]):
        return "S"
    # 默认中杯
    return "M"


def extract_keywords(name, text):
    """从名称和文本中提取关键词"""
    keywords = []
    # 提取中文名称中的词
    name_parts = re.findall(r'[一-鿿]+', name)
    keywords.extend(name_parts)

    # 提取英文词
    en_words = re.findall(r'[a-zA-Z]+', name)
    keywords.extend([w.lower() for w in en_words])

    # 常见咖啡关键词
    coffee_keywords = [
        "浓缩", "美式", "拿铁", "卡布奇诺", "摩卡", "玛奇朵",
        "馥芮白", "冷萃", "抹茶", "焦糖", "香草",
        "espresso", "latte", "cappuccino", "mocha", "macchiato",
        "americano", "cold brew", "matcha", "caramel", "vanilla",
    ]

    for kw in coffee_keywords:
        if kw in text.lower() and kw not in [k.lower() for k in keywords]:
            keywords.append(kw)

    return list(set(keywords))


def split_into_steps(text):
    """尝试将文本分割为步骤列表"""
    steps = []

    # 尝试按编号分割（1. 2. 3. 或 步骤1 步骤2 等）
    numbered_pattern = r'(?:^|\n)\s*(?:步骤\s*)?(\d+)[.、．)\s]+'
    parts = re.split(numbered_pattern, text)

    if len(parts) > 2:
        # 有编号的步骤
        for i in range(1, len(parts), 2):
            if i + 1 < len(parts):
                step_text = parts[i + 1].strip()
                if step_text:
                    steps.append({"text": step_text, "tip": ""})
    else:
        # 没有编号，尝试按行分割
        lines = [line.strip() for line in text.split('\n') if line.strip()]
        for line in lines:
            if len(line) > 5:  # 过滤太短的行
                steps.append({"text": line, "tip": ""})

    return steps


def detect_product_name(text, filename):
    """尝试从文本中检测产品名称"""
    # 尝试找第一行有意义的文字作为名称
    lines = text.strip().split('\n')
    for line in lines:
        line = line.strip()
        if len(line) >= 2 and len(line) <= 30:
            # 排除明显不是名称的行
            if not re.match(r'^[\d\s.、]+$', line):
                if not any(kw in line for kw in ["步骤", "制作", "方法", "原料", "材料"]):
                    return line

    # 如果检测不到，使用文件名
    return Path(filename).stem


def normalize_page(page_data, filename):
    """规范化单页数据"""
    text = page_data["text"]
    page_num = page_data["page"]

    if not text.strip():
        return None

    # 检测产品名称
    name = detect_product_name(text, filename)

    # 分割步骤
    steps = split_into_steps(text)

    # 如果没有明确的步骤，将整个文本作为一个步骤
    if not steps:
        steps = [{"text": text[:200], "tip": ""}]

    return {
        "id": f"{Path(filename).stem}-p{page_num}",
        "name": name,
        "temp": detect_temp_type(text),
        "size": detect_size(text),
        "keywords": extract_keywords(name, text),
        "steps": steps[:10],  # 最多保留 10 步
        "note": "",
        "source": {
            "file": filename,
            "page": page_num
        }
    }


def normalize_recipes(extracted_data):
    """规范化所有提取数据"""
    recipes = []

    for file_data in extracted_data:
        filename = file_data["file"]
        print(f"处理：{filename}")

        for page_data in file_data["pages"]:
            recipe = normalize_page(page_data, filename)
            if recipe:
                recipes.append(recipe)
                print(f"  第 {page_data['page']} 页 → {recipe['name']}")

    return recipes


def main():
    script_dir = Path(__file__).parent
    project_root = script_dir.parent
    input_file = project_root / "data" / "extracted-text.json"
    output_file = project_root / "data" / "recipes.json"

    print("=" * 50)
    print("  菜谱规范化工具")
    print("=" * 50)
    print(f"输入文件：{input_file}")
    print(f"输出文件：{output_file}")
    print("=" * 50 + "\n")

    # 检查输入文件
    if not input_file.exists():
        print(f"错误：输入文件不存在 → {input_file}")
        print("请先运行 extract-pdf-text.py 生成提取文本")
        sys.exit(1)

    # 读取提取数据
    with open(input_file, "r", encoding="utf-8") as f:
        extracted_data = json.load(f)

    print(f"读取到 {len(extracted_data)} 个文件的提取数据\n")

    # 规范化
    recipes = normalize_recipes(extracted_data)

    if recipes:
        # 保存结果
        with open(output_file, "w", encoding="utf-8") as f:
            json.dump(recipes, f, ensure_ascii=False, indent=2)

        print(f"\n完成！生成 {len(recipes)} 条菜谱记录")
        print(f"输出已保存到：{output_file}")
        print("\n" + "=" * 50)
        print("重要提示：")
        print("此脚本生成的 recipes.json 需要人工审核！")
        print("请检查：")
        print("  1. 产品名称是否正确")
        print("  2. 步骤是否完整清晰")
        print("  3. 冷热类型和杯型是否准确")
        print("  4. 是否需要添加备注")
        print("=" * 50)
    else:
        print("\n未生成任何菜谱记录")


if __name__ == "__main__":
    main()
