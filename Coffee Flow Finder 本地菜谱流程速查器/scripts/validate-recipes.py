#!/usr/bin/env python3
"""
菜谱数据校验脚本
================
检查 /data/recipes.json 的数据完整性和格式正确性。

用法：
    python scripts/validate-recipes.py

检查项：
    1. 文件是否存在
    2. JSON 格式是否正确
    3. 每条记录是否有必填字段 (id, productName, steps, source)
    4. id 是否重复
    5. steps 是否为空
    6. 字段类型是否正确
"""

import json
import sys
from pathlib import Path


# 必填字段及其期望类型
REQUIRED_FIELDS = {
    "id": str,
    "productName": str,
    "steps": list,
    "source": dict,
}

# 可选字段及其期望类型
OPTIONAL_FIELDS = {
    "variant": str,
    "category": str,
    "cupSize": list,
    "tags": list,
    "ingredients": list,
    "notes": list,
    "warnings": list,
    "updatedAt": str,
}

# step 必填字段
STEP_FIELDS = {
    "title": str,
    "content": str,
}


def validate_recipe(recipe, index):
    """校验单条菜谱"""
    issues = []
    recipe_id = recipe.get("id", f"#{index}")

    # 检查必填字段
    for field, expected_type in REQUIRED_FIELDS.items():
        if field not in recipe:
            issues.append(f"缺少必填字段: {field}")
        elif not isinstance(recipe[field], expected_type):
            issues.append(f"字段 {field} 类型错误: 期望 {expected_type.__name__}, "
                          f"实际 {type(recipe[field]).__name__}")

    # 检查 id 是否为空
    if "id" in recipe and not recipe["id"].strip():
        issues.append("id 不能为空字符串")

    # 检查 productName 是否为空
    if "productName" in recipe and not recipe["productName"].strip():
        issues.append("productName 不能为空字符串")

    # 检查 steps
    if "steps" in recipe and isinstance(recipe["steps"], list):
        if len(recipe["steps"]) == 0:
            issues.append("steps 为空数组")
        for i, step in enumerate(recipe["steps"]):
            if not isinstance(step, dict):
                issues.append(f"steps[{i}] 不是对象")
                continue
            for sf, st in STEP_FIELDS.items():
                if sf not in step:
                    issues.append(f"steps[{i}] 缺少字段: {sf}")

    # 检查 source
    if "source" in recipe and isinstance(recipe["source"], dict):
        if "pdf" not in recipe["source"]:
            issues.append("source 缺少 pdf 字段")
        if "pages" not in recipe["source"]:
            issues.append("source 缺少 pages 字段")

    # 检查可选字段类型
    for field, expected_type in OPTIONAL_FIELDS.items():
        if field in recipe and not isinstance(recipe[field], expected_type):
            issues.append(f"字段 {field} 类型错误: 期望 {expected_type.__name__}, "
                          f"实际 {type(recipe[field]).__name__}")

    return recipe_id, issues


def validate_recipes(recipes):
    """校验全部菜谱"""
    all_issues = []
    id_counts = {}

    for i, recipe in enumerate(recipes):
        recipe_id, issues = validate_recipe(recipe, i)

        # 统计 id 出现次数
        if recipe_id in id_counts:
            id_counts[recipe_id] += 1
        else:
            id_counts[recipe_id] = 1

        if issues:
            all_issues.append({
                "id": recipe_id,
                "index": i,
                "issues": issues
            })

    # 检查重复 id
    duplicate_ids = [rid for rid, count in id_counts.items() if count > 1]
    if duplicate_ids:
        for rid in duplicate_ids:
            # 找到已记录的条目，添加重复提示
            found = False
            for issue in all_issues:
                if issue["id"] == rid:
                    issue["issues"].append(f"ID 重复出现 {id_counts[rid]} 次")
                    found = True
                    break
            if not found:
                # 找到第一条的 index
                for i, recipe in enumerate(recipes):
                    if recipe.get("id") == rid:
                        all_issues.append({
                            "id": rid,
                            "index": i,
                            "issues": [f"ID 重复出现 {id_counts[rid]} 次"]
                        })
                        break

    return all_issues, duplicate_ids


def print_report(recipes, all_issues, duplicate_ids):
    """打印校验报告"""
    print(f"\n{'=' * 50}")
    print(f"  校验报告")
    print(f"{'=' * 50}")
    print(f"总记录数: {len(recipes)}")
    print(f"问题记录: {len(all_issues)}")
    print(f"重复 ID: {len(duplicate_ids)}")

    if not all_issues:
        print(f"\n✅ 全部校验通过！数据格式正确。")
    else:
        print(f"\n❌ 发现以下问题：")
        print(f"{'-' * 50}")
        for item in all_issues:
            print(f"\n  📋 记录: {item['id']} (索引 {item['index']})")
            for issue in item["issues"]:
                severity = "🔴" if "缺少" in issue or "为空" in issue or "重复" in issue else "🟡"
                print(f"    {severity} {issue}")

    if duplicate_ids:
        print(f"\n⚠️  重复 ID 列表:")
        for rid in duplicate_ids:
            print(f"  - {rid}")

    # 统计
    total_steps = sum(len(r.get("steps", [])) for r in recipes)
    avg_steps = total_steps / len(recipes) if recipes else 0
    print(f"\n📊 统计:")
    print(f"  总步骤数: {total_steps}")
    print(f"  平均步骤: {avg_steps:.1f}")

    # 分类统计
    categories = {}
    for r in recipes:
        cat = r.get("category", "未分类")
        categories[cat] = categories.get(cat, 0) + 1
    if categories:
        print(f"  分类分布:")
        for cat, count in sorted(categories.items()):
            print(f"    - {cat}: {count}")


def main():
    script_dir = Path(__file__).parent
    project_root = script_dir.parent
    recipes_file = project_root / "data" / "recipes.json"

    print("=" * 50)
    print("  菜谱数据校验工具")
    print("=" * 50)

    # 检查文件是否存在
    if not recipes_file.exists():
        print(f"\n❌ 文件不存在: {recipes_file}")
        print(f"请先运行 normalize-recipes.py 生成数据")
        print(f"或复制 recipes.example.json 为 recipes.json")
        sys.exit(1)

    # 读取 JSON
    try:
        with open(recipes_file, "r", encoding="utf-8") as f:
            recipes = json.load(f)
    except json.JSONDecodeError as e:
        print(f"\n❌ JSON 格式错误: {e}")
        print(f"请检查 {recipes_file} 的 JSON 语法")
        sys.exit(1)

    if not isinstance(recipes, list):
        print(f"\n❌ 根元素应为数组，实际为 {type(recipes).__name__}")
        sys.exit(1)

    print(f"\n文件: {recipes_file}")
    print(f"读取到 {len(recipes)} 条记录")

    # 校验
    all_issues, duplicate_ids = validate_recipes(recipes)
    print_report(recipes, all_issues, duplicate_ids)

    # 退出码
    if all_issues:
        print(f"\n💡 修复建议:")
        print(f"  1. 检查缺少的必填字段并补充")
        print(f"  2. 确保所有 ID 唯一")
        print(f"  3. 确保每个产品至少有 1 个步骤")
        print(f"  4. 确保 source 包含 pdf 和 pages 字段")
        sys.exit(1)
    else:
        sys.exit(0)


if __name__ == "__main__":
    main()
