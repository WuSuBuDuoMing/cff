# ☕ Coffee Flow Finder - 咖啡制作流程速查系统

一个本地运行的 Web 应用，用于把 PDF 菜谱整理成咖啡制作流程速查系统。

## ✨ 功能特点

- **快速搜索**：按产品名称、关键词搜索
- **温度筛选**：热饮 / 冷饮 / 冰饮
- **杯型筛选**：小杯 / 中杯 / 大杯
- **步骤卡片**：清晰展示每一步制作流程
- **来源追溯**：显示 PDF 文件名和页码
- **纯本地运行**：不需要联网，数据不上传

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

浏览器访问 http://localhost:3000

## 📁 项目结构

```
coffee-flow-finder/
├── pdfs/                  # PDF 菜谱文件（不提交到 Git）
├── scripts/
│   ├── extract-pdf-text.py      # PDF 文本提取脚本
│   └── normalize-recipes.py     # 文本规范化脚本
├── src/
│   ├── components/
│   │   ├── Header.jsx           # 导航头部
│   │   └── ProductCard.jsx      # 产品卡片组件
│   ├── data/
│   │   └── recipes.json         # 菜谱数据（不提交到 Git）
│   ├── pages/
│   │   ├── Home.jsx             # 首页（搜索 + 列表）
│   │   ├── SearchResults.jsx    # 搜索结果页
│   │   └── RecipeDetail.jsx     # 产品详情页
│   ├── utils/
│   │   └── recipes.js           # 数据加载工具
│   ├── App.jsx                  # 路由配置
│   ├── main.jsx                 # 入口文件
│   └── index.css                # 全局样式
├── package.json
├── vite.config.js
└── .gitignore
```

## 🔧 PDF 数据处理流程

### 步骤 1：放入 PDF 文件

将 PDF 菜谱文件放入 `pdfs/` 目录。

### 步骤 2：提取文本

```bash
# 安装 Python 依赖
pip install PyMuPDF

# 运行提取脚本
python scripts/extract-pdf-text.py
```

生成：`data/extracted-text.json`

### 步骤 3：规范化数据

```bash
python scripts/normalize-recipes.py
```

生成：`data/recipes.json`

### 步骤 4：人工审核

⚠️ 自动生成的数据需要人工审核：
- 检查产品名称是否正确
- 确认步骤是否完整清晰
- 修正冷热类型和杯型
- 添加必要的备注

## 📊 recipes.json 数据格式

```json
{
  "id": "latte",
  "name": "拿铁 Latte",
  "temp": "hot",
  "size": "M",
  "keywords": ["拿铁", "牛奶", "latte"],
  "steps": [
    {
      "text": "萃取双份浓缩咖啡",
      "tip": "使用标准 Espresso 流程"
    }
  ],
  "note": "可选的备注信息",
  "source": {
    "file": "经典咖啡制作手册.pdf",
    "page": 20
  }
}
```

### 字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 唯一标识符 |
| name | string | 产品名称 |
| temp | string | 温度类型：hot/cold/ice |
| size | string | 杯型：S/M/L |
| keywords | array | 搜索关键词 |
| steps | array | 制作步骤列表 |
| note | string | 备注信息 |
| source | object | 来源信息（PDF文件名 + 页码）|

## 🎨 界面截图

- **首页**：搜索框 + 快速筛选 + 全部产品列表
- **搜索结果**：支持多条件筛选
- **详情页**：步骤卡片 + 来源信息 + 备注

## 🔒 安全性

- ✅ 纯本地运行，不需要联网
- ✅ PDF 文件不会上传到任何服务器
- ✅ `pdfs/` 和 `data/recipes.json` 已加入 `.gitignore`
- ✅ 不包含任何用户登录或权限系统

## 📝 开发说明

### 添加新产品

1. 编辑 `src/data/recipes.json`
2. 添加符合格式的产品数据
3. 刷新浏览器即可看到

### 自定义样式

修改 `src/index.css` 中的 CSS 变量：

```css
:root {
  --coffee-brown: #6F4E37;  /* 主色调 */
  --accent-gold: #D4A762;   /* 强调色 */
}
```

## 📄 许可证

MIT License
