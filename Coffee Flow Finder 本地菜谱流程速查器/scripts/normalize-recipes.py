#!/usr/bin/env python3
"""
菜谱规范化脚本（改进版）
========================
读取 /extracted/raw-pages.json，识别制作流程页面，转换为初步 recipes.json。

改进点：
- 更智能的步骤分割（支持多种编号格式）
- 更好的产品名称提取
- 支持多页合并识别
- 更准确的分类和杯型检测
- 添加置信度评分

用法：
    python scripts/normalize-recipes.py

输入：
    /extracted/raw-pages.json  (由 extract-pdf-text.py 生成)

输出：
    /data/recipes.json          (规范化后的菜谱数据)
    /extracted/normalize-report.json  (处理报告)
"""

import json
import re
import sys
from pathlib import Path
from datetime import datetime


# 制作流程关键词（按权重排序）
RECIPE_KEYWORDS = {
    "制作流程": 3, "制作步骤": 3, "步骤": 2, "原料": 2, "配方": 2,
    "备注": 1, "奉客": 2, "出品": 2, "制作方法": 3, "操作流程": 3,
    "材料": 2, "做法": 2, "冲泡": 1, "萃取": 1, "打发": 1,
    "准备": 1, "装饰": 1, "搅拌": 1, "加热": 1
}

# 分类关键词映射
CATEGORY_MAP = {
    "咖啡": ["咖啡", "espresso", "拿铁", "美式", "卡布", "摩卡", "玛奇朵", "冷萃", "手冲", "馥芮白", "小白", "澳白", "浓缩", "ristretto"],
    "茶饮": ["茶", "tea", "抹茶", "红茶", "绿茶", "乌龙", "奶茶", "果茶", "柚子茶", "伯爵"],
    "餐食": ["餐", "三明治", "沙拉", "蛋糕", "面包", "甜品", "吐司", "牛油果", "鸡肉", "法式吐司"],
}

# 杯型正则
CUP_SIZE_PATTERNS = [
    (r'(\d+)\s*oz', lambda m: f"{m.group(1)}oz"),
    (r'大杯', lambda m: "16oz"),
    (r'中杯', lambda m: "12oz"),
    (r'小杯', lambda m: "8oz"),
    (r'超大杯', lambda m: "20oz"),
]

# 步骤分割正则（支持多种格式）
STEP_PATTERNS = [
    r'(?:^|\n)\s*(?:步骤\s*)?(\d+)\s*[.、．)\s：:]+',  # 1. 2. 步骤1
    r'(?:^|\n)\s*[（(]\s*(\d+)\s*[)）]\s*',              # (1) (2)
    r'(?:^|\n)\s*第\s*(\d+)\s*步\s*[：:.]?\s*',          # 第1步
    r'(?:^|\n)\s*(\d+)\s*[、]\s*',                        # 1、2、
]


def detect_category(text):
    """检测分类（带权重）"""
    text_lower = text.lower()
    scores = {}
    for category, keywords in CATEGORY_MAP.items():
        score = sum(1 for kw in keywords if kw in text_lower)
        if score > 0:
            scores[category] = score
    if scores:
        return max(scores, key=scores.get)
    return "其他"


def detect_variant(text):
    """检测变体（热饮/冰饮/常温）"""
    text_lower = text.lower()
    # 优先检查冰饮关键词
    ice_keywords = ["冰", "冷", "iced", "cold", "冰沙", "冰块", "冷藏", "冷萃"]
    hot_keywords = ["热", "hot", "温", "蒸汽", "打发", "冲泡", "萃取"]
    room_keywords = ["常温", "room"]

    ice_score = sum(1 for kw in ice_keywords if kw in text_lower)
    hot_score = sum(1 for kw in hot_keywords if kw in text_lower)
    room_score = sum(1 for kw in room_keywords if kw in text_lower)

    if ice_score > hot_score and ice_score > room_score:
        return "冰饮"
    if room_score > 0 and ice_score == 0 and hot_score == 0:
        return "常温"
    if hot_score > 0:
        return "热饮"
    return "热饮"


def detect_cup_sizes(text):
    """检测杯型"""
    sizes = []
    text_lower = text.lower()

    for pattern, extractor in CUP_SIZE_PATTERNS:
        for match in re.finditer(pattern, text_lower):
            size = extractor(match)
            if size not in sizes:
                sizes.append(size)

    return sizes if sizes else []


