# 导入工作流

从 PDF 到可搜索菜谱数据的完整流程。

## 前置条件

```bash
# Python 3.8+
python --version

# 安装 PyMuPDF
pip install PyMuPDF
```

## 流程概览

```
PDF 文件 → 提取文本 → 规范化 → 校验 → 前端使用
```

## 步骤详解

### 第一步：放置 PDF 文件

将内部 PDF 菜谱放入 `/pdfs` 目录：

```
pdfs/
├── 经典咖啡制作手册.pdf
├── 特调饮品手册.pdf
└── 餐食制作指引.pdf
```

> ⚠️ 这些文件不会被提交到 Git（已在 .gitignore 中）

### 第二步：提取 PDF 文本

```bash
python scripts/extract-pdf-text.py
```

**输出：**
- `/extracted/raw-pages.json` - 每页文本内容

**输出格式：**
```json
[
  {
    "pdf": "经典咖啡制作手册.pdf",
    "page": 12,
    "text": "该页的文本内容...",
    "needsOCR": false
  }
]
```

如果某页无法提取文字（如扫描件），`needsOCR` 会标记为 `true`，需要人工处理。

### 第三步：规范化数据

```bash
python scripts/normalize-recipes.py
```

**输出：**
- `/data/recipes.json` - 初步结构化的菜谱数据
- `/extracted/normalize-report.json` - 处理报告

**处理报告说明：**
- `recipePages` - 成功识别为菜谱的页面数
- `skippedPages` - 跳过的页面数（不含制作流程关键词）
- `details` - 每页的处理结果

### 第四步：校验数据

```bash
python scripts/validate-recipes.py
```

**检查项：**
- ✅ 必填字段完整性（id, productName, steps, source）
- ✅ ID 唯一性
- ✅ 步骤非空
- ✅ 字段类型正确
- ✅ 来源信息完整

### 第五步：人工审核

**必须审核的内容：**

1. **产品名称** - 自动生成的名称可能不准确
2. **步骤完整性** - 是否缺少步骤、步骤内容是否正确
3. **分类准确性** - 咖啡/茶饮/餐食分类是否正确
4. **杯型标注** - 是否正确识别了杯型
5. **来源信息** - PDF 文件名和页码是否正确

**修改方式：**

直接编辑 `/data/recipes.json`，按照 [数据格式说明](data-format.md) 修改。

### 第六步：复制到前端

```bash
cp data/recipes.json src/data/recipes.json
```

重新启动开发服务器即可看到更新的数据：

```bash
npm run dev
```

## 常见问题

### Q: 提取的文本是乱码？

PDF 可能是扫描件。检查 `needsOCR: true` 的页面，需要使用 OCR 工具（如 Tesseract）单独处理。

### Q: 步骤被拆分得不对？

`normalize-recipes.py` 基于规则（编号、关键词）分割步骤。如果 PDF 格式特殊，可能需要手动调整。

### Q: 新增了 PDF 怎么更新？

1. 将新 PDF 放入 `/pdfs`
2. 重新运行三步脚本
3. 校验并审核
4. 复制到 `src/data/`

### Q: 可以直接编辑 recipes.json 吗？

可以。直接编辑 `/data/recipes.json`，按格式要求修改即可。修改后记得复制到 `src/data/recipes.json`。

## 自动化脚本（可选）

如果你想一键执行整个流程，可以创建批处理脚本：

```bash
#!/bin/bash
# update-recipes.sh

echo "Step 1: 提取 PDF 文本..."
python scripts/extract-pdf-text.py

echo "Step 2: 规范化数据..."
python scripts/normalize-recipes.py

echo "Step 3: 校验数据..."
python scripts/validate-recipes.py

echo "Step 4: 复制到前端..."
cp data/recipes.json src/data/recipes.json

echo "完成！重启 npm run dev 查看更新"
```