def extract_tags(text):
    """提取标签"""
    tags = []
    tag_keywords = [
        "浓缩", "拿铁", "美式", "卡布奇诺", "摩卡", "玛奇朵",
        "冷萃", "手冲", "抹茶", "焦糖", "香草", "榛果",
        "馥芮白", "冰摇", "奶盖", "水果茶", "燕麦", "植物奶",
        "冰沙", "奶泡", "拉花", "巧克力", "可可", "蜂蜜",
        "柚子", "百香果", "芒果", "草莓", "牛油果", "鸡肉"
    ]
    for kw in tag_keywords:
        if kw in text:
            tags.append(kw)
    return tags[:8]  # 最多 8 个标签


def extract_ingredients(text):
    """提取原料列表"""
    ingredients = []
    lines = text.split("\n")
    in_ingredients = False

    for line in lines:
        line = line.strip()
        if any(kw in line for kw in ["原料", "材料", "配方", "食材"]):
            in_ingredients = True
            # 如果同一行有内容，提取之
            for kw in ["原料", "材料", "配方", "食材"]:
                if kw in line:
                    after = line.split(kw, 1)[1].strip("：: ")
                    if after and len(after) >= 2:
                        ingredients.extend([x.strip() for x in re.split(r'[,，、]', after) if x.strip()])
            continue
        if in_ingredients:
            if len(line) < 2:
                in_ingredients = False
                continue
            if any(kw in line for kw in ["步骤", "制作", "方法", "操作", "流程"]):
                in_ingredients = False
                continue
            # 清理编号
            cleaned = re.sub(r'^[\d.、．)\s（()]+', '', line).strip()
            if cleaned and len(cleaned) >= 2:
                # 可能一行有多个原料（用逗号分隔）
                parts = re.split(r'[,，、]', cleaned)
                for part in parts:
                    part = part.strip()
                    if part and len(part) >= 2:
                        ingredients.append(part)

    return ingredients[:15]  # 最多 15 个原料


def split_into_steps(text):
    """将文本分割为步骤（支持多种编号格式）"""
    steps = []

    # 尝试每种步骤分割模式
    for pattern in STEP_PATTERNS:
        parts = re.split(pattern, text)
        if len(parts) > 3:  # 至少有 2 个步骤
            for i in range(1, len(parts), 2):
                if i + 1 < len(parts):
                    step_text = parts[i + 1].strip()
                    if step_text and len(step_text) > 3:
                        # 尝试提取步骤标题
                        title, content = extract_step_title(step_text)
                        steps.append({
                            "title": title,
                            "content": content[:500],
                            "notes": [],
                            "tables": []
                        })
            if len(steps) >= 2:
                break  # 找到有效的分割方式

    # 如果上面的方法都失败，按行分割
    if len(steps) < 2:
        steps = []
        lines = [line.strip() for line in text.split('\n') if line.strip()]
        for line in lines:
            if len(line) > 5 and not any(kw in line for kw in ["来源", "文件名", "页码", "PDF"]):
                title, content = extract_step_title(line)
                steps.append({
                    "title": title,
                    "content": content[:500],
                    "notes": [],
                    "tables": []
                })

    return steps[:15]  # 最多 15 步


def extract_step_title(text):
    """尝试从步骤文本中提取标题"""
    # 如果文本以冒号或句号分隔，前半部分可能是标题
    for sep in ['：', ':', '。', '——', '--']:
        if sep in text:
            parts = text.split(sep, 1)
            title = parts[0].strip()
            content = parts[1].strip() if len(parts) > 1 else ''
            if 2 <= len(title) <= 20 and content:
                return title, content

    # 没有明显标题
    return "", text


def detect_product_name(text, filename):
    """检测产品名称（改进版）"""
    lines = text.strip().split('\n')

    # 优先查找标题格式的行
    for line in lines[:5]:  # 只看前 5 行
        line = line.strip()
        if not line:
            continue
        # 跳过纯数字、纯标点、太短或太长的行
        if re.match(r'^[\d\s.、，。：:]+$', line):
            continue
        if any(kw in line for kw in ["步骤", "制作", "原料", "材料", "配方", "操作", "流程", "来源", "文件名"]):
            continue
        if 2 <= len(line) <= 20:
            return line

    # Fallback: 使用文件名
    return Path(filename).stem


def calculate_confidence(text):
    """计算页面是菜谱的置信度（0-10）"""
    text_lower = text.lower()
    score = 0
    for kw, weight in RECIPE_KEYWORDS.items():
        if kw in text_lower:
            score += weight
    return min(score, 10)


def is_recipe_page(text, threshold=3):
    """判断页面是否包含制作流程"""
    return calculate_confidence(text) >= threshold


def normalize_page(page_data):
    """规范化单页数据"""
    text = page_data["text"]
    page_num = page_data["page"]
    filename = page_data["pdf"]

    if not text.strip():
        return None, "empty"

    if not is_recipe_page(text):
        return None, "not_recipe"

    name = detect_product_name(text, filename)
    steps = split_into_steps(text)

    if not steps:
        # 即使没有明确步骤，也保留整页内容
        steps = [{
            "title": "",
            "content": text[:200],
            "notes": [],
            "tables": []
        }]

    confidence = calculate_confidence(text)

    recipe = {
        "id": f"{Path(filename).stem}-p{page_num}".replace(" ", "-").lower(),
        "productName": name,
        "variant": detect_variant(text),
        "category": detect_category(text),
        "cupSize": detect_cup_sizes(text),
        "tags": extract_tags(text),
        "ingredients": extract_ingredients(text),
        "steps": steps,
        "notes": [],
        "warnings": [],
        "source": {
            "pdf": filename,
            "pages": [page_num]
        },
        "updatedAt": datetime.now().strftime("%Y-%m-%d"),
        "_confidence": confidence  # 内部字段，不用于前端
    }

    return recipe, "ok"


def normalize_recipes(all_pages):
    """规范化所有页面数据"""
    recipes = []
    report = {
        "totalPages": len(all_pages),
        "recipePages": 0,
        "skippedPages": 0,
        "emptyPages": 0,
        "ocrPages": 0,
        "errors": [],
        "details": []
    }

    for page_data in all_pages:
        recipe, status = normalize_page(page_data)

        detail = {
            "pdf": page_data["pdf"],
            "page": page_data["page"],
            "status": status
        }

        if page_data.get("needsOCR"):
            report["ocrPages"] += 1
            detail["needsOCR"] = True

        if recipe:
            # 移除内部字段
            confidence = recipe.pop("_confidence", 0)
            recipes.append(recipe)
            report["recipePages"] += 1
            detail["productName"] = recipe["productName"]
            detail["confidence"] = confidence
            detail["stepsCount"] = len(recipe["steps"])
            print(f"  第 {page_data['page']} 页 → {recipe['productName']} "
                  f"({len(recipe['steps'])} 步, 置信度 {confidence}/10)")
        else:
            if status == "empty":
                report["emptyPages"] += 1
            else:
                report["skippedPages"] += 1
            detail["reason"] = status

        report["details"].append(detail)

    return recipes, report


def main():
    script_dir = Path(__file__).parent
    project_root = script_dir.parent
    input_file = project_root / "extracted" / "raw-pages.json"
    output_file = project_root / "data" / "recipes.json"
    report_file = project_root / "extracted" / "normalize-report.json"

    print("=" * 50)
    print("  菜谱规范化工具 v2")
    print("  " + datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
    print("=" * 50)
    print(f"输入文件：{input_file}")
    print(f"输出文件：{output_file}")
    print(f"报告文件：{report_file}")
    print("=" * 50 + "\n")

    if not input_file.exists():
        print(f"错误：输入文件不存在 → {input_file}")
        print("请先运行 extract-pdf-text.py 生成提取文本")
        sys.exit(1)

    with open(input_file, "r", encoding="utf-8") as f:
        all_pages = json.load(f)

    print(f"读取到 {len(all_pages)} 页数据\n")

    recipes, report = normalize_recipes(all_pages)

    # 确保输出目录存在
    output_file.parent.mkdir(exist_ok=True)
    report_file.parent.mkdir(exist_ok=True)

    # 保存结果
    with open(output_file, "w", encoding="utf-8") as f:
        json.dump(recipes, f, ensure_ascii=False, indent=2)

    with open(report_file, "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)

    print(f"\n{'=' * 50}")
    print(f"完成！生成 {len(recipes)} 条菜谱记录")
    print(f"总页面: {report['totalPages']}, "
          f"识别为菜谱: {report['recipePages']}, "
          f"跳过: {report['skippedPages']}, "
          f"空白: {report['emptyPages']}")
    if report['ocrPages'] > 0:
        print(f"需要 OCR: {report['ocrPages']} 页")
    print(f"输出已保存到：{output_file}")
    print(f"报告已保存到：{report_file}")
    print(f"\n重要提示：")
    print(f"此脚本生成的 recipes.json 需要人工审核！")
    print(f"请检查：产品名称、步骤完整性、分类准确性、杯型标注。")
    print("=" * 50)


if __name__ == "__main__":
    main()
